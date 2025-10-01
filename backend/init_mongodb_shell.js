// MongoDB Shell Script to Initialize Blood Donation Database

// Function to generate sample data
function generateSampleData() {
  // Switch to the database
  db = db.getSiblingDB('blood_donation_system');
  
  // Clear existing collections
  db.users.drop();
  db.donors.drop();
  db.blood_inventory.drop();
  db.camps.drop();
  db.donations.drop();
  db.blood_requests.drop();
  db.appointments.drop();

  // 1. Users (15 records)
  const users = [
    {
      _id: ObjectId("000000000000000000000001"),
      name: "Admin User",
      email: "admin@bloodbank.com",
      password: "$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW", // admin123
      role: "admin",
      bloodGroup: "O+",
      isActive: true,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: ObjectId("000000000000000000000002"),
      name: "Hospital Admin",
      email: "hospital@bloodbank.com",
      password: "$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW",
      role: "hospital",
      isActive: true,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Add 13 more donor users
  for (let i = 1; i <= 13; i++) {
    users.push({
      _id: ObjectId(`10000000000000000000000${i}`),
      name: `Donor User ${i}`,
      email: `donor${i}@example.com`,
      password: "$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW",
      role: "donor",
      bloodGroup: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"][i % 8],
      isActive: true,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  db.users.insertMany(users);
  print(`Inserted ${users.length} users`);

  // 2. Donors (15 records)
  const donors = [];
  const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"];
  const states = ["Maharashtra", "Delhi", "Karnataka", "Telangana", "Tamil Nadu"];
  
  for (let i = 1; i <= 15; i++) {
    const bloodGroup = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"][i % 8];
    const city = cities[i % cities.length];
    const state = states[i % states.length];
    
    donors.push({
      _id: ObjectId(`20000000000000000000000${i}`),
      userId: ObjectId(`10000000000000000000000${((i-1) % 13) + 1}`),
      bloodGroup: bloodGroup,
      lastDonationDate: i % 3 === 0 ? new Date(2023, i % 12, 15) : null,
      isEligible: i % 4 !== 0,
      contactNumber: `98765${10000 + i}`,
      address: `${i} Main St, ${city}`,
      city: city, 
      state: state,
      pincode: `${400000 + i}`,
      weight: 60 + (i % 20),
      height: 160 + (i % 30),
      gender: i % 2 === 0 ? "male" : "female",
      dateOfBirth: new Date(1990 - (i % 20), i % 12, (i % 28) + 1),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  db.donors.insertMany(donors);
  print(`Inserted ${donors.length} donors`);

  // 3. Blood Inventory (8 records - one for each blood type)
  const bloodInventory = [
    { _id: ObjectId("300000000000000000000001"), bloodGroup: "A+", units: 15, lastUpdated: new Date() },
    { _id: ObjectId("300000000000000000000002"), bloodGroup: "A-", units: 8, lastUpdated: new Date() },
    { _id: ObjectId("300000000000000000000003"), bloodGroup: "B+", units: 12, lastUpdated: new Date() },
    { _id: ObjectId("300000000000000000000004"), bloodGroup: "B-", units: 5, lastUpdated: new Date() },
    { _id: ObjectId("300000000000000000000005"), bloodGroup: "O+", units: 20, lastUpdated: new Date() },
    { _id: ObjectId("300000000000000000000006"), bloodGroup: "O-", units: 10, lastUpdated: new Date() },
    { _id: ObjectId("300000000000000000000007"), bloodGroup: "AB+", units: 7, lastUpdated: new Date() },
    { _id: ObjectId("300000000000000000000008"), bloodGroup: "AB-", units: 3, lastUpdated: new Date() }
  ];
  db.blood_inventory.insertMany(bloodInventory);
  print(`Inserted ${bloodInventory.length} blood inventory records`);

  // 4. Camps (12 records)
  const camps = [];
  const campCities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata"];
  const campStates = ["Maharashtra", "Delhi", "Karnataka", "Telangana", "Tamil Nadu", "West Bengal"];
  
  for (let i = 1; i <= 12; i++) {
    const campDate = new Date();
    campDate.setDate(campDate.getDate() + (i * 7));
    const city = campCities[i % campCities.length];
    const state = campStates[i % campStates.length];
    
    camps.push({
      _id: ObjectId(`40000000000000000000000${i}`),
      name: `Blood Donation Camp ${i}`,
      location: `Community Center, ${city}`,
      address: `${i} Community Center, Main Road`,
      city: city,
      state: state,
      pincode: `${400000 + i}`,
      date: campDate,
      startTime: "09:00",
      endTime: "17:00",
      description: `Quarterly blood donation camp organized by ${["Red Cross", "Local Hospital", "NGO"][i % 3]}`,
      contactPerson: `Dr. ${["Smith", "Johnson", "Williams", "Brown", "Jones"][i % 5]}`,
      contactNumber: `98765${20000 + i}`,
      contactEmail: `camp${i}@bloodbank.org`,
      targetDonors: 100 + (i * 10),
      registeredDonors: 0,
      status: i < 6 ? "upcoming" : "completed",
      createdBy: ObjectId("000000000000000000000001"),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  db.camps.insertMany(camps);
  print(`Inserted ${camps.length} camps`);

  // 5. Donations (15 records)
  const donations = [];
  for (let i = 1; i <= 15; i++) {
    const donorIndex = (i % 15);
    const donationDate = new Date();
    donationDate.setDate(donationDate.getDate() - (i * 3));
    
    donations.push({
      _id: ObjectId(`50000000000000000000000${i}`),
      donorId: donors[donorIndex]._id,
      userId: donors[donorIndex].userId,
      campId: camps[i % 12]._id,
      bloodGroup: donors[donorIndex].bloodGroup,
      units: (i % 3) + 0.5,
      hemoglobin: 13.5 + (i % 2),
      bloodPressure: `${110 + (i % 20)}/${70 + (i % 10)}`,
      pulseRate: 70 + (i % 20),
      weight: 55 + (i % 20),
      status: i < 10 ? "completed" : "pending",
      notes: i % 3 === 0 ? "Regular donor" : "First time donor",
      donationDate: donationDate,
      createdAt: donationDate,
      updatedAt: donationDate
    });
  }
  db.donations.insertMany(donations);
  print(`Inserted ${donations.length} donations`);

  // 6. Blood Requests (15 records)
  const bloodRequests = [];
  const hospitals = [
    "City General Hospital", 
    "Metro Health Center", 
    "Global Hospital",
    "Apollo Hospital",
    "Fortis Hospital"
  ];
  
  for (let i = 1; i <= 15; i++) {
    const requestDate = new Date();
    requestDate.setDate(requestDate.getDate() + (i * 2));
    const city = cities[i % cities.length];
    
    bloodRequests.push({
      _id: ObjectId(`60000000000000000000000${i}`),
      patientName: `Patient ${i}`,
      bloodGroup: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"][i % 8],
      units: (i % 3) + 1,
      hospital: hospitals[i % hospitals.length],
      contactNumber: `98765${30000 + i}`,
      requiredDate: requestDate,
      status: ["pending", "approved", "completed", "rejected"][i % 4],
      requestedBy: i % 3 === 0 ? 
        ObjectId("000000000000000000000002") : // Hospital admin
        users[2 + (i % 10)]._id, // Random user
      notes: i % 2 === 0 ? "Emergency surgery required" : "Regular blood transfusion",
      address: `${i} Hospital Road, ${city}`,
      city: city,
      pincode: `${500000 + i}`,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  db.blood_requests.insertMany(bloodRequests);
  print(`Inserted ${bloodRequests.length} blood requests`);

  // 7. Appointments (15 records)
  const appointments = [];
  const timeSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"];
  
  for (let i = 1; i <= 15; i++) {
    const donorIndex = i % 15;
    const campIndex = i % 12;
    const appointmentDate = new Date(camps[campIndex].date);
    
    appointments.push({
      _id: ObjectId(`70000000000000000000000${i}`),
      donorId: donors[donorIndex]._id,
      campId: camps[campIndex]._id,
      date: appointmentDate,
      timeSlot: timeSlots[i % timeSlots.length],
      status: i < 10 ? "scheduled" : "completed",
      notes: i % 3 === 0 ? "First time donor" : "Regular donor",
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  db.appointments.insertMany(appointments);
  print(`Inserted ${appointments.length} appointments`);

  // Create indexes
  db.users.createIndex({ email: 1 }, { unique: true });
  db.users.createIndex({ role: 1 });
  db.users.createIndex({ bloodGroup: 1 });
  db.users.createIndex({ isActive: 1 });
  db.users.createIndex({ isVerified: 1 });

  db.donors.createIndex({ userId: 1 }, { unique: true });
  db.donors.createIndex({ bloodGroup: 1 });
  db.donors.createIndex({ isEligible: 1 });
  db.donors.createIndex({ city: 1, state: 1 });
  db.donors.createIndex({ lastDonationDate: 1 });

  db.blood_inventory.createIndex({ bloodGroup: 1 }, { unique: true });

  db.camps.createIndex({ date: 1 });
  db.camps.createIndex({ status: 1 });
  db.camps.createIndex({ city: 1, state: 1 });
  db.camps.createIndex({ name: "text", description: "text", location: "text" });

  db.donations.createIndex({ donorId: 1 });
  db.donations.createIndex({ userId: 1 });
  db.donations.createIndex({ campId: 1 });
  db.donations.createIndex({ donationDate: -1 });
  db.donations.createIndex({ bloodGroup: 1 });
  db.donations.createIndex({ status: 1 });

  db.blood_requests.createIndex({ bloodGroup: 1 });
  db.blood_requests.createIndex({ status: 1 });
  db.blood_requests.createIndex({ requiredDate: 1 });
  db.blood_requests.createIndex({ requestedBy: 1 });
  db.blood_requests.createIndex({ hospital: "text", patientName: "text" });

  db.appointments.createIndex({ donorId: 1 });
  db.appointments.createIndex({ campId: 1 });
  db.appointments.createIndex({ date: 1 });
  db.appointments.createIndex({ status: 1 });
  db.appointments.createIndex({ donorId: 1, campId: 1 }, { unique: true });

  print("\n✅ Database initialized successfully!");
  print("Admin login: admin@bloodbank.com / admin123");
  print("Total records inserted:");
  print(`- Users: 15`);
  print(`- Donors: 15`);
  print(`- Blood Inventory: 8`);
  print(`- Camps: 12`);
  print(`- Donations: 15`);
  print(`- Blood Requests: 15`);
  print(`- Appointments: 15`);
}

// Execute the function
generateSampleData();
