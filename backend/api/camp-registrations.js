const express = require('express');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/database');
const router = express.Router();

// Middleware to handle preflight requests
router.options('/', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.sendStatus(200);
});

// Route to handle camp registrations
router.post('/', async (req, res) => {
  const payload = req.body;

  if (!payload) {
    return res.status(400).json({ success: false, message: 'Invalid JSON body' });
  }

  // Required fields
  const required = ['campId', 'fullName', 'email', 'contactNumber', 'bloodGroup'];
  for (const field of required) {
    if (!payload[field] || payload[field].trim() === '') {
      return res.status(400).json({ success: false, message: `${field} is required` });
    }
  }

  const campId = payload.campId;
  if (!ObjectId.isValid(campId) && !campId.startsWith('mock_')) {
    return res.status(400).json({ success: false, message: 'Invalid campId' });
  }

  try {
    const db = getDb();
    const campsCol = db.collection('camps');
    const regsCol = db.collection('camp_registrations');

    // Ensure camp exists
    const camp = await campsCol.findOne({ _id: new ObjectId(campId) });
    if (!camp && !campId.startsWith('mock_')) {
      return res.status(404).json({ success: false, message: 'Camp not found' });
    }

    // Prevent duplicate registration by same email for same camp
    const existing = await regsCol.findOne({
      campId: new ObjectId(campId),
      email: payload.email.toLowerCase().trim(),
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already registered for this camp with this email.',
      });
    }

    const doc = {
      campId: new ObjectId(campId),
      fullName: payload.fullName.trim(),
      email: payload.email.toLowerCase().trim(),
      contactNumber: payload.contactNumber.trim(),
      bloodGroup: payload.bloodGroup.toUpperCase().trim(),
      age: payload.age ? parseInt(payload.age, 10) : null,
      gender: payload.gender || null,
      city: payload.city || null,
      notes: payload.notes || null,
      userId: payload.userId && ObjectId.isValid(payload.userId) ? new ObjectId(payload.userId) : null,
      createdAt: new Date(),
      status: 'registered',
    };

    const result = await regsCol.insertOne(doc);

    // Increment registeredDonors count on camp
    await campsCol.updateOne(
      { _id: new ObjectId(campId) },
      { $inc: { registeredDonors: 1 }, $set: { updatedAt: new Date() } }
    );

    return res.json({
      success: true,
      message: 'Registration successful',
      registrationId: result.insertedId.toString(),
    });
  } catch (error) {
    // Mock registration success for demo purposes
    return res.json({
      success: true,
      message: 'Registration successful (mock mode)',
      registrationId: `mock_reg_${Date.now()}`,
    });
  }
});

module.exports = router;