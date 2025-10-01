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

use MongoDB\BSON\UTCDateTime;

try {
  $donorsCol = $db->getCollection('donors');
  $campsCol = $db->getCollection('camps');
  $donationsCol = $db->getCollection('donations');

  // Total donors (active eligible donors)
  $totalDonors = $donorsCol->countDocuments(['isEligible' => true]);

  // Total camps (up to today)
  $now = new UTCDateTime();
  $totalCamps = $campsCol->countDocuments(['date' => ['$lte' => $now]]);

  // Total trusts/organizers (distinct createdBy not null)
  $distinctCreators = $campsCol->distinct('createdBy', ['createdBy' => ['$ne' => null]]);
  $totalTrusts = is_array($distinctCreators) ? count($distinctCreators) : 0;

  // Lives saved estimation = sum(units) * 3
  $pipeline = [
    ['@match' => ['status' => 'completed']],
    ['@group' => ['_id' => null, 'totalUnits' => ['$sum' => '$units']]]
  ];
  // PHP MongoDB driver expects 'aggregate' with proper operator keys
  $pipeline = [
    ['$match' => ['status' => 'completed']],
    ['$group' => ['_id' => null, 'totalUnits' => ['$sum' => '$units']]]
  ];
  $aggCursor = $donationsCol->aggregate($pipeline);
  $agg = current(iterator_to_array($aggCursor));
  $totalUnits = $agg && isset($agg['totalUnits']) ? (float)$agg['totalUnits'] : 0.0;
  $livesSaved = (int) round($totalUnits * 3);

  echo json_encode([
    'success' => true,
    'data' => [
      'totalDonors' => (int)$totalDonors,
      'totalCamps' => (int)$totalCamps,
      'totalTrusts' => (int)$totalTrusts,
      'livesSaved' => (int)$livesSaved
    ]
  ]);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode([
    'success' => false,
    'message' => 'Failed to fetch donation stats',
    'error' => $e->getMessage()
  ]);
}
