const { connectToDatabase, getDb } = require('./config/database');

async function ensureCollectionsAndIndexes() {
  await connectToDatabase();
  const db = getDb();

  const collectionsNeeded = [
    'users',
    'donors',
    'blood_inventory',
    'camps',
    'donations',
    'blood_requests',
    'camp_registrations',
    'certificates',
    'appointments',
  ];

  const existing = await db.listCollections().toArray();
  const existingNames = new Set(existing.map((c) => c.name));

  for (const name of collectionsNeeded) {
    if (!existingNames.has(name)) {
      await db.createCollection(name);
      console.log(`Created collection: ${name}`);
    }
  }

  // Indexes
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ role: 1 });
  await db.collection('users').createIndex({ bloodGroup: 1 });

  await db.collection('donors').createIndex({ userId: 1 }, { unique: true });
  await db.collection('donors').createIndex({ bloodGroup: 1 });
  await db.collection('donors').createIndex({ city: 1, state: 1 });

  await db.collection('blood_inventory').createIndex({ bloodGroup: 1 }, { unique: true });

  await db.collection('camps').createIndex({ date: 1 });
  await db.collection('camps').createIndex({ status: 1 });
  await db.collection('camps').createIndex({ city: 1, state: 1 });

  await db.collection('donations').createIndex({ donorId: 1 });
  await db.collection('donations').createIndex({ userId: 1 });
  await db.collection('donations').createIndex({ campId: 1 });
  await db.collection('donations').createIndex({ donationDate: -1 });

  await db.collection('blood_requests').createIndex({ bloodGroup: 1 });
  await db.collection('blood_requests').createIndex({ status: 1 });
  await db.collection('blood_requests').createIndex({ requiredDate: 1 });
  await db.collection('blood_requests').createIndex({ requestedBy: 1 });

  await db.collection('camp_registrations').createIndex({ campId: 1 });
  await db.collection('camp_registrations').createIndex({ email: 1 });
  await db.collection('camp_registrations').createIndex({ campId: 1, email: 1 }, { unique: true });

  await db.collection('certificates').createIndex({ certificateNumber: 1 }, { unique: true });

  await db.collection('appointments').createIndex({ donorId: 1 });
  await db.collection('appointments').createIndex({ campId: 1 });
  await db.collection('appointments').createIndex({ date: 1 });

  console.log('Database collections and indexes ensured.');
}

async function seedDatabaseIfEmpty() {
  await connectToDatabase();
  const db = getDb();

  // Seed blood inventory if empty
  const invCount = await db.collection('blood_inventory').countDocuments();
  if (invCount === 0) {
    const bloodInventory = [
      { bloodGroup: 'A+', units: 15, lastUpdated: new Date() },
      { bloodGroup: 'A-', units: 8, lastUpdated: new Date() },
      { bloodGroup: 'B+', units: 12, lastUpdated: new Date() },
      { bloodGroup: 'B-', units: 5, lastUpdated: new Date() },
      { bloodGroup: 'O+', units: 20, lastUpdated: new Date() },
      { bloodGroup: 'O-', units: 10, lastUpdated: new Date() },
      { bloodGroup: 'AB+', units: 7, lastUpdated: new Date() },
      { bloodGroup: 'AB-', units: 3, lastUpdated: new Date() },
    ];
    await db.collection('blood_inventory').insertMany(bloodInventory);
    console.log('Seeded blood_inventory');
  }

  // Seed an upcoming camp if none exist in the future
  const now = new Date();
  const upcomingCount = await db.collection('camps').countDocuments({ date: { $gte: now } });
  if (upcomingCount === 0) {
    const sampleCamp = {
      name: 'City Mega Blood Donation Camp',
      location: 'Community Center, Main Street',
      address: '123 Community Center, Main Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      startTime: '09:00',
      endTime: '17:00',
      description: 'Join us to donate blood and save lives. Walk-ins welcome.',
      contactPerson: 'Dr. Robert Johnson',
      contactNumber: '9876543212',
      contactEmail: 'camp@bloodbank.com',
      targetDonors: 100,
      registeredDonors: 0,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: 'upcoming',
    };
    await db.collection('camps').insertOne(sampleCamp);
    console.log('Seeded sample upcoming camp');
  }
}

module.exports = { ensureCollectionsAndIndexes, seedDatabaseIfEmpty };


