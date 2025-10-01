const express = require('express');
const { getDb } = require('../config/database');
const router = express.Router();

// Middleware to handle preflight requests
router.options('/', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.sendStatus(200);
});

// Route to fetch donation statistics
router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const donorsCol = db.collection('donors');
    const campsCol = db.collection('camps');
    const donationsCol = db.collection('donations');

    // Total donors (active eligible donors)
    const totalDonors = await donorsCol.countDocuments({ isEligible: true });

    // Total camps (up to today)
    const now = new Date();
    const totalCamps = await campsCol.countDocuments({ date: { $lte: now } });

    // Total trusts/organizers (distinct createdBy not null)
    const distinctCreators = await campsCol.distinct('createdBy', { createdBy: { $ne: null } });
    const totalTrusts = distinctCreators.length;

    // Lives saved estimation = sum(units) * 3
    const pipeline = [
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalUnits: { $sum: '$units' } } },
    ];
    const aggCursor = await donationsCol.aggregate(pipeline).toArray();
    const totalUnits = aggCursor.length > 0 ? aggCursor[0].totalUnits : 0;
    const livesSaved = Math.round(totalUnits * 3);

    res.json({
      success: true,
      data: {
        totalDonors,
        totalCamps,
        totalTrusts,
        livesSaved,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donation stats',
      error: error.message,
    });
  }
});

module.exports = router;