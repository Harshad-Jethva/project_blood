<?php
require_once __DIR__ . '/config/database.php';

// Function to initialize collections with sample data
function initializeDatabase() {
    global $db;
    
    try {
        // Drop existing collections (be careful with this in production)
        $collections = [
            'users',
            'donors',
            'blood_requests',
            'donations',
            'blood_inventory',
            'camps',
            'certificates'
        ];
        
        foreach ($collections as $collection) {
            $db->getCollection($collection)->drop();
            echo "Dropped collection: $collection\n";
        }
        
        // 1. Users Collection
        $users = [
            [
                'name' => 'Admin User',
                'email' => 'admin@bloodbank.com',
                'password' => password_hash('admin123', PASSWORD_BCRYPT),
                'role' => 'admin',
                'createdAt' => new MongoDB\BSON\UTCDateTime(),
                'updatedAt' => new MongoDB\BSON\UTCDateTime()
            ],
            [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'password' => password_hash('password123', PASSWORD_BCRYPT),
                'role' => 'donor',
                'createdAt' => new MongoDB\BSON\UTCDateTime(),
                'updatedAt' => new MongoDB\BSON\UTCDateTime()
            ]
        ];
        
        $userIds = [];
        foreach ($users as $user) {
            $result = $db->getCollection('users')->insertOne($user);
            $userIds[] = $result->getInsertedId();
            echo "Inserted user: {$user['email']}\n";
        }
        
        // 2. Donors Collection
        $donors = [
            [
                'userId' => $userIds[1],
                'bloodGroup' => 'A+',
                'dateOfBirth' => '1990-05-15',
                'gender' => 'male',
                'weight' => 70,
                'contactNumber' => '9876543210',
                'address' => '123 Main St, City',
                'lastDonationDate' => null,
                'isAvailable' => true,
                'createdAt' => new MongoDB\BSON\UTCDateTime(),
                'updatedAt' => new MongoDB\BSON\UTCDateTime()
            ]
        ];
        
        $donorIds = [];
        foreach ($donors as $donor) {
            $result = $db->getCollection('donors')->insertOne($donor);
            $donorIds[] = $result->getInsertedId();
            echo "Inserted donor record\n";
        }
        
        // 3. Blood Inventory
        $bloodInventory = [
            ['bloodGroup' => 'A+', 'units' => 15, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()],
            ['bloodGroup' => 'A-', 'units' => 8, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()],
            ['bloodGroup' => 'B+', 'units' => 12, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()],
            ['bloodGroup' => 'B-', 'units' => 5, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()],
            ['bloodGroup' => 'O+', 'units' => 20, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()],
            ['bloodGroup' => 'O-', 'units' => 10, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()],
            ['bloodGroup' => 'AB+', 'units' => 7, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()],
            ['bloodGroup' => 'AB-', 'units' => 3, 'lastUpdated' => new MongoDB\BSON\UTCDateTime()]
        ];
        
        foreach ($bloodInventory as $item) {
            $db->getCollection('blood_inventory')->insertOne($item);
        }
        echo "Initialized blood inventory\n";
        
        // 4. Blood Requests
        $bloodRequests = [
            [
                'patientName' => 'Jane Smith',
                'bloodGroup' => 'B+',
                'units' => 2,
                'hospital' => 'City General Hospital',
                'contactNumber' => '9876543211',
                'requestedBy' => $userIds[1],
                'status' => 'pending',
                'createdAt' => new MongoDB\BSON\UTCDateTime(),
                'updatedAt' => new MongoDB\BSON\UTCDateTime()
            ]
        ];
        
        foreach ($bloodRequests as $request) {
            $db->getCollection('blood_requests')->insertOne($request);
        }
        echo "Added sample blood requests\n";
        
        // 5. Blood Donation Camps
        $camps = [
            [
                'name' => 'Annual Blood Donation Camp',
                'location' => 'Community Center, Main Street',
                'date' => new MongoDB\BSON\UTCDateTime(strtotime('+7 days') * 1000),
                'startTime' => '09:00',
                'endTime' => '17:00',
                'description' => 'Annual blood donation camp organized by Red Cross',
                'contactPerson' => 'Dr. Robert Johnson',
                'contactNumber' => '9876543212',
                'createdAt' => new MongoDB\BSON\UTCDateTime(),
                'updatedAt' => new MongoDB\BSON\UTCDateTime()
            ]
        ];
        
        foreach ($camps as $camp) {
            $db->getCollection('camps')->insertOne($camp);
        }
        echo "Added sample donation camps\n";
        
        echo "\nDatabase initialization completed successfully!\n";
        
    } catch (Exception $e) {
        die("Error initializing database: " . $e->getMessage());
    }
}

// Run the initialization
initializeDatabase();
?>
