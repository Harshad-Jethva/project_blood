<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/database.php';

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

// Validate input
$requiredFields = ['patientName', 'bloodGroup', 'units', 'hospital', 'contactNumber', 'requiredDate'];
foreach ($requiredFields as $field) {
    if (empty($data[$field])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "$field is required"]);
        exit;
    }
}

try {
    // Check if there's enough blood in inventory
    $inventory = $db->getCollection('blood_inventory')->findOne(['bloodGroup' => $data['bloodGroup']]);
    
    if (!$inventory || $inventory->units < $data['units']) {
        http_response_code(400);
        echo json_encode([
            'success' => false, 
            'message' => 'Insufficient blood units available',
            'availableUnits' => $inventory ? $inventory->units : 0
        ]);
        exit;
    }
    
    // Create blood request
    $request = [
        'patientName' => $data['patientName'],
        'bloodGroup' => $data['bloodGroup'],
        'units' => (int)$data['units'],
        'hospital' => $data['hospital'],
        'contactNumber' => $data['contactNumber'],
        'requiredDate' => new MongoDB\BSON\UTCDateTime(strtotime($data['requiredDate']) * 1000),
        'status' => 'pending',
        'requestedBy' => $data['userId'] ?? null,
        'notes' => $data['notes'] ?? '',
        'createdAt' => new MongoDB\BSON\UTCDateTime(),
        'updatedAt' => new MongoDB\BSON\UTCDateTime()
    ];
    
    $result = $db->getCollection('blood_requests')->insertOne($request);
    
    // Update inventory
    $db->getCollection('blood_inventory')->updateOne(
        ['_id' => $inventory->_id],
        ['$inc' => ['units' => -((int)$data['units'])]]
    );
    
    echo json_encode([
        'success' => true,
        'message' => 'Blood request submitted successfully',
        'requestId' => (string)$result->getInsertedId()
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to process blood request',
        'error' => $e->getMessage()
    ]);
}
?>
