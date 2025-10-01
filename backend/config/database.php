<?php
// Ensure Composer autoload exists; if missing, return a helpful JSON error.
$autoloadPath = __DIR__ . '/../vendor/autoload.php';
if (!file_exists($autoloadPath)) {
    // Best-effort headers (in case endpoint didn't set them yet)
    if (!headers_sent()) {
        header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
    }
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Backend is not initialized. Missing Composer autoload.',
        'hint' => 'Run "composer require mongodb/mongodb" in backend/ (or composer install if composer.json exists) and enable the php_mongodb extension.'
    ]);
    exit;
}

require_once $autoloadPath;
// so es file ko node me convert kar dalo
use MongoDB\Client;
use MongoDB\BSON\UTCDateTime;
use MongoDB\BSON\ObjectId;  
class Database {
    private $client;
    private $database;
    
    public function __construct() {
        try {
            // MongoDB connection string
            $connectionString = "mongodb://localhost:27017";
            
            // Create MongoDB client
            $this->client = new Client($connectionString);
            
            // Select database
            $this->database = $this->client->selectDatabase('blood_donation_system');
            
        } catch (Exception $e) {
            die("Database connection failed: " . $e->getMessage());
        }
    }
    
    public function getCollection($collectionName) {
        return $this->database->selectCollection($collectionName);
    }
    
    public function getDatabase() {
        return $this->database;
    }
    
    public function getClient() {
        return $this->client;
    }
}

// Create database instance
$db = new Database();
?> 

chat par aa 