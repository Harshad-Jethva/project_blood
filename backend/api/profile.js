const express = require('express');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/database');
const router = express.Router();

// Middleware to handle preflight requests
router.options('*', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.sendStatus(200);
});

// Helper function to get user profile
async function getUserProfile(userId) {
  const db = getDb();
  const user = await db.collection('users').findOne({ _id: new ObjectId(userId) });
  if (!user) {
    return null;
  }

  const donor = await db.collection('donors').findOne({ userId: new ObjectId(userId) });
  const donations = await db
    .collection('donations')
    .find({ donorId: donor?._id }, { sort: { donationDate: -1 } })
    .toArray();

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      bloodGroup: user.bloodGroup,
      createdAt: user.createdAt.toISOString(),
    },
    donor: donor
      ? {
          id: donor._id.toString(),
          contactNumber: donor.contactNumber,
          address: donor.address,
          city: donor.city,
          state: donor.state,
          pincode: donor.pincode,
          lastDonationDate: donor.lastDonationDate?.toISOString() || null,
          isEligible: donor.isEligible,
          totalDonations: donations.length,
        }
      : null,
    donations: donations.map((d) => ({
      id: d._id.toString(),
      donationDate: d.donationDate.toISOString(),
      units: d.units,
      location: d.location,
      campaign: d.campaign || null,
    })),
  };
}

// Route to get user profile
router.get('/', async (req, res) => {
  const userId = req.query.userId;

  if (!userId) {
    return res.status(400).json({ success: false, message: 'User ID is required' });
  }

  try {
    const profile = await getUserProfile(userId);

    if (!profile) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'An error occurred', error: error.message });
  }
});

// Route to update user profile
router.put('/', async (req, res) => {
  const userId = req.body.userId;
  const { name, contactNumber, address, city, state, pincode } = req.body;

  if (!userId || !name || !contactNumber || !address || !city || !state || !pincode) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  try {
    // Update user
    await getDb().collection('users').updateOne(
      { _id: new ObjectId(userId) },
      { $set: { name, updatedAt: new Date() } }
    );

    // Update or create donor profile
    const donorData = {
      contactNumber,
      address,
      city,
      state,
      pincode,
      updatedAt: new Date(),
    };

    await getDb().collection('donors').updateOne(
      { userId: new ObjectId(userId) },
      { $set: donorData },
      { upsert: true }
    );

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'An error occurred', error: error.message });
  }
});

module.exports = router;