const express = require('express');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/database');

const router = express.Router();

router.post('/request-blood', async (req, res) => {
    const db = getDb();
    const data = req.body;

    // Validate input
    const requiredFields = ['patientName', 'bloodGroup', 'units', 'hospital', 'contactNumber', 'requiredDate'];
    for (const field of requiredFields) {
        if (!data[field]) {
            return res.status(400).json({ success: false, message: `${field} is required` });
        }
    }

    try {
        // Check if there's enough blood in inventory
        const inventory = await db.collection('blood_inventory').findOne({ bloodGroup: data.bloodGroup });

        if (!inventory || inventory.units < data.units) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient blood units available',
                availableUnits: inventory ? inventory.units : 0
            });
        }

        // Create blood request
        const request = {
            patientName: data.patientName,
            bloodGroup: data.bloodGroup,
            units: parseInt(data.units, 10),
            hospital: data.hospital,
            contactNumber: data.contactNumber,
            requiredDate: new Date(data.requiredDate),
            status: 'pending',
            requestedBy: data.userId || null,
            notes: data.notes || '',
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await db.collection('blood_requests').insertOne(request);

        // Update inventory
        await db.collection('blood_inventory').updateOne(
            { _id: inventory._id },
            { $inc: { units: -parseInt(data.units, 10) } }
        );

        res.json({
            success: true,
            message: 'Blood request submitted successfully',
            requestId: result.insertedId.toString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to process blood request',
            error: error.message
        });
    }
});

module.exports = router;