<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/database.php';

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

// Validate input
if (empty($data['name']) || empty($data['email']) || empty($data['password']) || empty($data['bloodGroup'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'All fields are required']);
    exit;
}

try {
    // Check if user already exists
    $existingUser = $db->getCollection('users')->findOne(['email' => $data['email']]);
    
    if ($existingUser) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email already registered']);
        exit;
    }
    
    // Create user
    $user = [
        'name' => $data['name'],
        'email' => $data['email'],
        'password' => password_hash($data['password'], PASSWORD_BCRYPT),
        'role' => 'donor',
        'bloodGroup' => $data['bloodGroup'],
        'createdAt' => new MongoDB\BSON\UTCDateTime(),
        'updatedAt' => new MongoDB\BSON\UTCDateTime()
    ];
    
    $result = $db->getCollection('users')->insertOne($user);
    
    // Create donor profile
    $donor = [
        'userId' => $result->getInsertedId(),
        'bloodGroup' => $data['bloodGroup'],
        'lastDonationDate' => null,
        'isEligible' => true,
        'contactNumber' => $data['contactNumber'] ?? '',
        'address' => $data['address'] ?? '',
        'city' => $data['city'] ?? '',
        'state' => $data['state'] ?? '',
        'pincode' => $data['pincode'] ?? '',
        'createdAt' => new MongoDB\BSON\UTCDateTime(),
        'updatedAt' => new MongoDB\BSON\UTCDateTime()
    ];
    
    $db->getCollection('donors')->insertOne($donor);
    
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'userId' => (string)$result->getInsertedId()
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Registration failed',
        'error' => $e->getMessage()
    ]);
}
?>
