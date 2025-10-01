<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

// Helper function to get user profile
getUserProfile($userId) {
    global $db;
    
    $user = $db->getCollection('users')->findOne(['_id' => new MongoDB\BSON\ObjectId($userId)]);
    if (!$user) {
        return null;
    }
    
    $donor = $db->getCollection('donors')->findOne(['userId' => new MongoDB\BSON\ObjectId($userId)]);
    $donations = $db->getCollection('donations')
        ->find(
            ['donorId' => new MongoDB\BSON\ObjectId($donor->_id)],
            ['sort' => ['donationDate' => -1]]
        )
        ->toArray();
    
    return [
        'user' => [
            'id' => (string)$user->_id,
            'name' => $user->name,
            'email' => $user->email,
            'bloodGroup' => $user->bloodGroup,
            'createdAt' => $user->createdAt->toDateTime()->format('Y-m-d H:i:s')
        ],
        'donor' => $donor ? [
            'id' => (string)$donor->_id,
            'contactNumber' => $donor->contactNumber,
            'address' => $donor->address,
            'city' => $donor->city,
            'state' => $donor->state,
            'pincode' => $donor->pincode,
            'lastDonationDate' => $donor->lastDonationDate ? $donor->lastDonationDate->toDateTime()->format('Y-m-d') : null,
            'isEligible' => $donor->isEligible,
            'totalDonations' => count($donations)
        ] : null,
        'donations' => array_map(function($d) {
            return [
                'id' => (string)$d->_id,
                'donationDate' => $d->donationDate->toDateTime()->format('Y-m-d'),
                'units' => $d->units,
                'location' => $d->location,
                'campaign' => $d->campaign ?? null
            ];
        }, $donations)
    ];
}

try {
    $data = json_decode(file_get_contents('php://input'), true);
    $userId = $_GET['userId'] ?? $data['userId'] ?? null;
    
    if (!$userId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'User ID is required']);
        exit;
    }
    
    switch ($method) {
        case 'GET':
            // Get user profile
            $profile = getUserProfile($userId);
            
            if (!$profile) {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'User not found']);
                exit;
            }
            
            echo json_encode([
                'success' => true,
                'data' => $profile
            ]);
            break;
            
        case 'PUT':
            // Update user profile
            $requiredFields = ['name', 'contactNumber', 'address', 'city', 'state', 'pincode'];
            foreach ($requiredFields as $field) {
                if (!isset($data[$field])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => "$field is required"]);
                    exit;
                }
            }
            
            // Update user
            $db->getCollection('users')->updateOne(
                ['_id' => new MongoDB\BSON\ObjectId($userId)],
                ['$set' => [
                    'name' => $data['name'],
                    'updatedAt' => new MongoDB\BSON\UTCDateTime()
                ]]
            );
            
            // Update or create donor profile
            $donorData = [
                'contactNumber' => $data['contactNumber'],
                'address' => $data['address'],
                'city' => $data['city'],
                'state' => $data['state'],
                'pincode' => $data['pincode'],
                'updatedAt' => new MongoDB\BSON\UTCDateTime()
            ];
            
            $db->getCollection('donors')->updateOne(
                ['userId' => new MongoDB\BSON\ObjectId($userId)],
                ['$set' => $donorData],
                ['upsert' => true]
            );
            
            echo json_encode([
                'success' => true,
                'message' => 'Profile updated successfully'
            ]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            break;
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred',
        'error' => $e->getMessage()
    ]);
}
?>
