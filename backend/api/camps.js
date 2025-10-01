const express = require('express');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/database');
const router = express.Router();
// watch chat // Middleware to handle preflight requests
router.options('/', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.sendStatus(200);
});

// Route to get all upcoming camps or a specific camp by ID
router.get('/', async (req, res) => {
  const { id } = req.query;

  try {
    if (id) {
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid camp id' });
      }

      const camp = await getDb().collection('camps').findOne({ _id: new ObjectId(id) });

      if (!camp) {
        return res.status(404).json({ success: false, message: 'Camp not found' });
      }

      return res.json({
        success: true,
        data: {
          id: camp._id.toString(),
          name: camp.name,
          location: camp.location,
          address: camp.address,
          city: camp.city,
          state: camp.state,
          pincode: camp.pincode,
          date: camp.date.toISOString().split('T')[0],
          startTime: camp.startTime,
          endTime: camp.endTime,
          description: camp.description,
          contactPerson: camp.contactPerson,
          contactNumber: camp.contactNumber,
          contactEmail: camp.contactEmail,
          targetDonors: camp.targetDonors,
          registeredDonors: camp.registeredDonors,
          status: camp.status,
        },
      });
    }

    const camps = await getDb()
      .collection('camps')
      .find({ date: { $gte: new Date() } }, { sort: { date: 1 }, limit: 50 })
      .toArray();

    return res.json({
      success: true,
      data: camps.map((camp) => ({
        id: camp._id.toString(),
        name: camp.name,
        location: camp.location,
        address: camp.address,
        city: camp.city,
        state: camp.state,
        pincode: camp.pincode,
        date: camp.date.toISOString().split('T')[0],
        startTime: camp.startTime,
        endTime: camp.endTime,
        description: camp.description,
        contactPerson: camp.contactPerson,
        contactNumber: camp.contactNumber,
        contactEmail: camp.contactEmail,
        targetDonors: camp.targetDonors,
        registeredDonors: camp.registeredDonors,
        status: camp.status,
      })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch camps', error: error.message });
  }
});

// Route to create a new camp
router.post('/', async (req, res) => {
  const data = req.body;

  const requiredFields = ['name', 'location', 'date', 'startTime', 'endTime', 'description', 'contactPerson', 'contactNumber'];
  for (const field of requiredFields) {
    if (!data[field] || data[field].trim() === '') {
      return res.status(400).json({ success: false, message: `${field} is required` });
    }
  }

  const camp = {
    name: data.name,
    location: data.location,
    address: data.address || '',
    city: data.city || '',
    state: data.state || '',
    pincode: data.pincode || '',
    date: new Date(data.date),
    startTime: data.startTime,
    endTime: data.endTime,
    description: data.description,
    contactPerson: data.contactPerson,
    contactNumber: data.contactNumber,
    contactEmail: data.contactEmail || '',
    targetDonors: data.targetDonors ? parseInt(data.targetDonors, 10) : 0,
    registeredDonors: 0,
    createdBy: data.userId || null,
    createdAt: new Date(),
    updatedAt: new Date(),
    status: data.status || 'upcoming',
  };

  try {
    const result = await getDb().collection('camps').insertOne(camp);

    return res.json({
      success: true,
      message: 'Camp created successfully',
      campId: result.insertedId.toString(),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create camp', error: error.message });
  }
});

module.exports = router;