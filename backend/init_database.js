const db = require('./config/database');

async function initializeDatabase() {
  try {
    // Drop existing collections (be careful with this in production)
    const collections = [
      'users',
      'donors',
      'blood_requests',
      'donations',
      'blood_inventory',
      'camps',
      'certificates',
    ];

    for (const collection of collections) {
      const col = db.getCollection(collection);
      await col.drop().catch(() => console.log(`Collection ${collection} does not exist, skipping drop.`));
      console.log(`Dropped collection: ${collection}`);
    }

    // 1. Users Collection
    const users = [
      {
        name: 'Admin User',
        email: 'admin@bloodbank.com',
        password: 'admin123', // Hash passwords in production
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123', // Hash passwords in production
        role: 'donor',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const userIds = [];
    for (const user of users) {
      const result = await db.getCollection('users').insertOne(user);
      userIds.push(result.insertedId);
      console.log(`Inserted user: ${user.email}`);
    }

    // 2. Donors Collection
    const donors = [
      {
        userId: userIds[1],
        bloodGroup: 'A+',
        dateOfBirth: '1990-05-15',
        gender: 'male',
        weight: 70,
        contactNumber: '9876543210',
        address: '123 Main St, City',
        lastDonationDate: null,
        isAvailable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    for (const donor of donors) {
      await db.getCollection('donors').insertOne(donor);
      console.log('Inserted donor record');
    }

    // 3. Blood Inventory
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

    for (const item of bloodInventory) {
      await db.getCollection('blood_inventory').insertOne(item);
    }
    console.log('Initialized blood inventory');

    // 4. Blood Requests
    const bloodRequests = [
      {
        patientName: 'Jane Smith',
        bloodGroup: 'B+',
        units: 2,
        hospital: 'City General Hospital',
        contactNumber: '9876543211',
        requestedBy: userIds[1],
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    for (const request of bloodRequests) {
      await db.getCollection('blood_requests').insertOne(request);
    }
    console.log('Added sample blood requests');

    // 5. Blood Donation Camps
    const camps = [
      {
        name: 'Annual Blood Donation Camp',
        location: 'Community Center, Main Street',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        startTime: '09:00',
        endTime: '17:00',
        description: 'Annual blood donation camp organized by Red Cross',
        contactPerson: 'Dr. Robert Johnson',
        contactNumber: '9876543212',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    for (const camp of camps) {
      await db.getCollection('camps').insertOne(camp);
    }
    console.log('Added sample donation camps');

    console.log('\nDatabase initialization completed successfully!');
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    db.getClient().close();
  }
}

initializeDatabase();