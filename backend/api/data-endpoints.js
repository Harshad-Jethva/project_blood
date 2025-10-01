const express = require('express');
const { getDb } = require('../config/database');
const router = express.Router();

// Middleware to handle preflight requests
router.options('*', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.sendStatus(200);
});

// Route to get blood inventory
router.get('/blood-inventory', async (req, res) => {
  try {
    const db = getDb();
    const inventory = await db
      .collection('blood_inventory')
      .aggregate([
        { $match: { status: 'available' } },
        { $group: { _id: '$bloodGroup', units: { $sum: '$units' } } },
      ])
      .toArray();

    const allBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const result = allBloodGroups.map((group) => {
      const item = inventory.find((i) => i._id === group);
      return { bloodGroup: group, units: item ? item.units : 0 };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Database error', message: error.message });
  }
});

// Route to get upcoming camps
router.get('/camps/upcoming', async (req, res) => {
  try {
    const camps = await db
      .collection('camps')
      .find({ date: { $gte: new Date() } }, { sort: { date: 1 }, limit: 5 })
      .toArray();

    res.json(
      camps.map((camp) => ({
        id: camp._id.toString(),
        name: camp.name,
        description: camp.description,
        location: camp.location,
        date: camp.date.toISOString().split('T')[0],
        startTime: camp.startTime,
        endTime: camp.endTime,
        organizer: camp.organizer,
        contactNumber: camp.contactNumber,
      }))
    );
  } catch (error) {
    res.status(500).json({ error: 'Database error', message: error.message });
  }
});

// Route to get donation statistics
router.get('/donations/stats', async (req, res) => {
  try {
    const totalDonors = await db.collection('donors').countDocuments({ status: 'active' });
    const totalCamps = await db.collection('camps').countDocuments({ date: { $lte: new Date() } });
    const totalTrusts = await db.collection('camps').distinct('organizer').then((trusts) => trusts.length);
    const totalDonations = await db
      .collection('donations')
      .aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$units' } } }])
      .toArray();

    const livesSaved = (totalDonations[0]?.total || 0) * 3;

    res.json({
      totalDonors,
      totalCamps,
      totalTrusts,
      livesSaved,
    });
  } catch (error) {
    res.status(500).json({ error: 'Database error', message: error.message });
  }
});

module.exports = router;