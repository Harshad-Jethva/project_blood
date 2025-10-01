const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/database');

const router = express.Router();
// Quick health endpoint for debugging route mounting
router.get('/health', (req, res) => {
  return res.json({ ok: true, route: 'auth', endpoints: ['POST /register', 'POST /login', 'GET /verify'] });
});


const JWT_SECRET = process.env.JWT_SECRET || 'bloodconnect-dev-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Preflight
router.options('*', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.sendStatus(200);
});

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role || 'donor',
    bloodGroup: user.bloodGroup || null,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const db = getDb();
  const { name, email, password, bloodGroup, phone, location } = req.body || {};

  const trimmed = {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim().toLowerCase() : '',
    password: typeof password === 'string' ? password : '',
    bloodGroup: typeof bloodGroup === 'string' ? bloodGroup.trim().toUpperCase() : '',
    phone: typeof phone === 'string' ? phone.trim() : '',
    location: typeof location === 'string' ? location.trim() : '',
  };

  if (!trimmed.name || !trimmed.email || !trimmed.password || !trimmed.bloodGroup) {
    return res.status(400).json({ success: false, message: 'name, email, password, bloodGroup are required' });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed.email)) {
    return res.status(400).json({ success: false, message: 'Invalid email address' });
  }
  const allowedGroups = new Set(['A+','A-','B+','B-','AB+','AB-','O+','O-']);
  if (!allowedGroups.has(trimmed.bloodGroup)) {
    return res.status(400).json({ success: false, message: 'Invalid blood group' });
  }

  try {
    const users = db.collection('users');
    const donors = db.collection('donors');

    const existing = await users.findOne({ email: trimmed.email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(trimmed.password, 10);
    const userDoc = {
      name: trimmed.name,
      email: trimmed.email,
      password: hashed,
      role: 'donor',
      bloodGroup: trimmed.bloodGroup,
      isActive: true,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const userResult = await users.insertOne(userDoc);

    const donorDoc = {
      userId: userResult.insertedId,
      bloodGroup: trimmed.bloodGroup,
      contactNumber: trimmed.phone || '',
      address: trimmed.location || '',
      city: '',
      state: '',
      pincode: '',
      lastDonationDate: null,
      isEligible: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await donors.insertOne(donorDoc);

    const user = await users.findOne({ _id: userResult.insertedId });
    const token = signToken({ sub: user._id.toString(), role: user.role, email: user.email });

    return res.status(201).json({ success: true, user: sanitizeUser(user), token });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    return res.status(500).json({ success: false, message: 'Registration failed', error: error.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const db = getDb();
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  try {
    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = signToken({ sub: user._id.toString(), role: user.role, email: user.email });
    return res.json({ success: true, user: sanitizeUser(user), token });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Login failed', error: error.message });
  }
});

// GET /api/auth/verify
router.get('/verify', async (req, res) => {
  const auth = req.headers.authorization || '';
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ success: false, message: 'Missing token' });
  }
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const user = await db.collection('users').findOne({ _id: new ObjectId(decoded.sub) });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    return res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token', error: error.message });
  }
});

module.exports = router;


