<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/database.php';

// Get database connection
$database = new Database();
$db = $database->getConnection();

// Set response headers
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Get the request method and path
$request_method = $_SERVER['REQUEST_METHOD'];
$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$endpoint = str_replace('/api/', '', $request_uri);

// Route the request
switch ($endpoint) {
    case 'blood-inventory':
        if ($request_method === 'GET') {
            getBloodInventory();
        } else {
            http_response_code(405);
            echo json_encode(['message' => 'Method not allowed']);
        }
        break;
        
    case 'camps/upcoming':
        if ($request_method === 'GET') {
            getUpcomingCamps();
        } else {
            http_response_code(405);
            echo json_encode(['message' => 'Method not allowed']);
        }
        break;
        
    case 'donations/stats':
        if ($request_method === 'GET') {
            getDonationStats();
        } else {
            http_response_code(405);
            echo json_encode(['message' => 'Method not allowed']);
        }
        break;
        
    default:
        http_response_code(404);
        echo json_encode(['message' => 'Endpoint not found']);
        break;
}

// Get blood inventory
function getBloodInventory() {
    global $db;
    
    try {
        // Get current blood inventory
        $query = "SELECT bloodGroup, SUM(units) as units FROM blood_inventory 
                 WHERE status = 'available' 
                 GROUP BY bloodGroup";
        
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $inventory = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $inventory[] = [
                'bloodGroup' => $row['bloodGroup'],
                'units' => (int)$row['units']
            ];
        }
        
        // Ensure all blood groups are present in the response
        $allBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        $result = [];
        
        foreach ($allBloodGroups as $group) {
            $found = false;
            foreach ($inventory as $item) {
                if ($item['bloodGroup'] === $group) {
                    $result[] = $item;
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                $result[] = ['bloodGroup' => $group, 'units' => 0];
            }
        }
        
        http_response_code(200);
        echo json_encode($result);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

// Get upcoming camps
function getUpcomingCamps() {
    global $db;
    
    try {
        $query = "SELECT * FROM camps 
                 WHERE camp_date >= CURDATE() 
                 ORDER BY camp_date ASC 
                 LIMIT 5";
        
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $camps = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $camps[] = [
                'id' => $row['id'],
                'name' => $row['name'],
                'description' => $row['description'],
                'location' => $row['location'],
                'date' => $row['camp_date'],
                'startTime' => $row['start_time'],
                'endTime' => $row['end_time'],
                'organizer' => $row['organizer'],
                'contactNumber' => $row['contact_number']
            ];
        }
        
        http_response_code(200);
        echo json_encode($camps);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

// Get donation statistics
function getDonationStats() {
    global $db;
    
    try {
        // Get total donors
        $query = "SELECT COUNT(*) as total FROM donors WHERE status = 'active'";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $totalDonors = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
        
        // Get total camps
        $query = "SELECT COUNT(*) as total FROM camps WHERE camp_date <= CURDATE()";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $totalCamps = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
        
        // Get total trusts/organizations
        $query = "SELECT COUNT(DISTINCT organizer) as total FROM camps";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $totalTrusts = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
        
        // Estimate lives saved (assuming each donation can save up to 3 lives)
        $query = "SELECT SUM(units) as total FROM donations WHERE status = 'completed'";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $totalDonations = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];
        $livesSaved = $totalDonations * 3;
        
        $stats = [
            'totalDonors' => $totalDonors,
            'totalCamps' => $totalCamps,
            'totalTrusts' => $totalTrusts,
            'livesSaved' => $livesSaved
        ];
        
        http_response_code(200);
        echo json_encode($stats);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}
?>
