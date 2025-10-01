<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
require_once __DIR__ . '/../config/database.php';

try {
    $inventory = [];
    $cursor = $db->getCollection('blood_inventory')->find([], [
        'sort' => ['bloodGroup' => 1]
    ]);
    
    foreach ($cursor as $item) {
        $inventory[] = [
            'bloodGroup' => $item->bloodGroup,
            'units' => $item->units,
            'lastUpdated' => $item->lastUpdated->toDateTime()->format('Y-m-d H:i:s')
        ];
    }
    
    echo json_encode([
        'success' => true,
        'data' => $inventory
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to fetch blood inventory',
        'error' => $e->getMessage()
    ]);
}
?>
