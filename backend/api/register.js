const express = require('express');
const bcrypt = require('bcrypt');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/database');

const router = express.Router();

router.post('/register', async (req, res) => {
    const db = getDb();
    const data = req.body;

    // Validate input
    if (!data.name || !data.email || !data.password || !data.bloodGroup) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    try {
        // Check if user already exists
        const existingUser = await db.collection('users').findOne({ email: data.email });

        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        // Create user
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = {
            name: data.name,
            email: data.email,
            password: hashedPassword,
            role: 'donor',
            bloodGroup: data.bloodGroup,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const userResult = await db.collection('users').insertOne(user);

        // Create donor profile
        const donor = {
            userId: userResult.insertedId,
            bloodGroup: data.bloodGroup,
            lastDonationDate: null,
            isEligible: true,
            contactNumber: data.contactNumber || '',
            address: data.address || '',
            city: data.city || '',
            state: data.state || '',
            pincode: data.pincode || '',
            createdAt: new Date(),
            updatedAt: new Date()
        };

        await db.collection('donors').insertOne(donor);

        res.json({
            success: true,
            message: 'Registration successful',
            userId: userResult.insertedId.toString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
});

module.exports = router;