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

// Route to fetch blood inventory
router.get('/', async (req, res) => {
  try {
    const docs = await getDb()
      .collection('blood_inventory')
      .find({})
      .sort({ bloodGroup: 1 })
      .toArray();

    const inventory = docs.map((item) => ({
      bloodGroup: item.bloodGroup,
      units: typeof item.units === 'number' ? item.units : 0,
      lastUpdated: item.lastUpdated instanceof Date
        ? item.lastUpdated.toISOString()
        : new Date().toISOString(),
    }));

    return res.json({ success: true, data: inventory });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch blood inventory',
      error: error.message,
    });
  }
});

module.exports = router;