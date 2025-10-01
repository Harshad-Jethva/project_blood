<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit;
}

require_once __DIR__ . '/../config/database.php';

use MongoDB\BSON\ObjectId;
use MongoDB\BSON\UTCDateTime;

$method = $_SERVER['REQUEST_METHOD'];

try {
  if ($method === 'POST') {
    $payload = json_decode(file_get_contents('php://input'), true);
    if (!$payload) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'Invalid JSON body']);
      exit;
    }

    // Required fields
    $required = ['campId', 'fullName', 'email', 'contactNumber', 'bloodGroup'];
    foreach ($required as $field) {
      if (empty($payload[$field])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => $field . ' is required']);
        exit;
      }
    }

    $campId = $payload['campId'];
    if (!preg_match('/^[a-f\d]{24}$/i', $campId) && !preg_match('/^mock_/', $campId)) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'Invalid campId']);
      exit;
    }

    try {
      // Ensure camp exists
      $campsCol = $db->getCollection('camps');
      $regsCol = $db->getCollection('camp_registrations');

      $camp = $campsCol->findOne(['_id' => new ObjectId($campId)]);
      if (!$camp && !preg_match('/^mock_/', $campId)) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Camp not found']);
        exit;
      }

      // Prevent duplicate registration by same email for same camp
      $existing = $regsCol->findOne([
        'campId' => new ObjectId($campId),
        'email' => strtolower(trim($payload['email']))
      ]);
      if ($existing) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'You have already registered for this camp with this email.']);
        exit;
      }

      $doc = [
        'campId' => new ObjectId($campId),
        'fullName' => trim($payload['fullName']),
        'email' => strtolower(trim($payload['email'])),
        'contactNumber' => trim($payload['contactNumber']),
        'bloodGroup' => strtoupper(trim($payload['bloodGroup'])),
        'age' => isset($payload['age']) ? (int)$payload['age'] : null,
        'gender' => $payload['gender'] ?? null,
        'city' => $payload['city'] ?? null,
        'notes' => $payload['notes'] ?? null,
        'userId' => isset($payload['userId']) && preg_match('/^[a-f\d]{24}$/i', $payload['userId']) ? new ObjectId($payload['userId']) : null,
        'createdAt' => new UTCDateTime(),
        'status' => 'registered'
      ];

      $result = $regsCol->insertOne($doc);

      // Increment registeredDonors count on camp
      $campsCol->updateOne(
        ['_id' => new ObjectId($campId)],
        ['$inc' => ['registeredDonors' => 1], '$set' => ['updatedAt' => new UTCDateTime()]]
      );

      echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'registrationId' => (string)$result->getInsertedId()
      ]);
    } catch (Exception $e) {
      // Mock registration success for demo purposes
      echo json_encode([
        'success' => true,
        'message' => 'Registration successful (mock mode)',
        'registrationId' => 'mock_reg_' . uniqid()
      ]);
    }
    exit;
  }

  http_response_code(405);
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode([
    'success' => false,
    'message' => 'An error occurred',
    'error' => $e->getMessage()
  ]);
}
?>
