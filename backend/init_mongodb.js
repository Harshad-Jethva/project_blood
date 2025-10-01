const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

// Connection URI - Update this with your MongoDB connection string
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGODB_DB || 'blood_donation_system';

// Sample data
const sampleUsers = [
  {
    _id: new ObjectId('000000000000000000000001'),
    name: 'Admin User',
    email: 'admin@bloodbank.com',
    password: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // password: admin123
    role: 'admin',
    bloodGroup: 'O+',
    isActive: true,
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: new ObjectId('000000000000000000000002'),
    name: 'John Doe',
    email: 'john@example.com',
    password: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // password: password123
    role: 'donor',
    bloodGroup: 'A+',
    isActive: true,
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const sampleDonors = [
  {
    _id: new ObjectId('100000000000000000000001'),
    userId: new ObjectId('000000000000000000000002'),
    bloodGroup: 'A+',
    lastDonationDate: null,
    isEligible: true,
    contactNumber: '9876543211',
    address: '123 Main St, City',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    weight: 70,
    height: 175,
    gender: 'male',
    dateOfBirth: new Date('1990-05-15'),
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const sampleBloodInventory = [
  { _id: new ObjectId('200000000000000000000001'), bloodGroup: 'A+', units: 15, lastUpdated: new Date() },
  { _id: new ObjectId('200000000000000000000002'), bloodGroup: 'A-', units: 8, lastUpdated: new Date() },
  { _id: new ObjectId('200000000000000000000003'), bloodGroup: 'B+', units: 12, lastUpdated: new Date() },
  { _id: new ObjectId('200000000000000000000004'), bloodGroup: 'B-', units: 5, lastUpdated: new Date() },
  { _id: new ObjectId('200000000000000000000005'), bloodGroup: 'O+', units: 20, lastUpdated: new Date() },
  { _id: new ObjectId('200000000000000000000006'), bloodGroup: 'O-', units: 10, lastUpdated: new Date() },
  { _id: new ObjectId('200000000000000000000007'), bloodGroup: 'AB+', units: 7, lastUpdated: new Date() },
  { _id: new ObjectId('200000000000000000000008'), bloodGroup: 'AB-', units: 3, lastUpdated: new Date() }
];

const sampleCamps = [
  {
    _id: new ObjectId('300000000000000000000001'),
    name: 'Mega Blood Donation Camp',
    location: 'Community Center, Main Street',
    address: '123 Community Center, Main Road',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    startTime: '09:00',
    endTime: '17:00',
    description: 'Annual blood donation camp organized by Red Cross',
    contactPerson: 'Dr. Robert Johnson',
    contactNumber: '9876543212',
    contactEmail: 'camp@bloodbank.com',
    targetDonors: 100,
    registeredDonors: 0,
    status: 'upcoming',
    createdBy: new ObjectId('000000000000000000000001'),
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const sampleDonations = [
  {
    _id: new ObjectId('400000000000000000000001'),
    donorId: new ObjectId('100000000000000000000001'),
    userId: new ObjectId('000000000000000000000002'),
    campId: new ObjectId('300000000000000000000001'),
    bloodGroup: 'A+',
    units: 1.0,
    hemoglobin: 14.5,
    bloodPressure: '120/80',
    pulseRate: 72,
    weight: 70,
    status: 'completed',
    notes: 'Regular donor',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const sampleBloodRequests = [
  {
    _id: 'req_001',
    patientName: 'Jane Smith',
    bloodGroup: 'A+',
    units: 2,
    hospital: 'City General Hospital',
    contactNumber: '9876543213',
    requiredDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    status: 'pending',
    requestedBy: new ObjectId('000000000000000000000002'),
    notes: 'Emergency surgery required',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const sampleAppointments = [
  {
    _id: new ObjectId('600000000000000000000001'),
    donorId: new ObjectId('100000000000000000000001'),
    campId: new ObjectId('300000000000000000000001'),
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    timeSlot: '10:00 AM',
    status: 'scheduled',
    notes: 'Regular donation',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

async function createIndexes(db) {
  // Users collection indexes
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ role: 1 });
  await db.collection('users').createIndex({ bloodGroup: 1 });
  await db.collection('users').createIndex({ isActive: 1 });
  await db.collection('users').createIndex({ isVerified: 1 });
  console.log('Created users collection indexes');

  // Donors collection indexes
  await db.collection('donors').createIndex({ userId: 1 }, { unique: true });
  await db.collection('donors').createIndex({ bloodGroup: 1 });
  await db.collection('donors').createIndex({ isEligible: 1 });
  await db.collection('donors').createIndex({ city: 1, state: 1 });
  await db.collection('donors').createIndex({ lastDonationDate: 1 });
  console.log('Created donors collection indexes');

  // Blood Inventory indexes
  await db.collection('blood_inventory').createIndex(
    { bloodGroup: 1 },
    { unique: true }
  );
  console.log('Created blood_inventory collection indexes');

  // Camps collection indexes
  await db.collection('camps').createIndex({ date: 1 });
  await db.collection('camps').createIndex({ status: 1 });
  await db.collection('camps').createIndex({ city: 1, state: 1 });
  await db.collection('camps').createIndex({ name: 'text', description: 'text', location: 'text' });
  console.log('Created camps collection indexes');

  // Donations collection indexes
  await db.collection('donations').createIndex({ donorId: 1 });
  await db.collection('donations').createIndex({ userId: 1 });
  await db.collection('donations').createIndex({ campId: 1 });
  await db.collection('donations').createIndex({ donationDate: -1 });
  await db.collection('donations').createIndex({ bloodGroup: 1 });
  await db.collection('donations').createIndex({ status: 1 });
  console.log('Created donations collection indexes');

  // Blood Requests collection indexes
  await db.collection('blood_requests').createIndex({ bloodGroup: 1 });
  await db.collection('blood_requests').createIndex({ status: 1 });
  await db.collection('blood_requests').createIndex({ requiredDate: 1 });
  await db.collection('blood_requests').createIndex({ requestedBy: 1 });
  await db.collection('blood_requests').createIndex({ hospital: 'text', patientName: 'text' });
  console.log('Created blood_requests collection indexes');

  // Appointments collection indexes
  await db.collection('appointments').createIndex({ donorId: 1 });
  await db.collection('appointments').createIndex({ campId: 1 });
  await db.collection('appointments').createIndex({ date: 1 });
  await db.collection('appointments').createIndex({ status: 1 });
  await db.collection('appointments').createIndex({ donorId: 1, campId: 1 }, { unique: true });
  console.log('Created appointments collection indexes');
}

async function initializeDatabase() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db(dbName);

    // Clear existing collections
    await db.collection('users').deleteMany({});
    await db.collection('donors').deleteMany({});
    await db.collection('blood_inventory').deleteMany({});
    await db.collection('camps').deleteMany({});
    await db.collection('donations').deleteMany({});
    await db.collection('blood_requests').deleteMany({});
    await db.collection('appointments').deleteMany({});

    // Insert sample data
    await db.collection('users').insertMany(sampleUsers);
    await db.collection('donors').insertMany(sampleDonors);
    // Blood Inventory
    await db.collection('blood_inventory').insertMany(sampleBloodInventory);
    console.log('Inserted blood inventory');
    
    // Camps
    await db.collection('camps').insertMany(sampleCamps);
    console.log('Inserted camps');
    
    // Donations
    await db.collection('donations').insertMany(sampleDonations);
    console.log('Inserted donations');
    
    // Blood Requests
    await db.collection('blood_requests').insertMany(sampleBloodRequests);
    console.log('Inserted blood requests');
    
    console.log('Database initialization completed successfully!');
    
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run the initialization
initializeDatabase();
