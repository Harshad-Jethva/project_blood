<?php
header('Content-Type: application/json');
session_start();
require_once __DIR__ . '/../config/database.php';

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

// Validate input
if (empty($data['email']) || empty($data['password'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email and password are required']);
    exit;
}

try {
    // Find user by email
    $user = $db->getCollection('users')->findOne(['email' => $data['email']]);
    
    if (!$user || !password_verify($data['password'], $user->password)) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
        exit;
    }
    
    // Get donor profile if exists
    $donor = $db->getCollection('donors')->findOne(['userId' => $user->_id]);
    
    // Create session
    $_SESSION['user'] = [
        'id' => (string)$user->_id,
        'name' => $user->name,
        'email' => $user->email,
        'role' => $user->role,
        'bloodGroup' => $user->bloodGroup ?? null,
        'donorId' => $donor ? (string)$donor->_id : null
    ];
    
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'user' => [
            'id' => (string)$user->_id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'bloodGroup' => $user->bloodGroup ?? null
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Login failed',
        'error' => $e->getMessage()
    ]);
}
?>
