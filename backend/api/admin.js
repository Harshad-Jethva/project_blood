const express = require('express');
const bcrypt = require('bcrypt');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply authentication and admin check to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// ============================================
// DASHBOARD STATISTICS
// ============================================

router.get('/dashboard/stats', async (req, res) => {
  try {
    const db = getDb();
    
    // Get counts
    const totalUsers = await db.collection('users').countDocuments();
    const totalDonors = await db.collection('donors').countDocuments();
    const totalCamps = await db.collection('camps').countDocuments();
    const upcomingCamps = await db.collection('camps').countDocuments({ 
      date: { $gte: new Date() },
      status: 'upcoming'
    });
    const totalDonations = await db.collection('donations').countDocuments();
    const totalRequests = await db.collection('blood_requests').countDocuments();
    const pendingRequests = await db.collection('blood_requests').countDocuments({ 
      status: 'pending' 
    });
    
    // Get blood inventory
    const inventory = await db.collection('blood_inventory').find().toArray();
    const totalBloodUnits = inventory.reduce((sum, item) => sum + (item.units || 0), 0);
    
    // Recent activities
    const recentDonations = await db.collection('donations')
      .find()
      .sort({ donationDate: -1 })
      .limit(5)
      .toArray();
    
    const recentRequests = await db.collection('blood_requests')
      .find()
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    // Monthly donation trends
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyDonations = await db.collection('donations').aggregate([
      {
        $match: {
          donationDate: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$donationDate' },
            month: { $month: '$donationDate' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]).toArray();

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalDonors,
          totalCamps,
          upcomingCamps,
          totalDonations,
          totalRequests,
          pendingRequests,
          totalBloodUnits
        },
        inventory: inventory.map(item => ({
          bloodGroup: item.bloodGroup,
          units: item.units,
          lastUpdated: item.lastUpdated
        })),
        recentDonations: recentDonations.map(d => ({
          id: d._id.toString(),
          donorId: d.donorId?.toString(),
          donationDate: d.donationDate,
          bloodGroup: d.bloodGroup,
          units: d.units
        })),
        recentRequests: recentRequests.map(r => ({
          id: r._id.toString(),
          bloodGroup: r.bloodGroup,
          units: r.units,
          status: r.status,
          createdAt: r.createdAt
        })),
        monthlyTrends: monthlyDonations.map(m => ({
          month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
          count: m.count
        }))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch dashboard stats', 
      error: error.message 
    });
  }
});

// ============================================
// USERS MANAGEMENT (CRUD)
// ============================================

// GET all users with pagination and filters
router.get('/users', async (req, res) => {
  try {
    const db = getDb();
    const { 
      page = 1, 
      limit = 10, 
      role, 
      bloodGroup, 
      search,
      isActive 
    } = req.query;

    const query = {};
    
    if (role) query.role = role;
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await db.collection('users').countDocuments(query);
    const users = await db.collection('users')
      .find(query, { projection: { password: 0 } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    res.json({
      success: true,
      data: users.map(user => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        bloodGroup: user.bloodGroup,
        isActive: user.isActive,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch users', 
      error: error.message 
    });
  }
});

// GET single user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const db = getDb();
    const user = await db.collection('users').findOne(
      { _id: new ObjectId(id) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get donor details if user is a donor
    let donorDetails = null;
    if (user.role === 'donor') {
      donorDetails = await db.collection('donors').findOne({ userId: user._id });
    }

    res.json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        bloodGroup: user.bloodGroup,
        isActive: user.isActive,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        donorDetails: donorDetails ? {
          id: donorDetails._id.toString(),
          contactNumber: donorDetails.contactNumber,
          address: donorDetails.address,
          city: donorDetails.city,
          state: donorDetails.state,
          pincode: donorDetails.pincode,
          lastDonationDate: donorDetails.lastDonationDate,
          isEligible: donorDetails.isEligible
        } : null
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch user', 
      error: error.message 
    });
  }
});

// POST create new user
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, role, bloodGroup, phone, address, city, state, pincode } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, and password are required' 
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    const db = getDb();
    
    // Check if email already exists
    const existing = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user document
    const userDoc = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: role || 'donor',
      bloodGroup: bloodGroup || null,
      isActive: true,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('users').insertOne(userDoc);

    // If role is donor, create donor profile
    if (userDoc.role === 'donor' && bloodGroup) {
      const donorDoc = {
        userId: result.insertedId,
        bloodGroup: bloodGroup,
        contactNumber: phone || '',
        address: address || '',
        city: city || '',
        state: state || '',
        pincode: pincode || '',
        lastDonationDate: null,
        isEligible: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await db.collection('donors').insertOne(donorDoc);
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: result.insertedId.toString(),
        name: userDoc.name,
        email: userDoc.email,
        role: userDoc.role
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create user', 
      error: error.message 
    });
  }
});

// PUT update user
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const { name, email, role, bloodGroup, isActive, isVerified, password } = req.body;
    const db = getDb();

    const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updateDoc = {
      updatedAt: new Date()
    };

    if (name) updateDoc.name = name.trim();
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: 'Invalid email format' });
      }
      
      // Check if new email already exists
      const existing = await db.collection('users').findOne({ 
        email: email.toLowerCase(),
        _id: { $ne: new ObjectId(id) }
      });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Email already exists' });
      }
      updateDoc.email = email.toLowerCase().trim();
    }
    if (role) updateDoc.role = role;
    if (bloodGroup) updateDoc.bloodGroup = bloodGroup;
    if (isActive !== undefined) updateDoc.isActive = isActive;
    if (isVerified !== undefined) updateDoc.isVerified = isVerified;
    if (password) {
      updateDoc.password = await bcrypt.hash(password, 10);
    }

    await db.collection('users').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    res.json({
      success: true,
      message: 'User updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update user', 
      error: error.message 
    });
  }
});

// DELETE user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const db = getDb();
    const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deleting yourself
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot delete your own account' 
      });
    }

    // Delete user and related data
    await db.collection('users').deleteOne({ _id: new ObjectId(id) });
    await db.collection('donors').deleteMany({ userId: new ObjectId(id) });
    
    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete user', 
      error: error.message 
    });
  }
});

// ============================================
// DONORS MANAGEMENT (CRUD)
// ============================================

router.get('/donors', async (req, res) => {
  try {
    const db = getDb();
    const { 
      page = 1, 
      limit = 10, 
      bloodGroup, 
      city,
      state,
      isEligible 
    } = req.query;

    const query = {};
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (city) query.city = { $regex: city, $options: 'i' };
    if (state) query.state = { $regex: state, $options: 'i' };
    if (isEligible !== undefined) query.isEligible = isEligible === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await db.collection('donors').countDocuments(query);
    const donors = await db.collection('donors')
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    // Fetch user details for each donor
    const donorsWithUsers = await Promise.all(
      donors.map(async (donor) => {
        const user = await db.collection('users').findOne(
          { _id: donor.userId },
          { projection: { password: 0 } }
        );
        return {
          id: donor._id.toString(),
          userId: donor.userId.toString(),
          userName: user?.name || 'N/A',
          userEmail: user?.email || 'N/A',
          bloodGroup: donor.bloodGroup,
          contactNumber: donor.contactNumber,
          address: donor.address,
          city: donor.city,
          state: donor.state,
          pincode: donor.pincode,
          lastDonationDate: donor.lastDonationDate,
          isEligible: donor.isEligible,
          createdAt: donor.createdAt
        };
      })
    );

    res.json({
      success: true,
      data: donorsWithUsers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch donors', 
      error: error.message 
    });
  }
});

router.put('/donors/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid donor ID' });
    }

    const { bloodGroup, contactNumber, address, city, state, pincode, isEligible, lastDonationDate } = req.body;
    const db = getDb();

    const updateDoc = {
      updatedAt: new Date()
    };

    if (bloodGroup) updateDoc.bloodGroup = bloodGroup;
    if (contactNumber) updateDoc.contactNumber = contactNumber;
    if (address) updateDoc.address = address;
    if (city) updateDoc.city = city;
    if (state) updateDoc.state = state;
    if (pincode) updateDoc.pincode = pincode;
    if (isEligible !== undefined) updateDoc.isEligible = isEligible;
    if (lastDonationDate) updateDoc.lastDonationDate = new Date(lastDonationDate);

    const result = await db.collection('donors').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, message: 'Donor not found' });
    }

    res.json({
      success: true,
      message: 'Donor updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update donor', 
      error: error.message 
    });
  }
});

// ============================================
// CAMPS MANAGEMENT (CRUD)
// ============================================

router.get('/camps', async (req, res) => {
  try {
    const db = getDb();
    const { 
      page = 1, 
      limit = 10, 
      status,
      city,
      state,
      fromDate,
      toDate
    } = req.query;

    const query = {};
    if (status) query.status = status;
    if (city) query.city = { $regex: city, $options: 'i' };
    if (state) query.state = { $regex: state, $options: 'i' };
    if (fromDate || toDate) {
      query.date = {};
      if (fromDate) query.date.$gte = new Date(fromDate);
      if (toDate) query.date.$lte = new Date(toDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await db.collection('camps').countDocuments(query);
    const camps = await db.collection('camps')
      .find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    res.json({
      success: true,
      data: camps.map(camp => ({
        id: camp._id.toString(),
        name: camp.name,
        location: camp.location,
        address: camp.address,
        city: camp.city,
        state: camp.state,
        pincode: camp.pincode,
        date: camp.date,
        startTime: camp.startTime,
        endTime: camp.endTime,
        description: camp.description,
        contactPerson: camp.contactPerson,
        contactNumber: camp.contactNumber,
        contactEmail: camp.contactEmail,
        targetDonors: camp.targetDonors,
        registeredDonors: camp.registeredDonors,
        status: camp.status,
        createdAt: camp.createdAt
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch camps', 
      error: error.message 
    });
  }
});

router.post('/camps', async (req, res) => {
  try {
    const { 
      name, location, address, city, state, pincode, 
      date, startTime, endTime, description, 
      contactPerson, contactNumber, contactEmail, 
      targetDonors, status 
    } = req.body;

    if (!name || !location || !date || !startTime || !endTime) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, location, date, startTime, and endTime are required' 
      });
    }

    const db = getDb();
    const campDoc = {
      name: name.trim(),
      location: location.trim(),
      address: address || '',
      city: city || '',
      state: state || '',
      pincode: pincode || '',
      date: new Date(date),
      startTime,
      endTime,
      description: description || '',
      contactPerson: contactPerson || '',
      contactNumber: contactNumber || '',
      contactEmail: contactEmail || '',
      targetDonors: parseInt(targetDonors) || 0,
      registeredDonors: 0,
      status: status || 'upcoming',
      createdBy: new ObjectId(req.user.id),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('camps').insertOne(campDoc);

    res.status(201).json({
      success: true,
      message: 'Camp created successfully',
      data: { id: result.insertedId.toString() }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create camp', 
      error: error.message 
    });
  }
});

router.put('/camps/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid camp ID' });
    }

    const db = getDb();
    const updateDoc = { updatedAt: new Date() };

    const allowedFields = [
      'name', 'location', 'address', 'city', 'state', 'pincode',
      'startTime', 'endTime', 'description', 'contactPerson',
      'contactNumber', 'contactEmail', 'targetDonors', 'status'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateDoc[field] = req.body[field];
      }
    });

    if (req.body.date) {
      updateDoc.date = new Date(req.body.date);
    }

    const result = await db.collection('camps').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, message: 'Camp not found' });
    }

    res.json({
      success: true,
      message: 'Camp updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update camp', 
      error: error.message 
    });
  }
});

router.delete('/camps/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid camp ID' });
    }

    const db = getDb();
    const result = await db.collection('camps').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Camp not found' });
    }

    // Also delete related registrations
    await db.collection('camp_registrations').deleteMany({ campId: new ObjectId(id) });

    res.json({
      success: true,
      message: 'Camp deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete camp', 
      error: error.message 
    });
  }
});

// ============================================
// BLOOD INVENTORY MANAGEMENT (CRUD)
// ============================================

router.get('/inventory', async (req, res) => {
  try {
    const db = getDb();
    const inventory = await db.collection('blood_inventory')
      .find()
      .sort({ bloodGroup: 1 })
      .toArray();

    res.json({
      success: true,
      data: inventory.map(item => ({
        id: item._id.toString(),
        bloodGroup: item.bloodGroup,
        units: item.units,
        lastUpdated: item.lastUpdated
      }))
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch inventory', 
      error: error.message 
    });
  }
});

router.put('/inventory/:bloodGroup', async (req, res) => {
  try {
    const { bloodGroup } = req.params;
    const { units, operation } = req.body;

    if (units === undefined || isNaN(units)) {
      return res.status(400).json({ success: false, message: 'Valid units value required' });
    }

    const db = getDb();
    const updateQuery = operation === 'add' 
      ? { $inc: { units: parseInt(units) }, $set: { lastUpdated: new Date() } }
      : { $set: { units: parseInt(units), lastUpdated: new Date() } };

    const result = await db.collection('blood_inventory').updateOne(
      { bloodGroup: bloodGroup.toUpperCase() },
      updateQuery,
      { upsert: true }
    );

    res.json({
      success: true,
      message: 'Inventory updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update inventory', 
      error: error.message 
    });
  }
});

// ============================================
// BLOOD REQUESTS MANAGEMENT (CRUD)
// ============================================

router.get('/requests', async (req, res) => {
  try {
    const db = getDb();
    const { 
      page = 1, 
      limit = 10, 
      status,
      bloodGroup,
      urgency
    } = req.query;

    const query = {};
    if (status) query.status = status;
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (urgency) query.urgency = urgency;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await db.collection('blood_requests').countDocuments(query);
    const requests = await db.collection('blood_requests')
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    res.json({
      success: true,
      data: requests.map(req => ({
        id: req._id.toString(),
        patientName: req.patientName,
        bloodGroup: req.bloodGroup,
        units: req.units,
        hospitalName: req.hospitalName,
        city: req.city,
        state: req.state,
        contactNumber: req.contactNumber,
        requiredDate: req.requiredDate,
        urgency: req.urgency,
        status: req.status,
        reason: req.reason,
        requestedBy: req.requestedBy?.toString(),
        createdAt: req.createdAt
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch requests', 
      error: error.message 
    });
  }
});

router.put('/requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid request ID' });
    }

    const { status, adminNotes } = req.body;
    const db = getDb();

    const updateDoc = {
      updatedAt: new Date()
    };

    if (status) updateDoc.status = status;
    if (adminNotes) updateDoc.adminNotes = adminNotes;

    const result = await db.collection('blood_requests').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    res.json({
      success: true,
      message: 'Request updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update request', 
      error: error.message 
    });
  }
});

router.delete('/requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid request ID' });
    }

    const db = getDb();
    const result = await db.collection('blood_requests').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    res.json({
      success: true,
      message: 'Request deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete request', 
      error: error.message 
    });
  }
});

// ============================================
// DONATIONS MANAGEMENT (CRUD)
// ============================================

router.get('/donations', async (req, res) => {
  try {
    const db = getDb();
    const { 
      page = 1, 
      limit = 10, 
      bloodGroup,
      fromDate,
      toDate
    } = req.query;

    const query = {};
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (fromDate || toDate) {
      query.donationDate = {};
      if (fromDate) query.donationDate.$gte = new Date(fromDate);
      if (toDate) query.donationDate.$lte = new Date(toDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await db.collection('donations').countDocuments(query);
    const donations = await db.collection('donations')
      .find(query)
      .sort({ donationDate: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    res.json({
      success: true,
      data: donations.map(d => ({
        id: d._id.toString(),
        donorId: d.donorId?.toString(),
        userId: d.userId?.toString(),
        campId: d.campId?.toString(),
        bloodGroup: d.bloodGroup,
        units: d.units,
        donationDate: d.donationDate,
        location: d.location,
        status: d.status,
        createdAt: d.createdAt
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch donations', 
      error: error.message 
    });
  }
});

router.post('/donations', async (req, res) => {
  try {
    const { donorId, userId, campId, bloodGroup, units, donationDate, location, status } = req.body;

    if (!bloodGroup || !units || !donationDate) {
      return res.status(400).json({ 
        success: false, 
        message: 'Blood group, units, and donation date are required' 
      });
    }

    const db = getDb();
    const donationDoc = {
      donorId: donorId ? new ObjectId(donorId) : null,
      userId: userId ? new ObjectId(userId) : null,
      campId: campId ? new ObjectId(campId) : null,
      bloodGroup,
      units: parseInt(units),
      donationDate: new Date(donationDate),
      location: location || '',
      status: status || 'completed',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('donations').insertOne(donationDoc);

    // Update blood inventory
    await db.collection('blood_inventory').updateOne(
      { bloodGroup },
      { 
        $inc: { units: parseInt(units) },
        $set: { lastUpdated: new Date() }
      },
      { upsert: true }
    );

    // Update donor's last donation date
    if (donorId) {
      await db.collection('donors').updateOne(
        { _id: new ObjectId(donorId) },
        { $set: { lastDonationDate: new Date(donationDate) } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Donation recorded successfully',
      data: { id: result.insertedId.toString() }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to record donation', 
      error: error.message 
    });
  }
});

router.delete('/donations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid donation ID' });
    }

    const db = getDb();
    const donation = await db.collection('donations').findOne({ _id: new ObjectId(id) });
    
    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    await db.collection('donations').deleteOne({ _id: new ObjectId(id) });

    // Optionally adjust inventory
    await db.collection('blood_inventory').updateOne(
      { bloodGroup: donation.bloodGroup },
      { 
        $inc: { units: -donation.units },
        $set: { lastUpdated: new Date() }
      }
    );

    res.json({
      success: true,
      message: 'Donation deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete donation', 
      error: error.message 
    });
  }
});

// ============================================
// REPORTS & ANALYTICS
// ============================================

router.get('/reports/donations-summary', async (req, res) => {
  try {
    const db = getDb();
    const { fromDate, toDate } = req.query;

    const matchStage = {};
    if (fromDate || toDate) {
      matchStage.donationDate = {};
      if (fromDate) matchStage.donationDate.$gte = new Date(fromDate);
      if (toDate) matchStage.donationDate.$lte = new Date(toDate);
    }

    const summary = await db.collection('donations').aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$bloodGroup',
          totalDonations: { $sum: 1 },
          totalUnits: { $sum: '$units' }
        }
      },
      { $sort: { _id: 1 } }
    ]).toArray();

    res.json({
      success: true,
      data: summary.map(item => ({
        bloodGroup: item._id,
        totalDonations: item.totalDonations,
        totalUnits: item.totalUnits
      }))
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate report', 
      error: error.message 
    });
  }
});

module.exports = router;
