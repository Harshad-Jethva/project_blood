const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { connectToDatabase, getDb } = require('./config/database');
const { ensureCollectionsAndIndexes, seedDatabaseIfEmpty } = require('./setupDatabase');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Routes
const aiCertificateRoutes = require('./api/ai-certificate');
const bloodInventoryRoutes = require('./api/blood-inventory');
const campRegistrationsRoutes = require('./api/camp-registrations');
const campsRoutes = require('./api/camps');
const dataEndpointsRoutes = require('./api/data-endpoints');
const donationStatsRoutes = require('./api/donation-stats');
const loginRoutes = require('./api/login');
const profileRoutes = require('./api/profile');
const registerRoutes = require('./api/register');
const requestBloodRoutes = require('./api/request-blood');
const authRoutes = require('./api/auth');
const adminRoutes = require('./api/admin');

app.use('/api/ai-certificate', aiCertificateRoutes);
app.use('/api/blood-inventory', bloodInventoryRoutes);
app.use('/api/camp-registrations', campRegistrationsRoutes);
app.use('/api/camps', campsRoutes);
app.use('/api/data-endpoints', dataEndpointsRoutes);
app.use('/api/donation-stats', donationStatsRoutes);
app.use('/api/login', loginRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/register', registerRoutes);
app.use('/api/request-blood', requestBloodRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// DB Health Check
app.get('/health/db', async (req, res) => {
    try {
        await connectToDatabase();
        const db = getDb();
        const result = await db.command({ ping: 1 });
        return res.json({ ok: true, ping: result && result.ok === 1 });
    } catch (error) {
        return res.status(500).json({ ok: false, error: error.message });
    }
});

// Health Check
app.get('/', (req, res) => {
    res.send('Server is running');
});

// Start Server
app.listen(PORT, async () => {
    try {
        await connectToDatabase();
        await ensureCollectionsAndIndexes();
        await seedDatabaseIfEmpty();
        console.log(`Server is running on http://localhost:${PORT}`);
    } catch (error) {
        console.error('Failed to connect to the database:', error);
        process.exit(1);
    }
});