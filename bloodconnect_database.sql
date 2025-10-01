-- =====================================================
-- BloodConnect Database Schema
-- AI-Powered Blood Donation Management System
-- =====================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS bloodconnect_db;
USE bloodconnect_db;

-- =====================================================
-- USERS AND AUTHENTICATION TABLES
-- =====================================================

-- Users table for all types of users (donors, admins, trusts)
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role ENUM('donor', 'admin', 'trust') DEFAULT 'donor',
    phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_blood_group (blood_group)
);

-- User sessions for JWT token management
CREATE TABLE user_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at)
);

-- =====================================================
-- TRUSTS AND ORGANIZATIONS
-- =====================================================

-- Trusts/Organizations table
CREATE TABLE trusts (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) DEFAULT 'India',
    pincode VARCHAR(10),
    registration_number VARCHAR(100),
    trust_type ENUM('NGO', 'Hospital', 'Blood Bank', 'Charity', 'Other'),
    description TEXT,
    website VARCHAR(255),
    logo_url VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_city (city),
    INDEX idx_trust_type (trust_type),
    INDEX idx_is_verified (is_verified)
);

-- Trust administrators
CREATE TABLE trust_admins (
    id VARCHAR(36) PRIMARY KEY,
    trust_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    position VARCHAR(100),
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trust_id) REFERENCES trusts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_trust_user (trust_id, user_id),
    INDEX idx_trust_id (trust_id)
);

-- =====================================================
-- BLOOD DONATION CAMPS
-- =====================================================

-- Blood donation camps
CREATE TABLE camps (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    trust_id VARCHAR(36) NOT NULL,
    description TEXT,
    location VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    target_donors INT DEFAULT 100,
    registered_donors INT DEFAULT 0,
    actual_donors INT DEFAULT 0,
    status ENUM('upcoming', 'ongoing', 'completed', 'cancelled') DEFAULT 'upcoming',
    camp_type ENUM('regular', 'emergency', 'mega', 'mobile') DEFAULT 'regular',
    requirements TEXT,
    facilities JSON,
    contact_person VARCHAR(255),
    contact_phone VARCHAR(20),
    contact_email VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trust_id) REFERENCES trusts(id) ON DELETE CASCADE,
    INDEX idx_trust_id (trust_id),
    INDEX idx_city (city),
    INDEX idx_start_date (start_date),
    INDEX idx_status (status),
    INDEX idx_camp_type (camp_type)
);

-- Camp registrations
CREATE TABLE camp_registrations (
    id VARCHAR(36) PRIMARY KEY,
    camp_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('registered', 'confirmed', 'attended', 'cancelled', 'no_show') DEFAULT 'registered',
    attendance_date TIMESTAMP NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (camp_id) REFERENCES camps(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_camp_user (camp_id, user_id),
    INDEX idx_camp_id (camp_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);

-- =====================================================
-- DONATIONS AND BLOOD INVENTORY
-- =====================================================

-- Blood donations
CREATE TABLE donations (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    camp_id VARCHAR(36) NOT NULL,
    trust_id VARCHAR(36) NOT NULL,
    donation_date TIMESTAMP NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    units DECIMAL(3,1) DEFAULT 1.0,
    hemoglobin_level DECIMAL(4,1),
    blood_pressure VARCHAR(20),
    pulse_rate INT,
    weight DECIMAL(5,2),
    height DECIMAL(5,2),
    bmi DECIMAL(4,2),
    medical_conditions TEXT,
    medications TEXT,
    last_donation_date DATE,
    donation_frequency ENUM('first_time', 'regular', 'occasional'),
    status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
    rejection_reason TEXT,
    certificate_generated BOOLEAN DEFAULT FALSE,
    certificate_url VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (camp_id) REFERENCES camps(id) ON DELETE CASCADE,
    FOREIGN KEY (trust_id) REFERENCES trusts(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_camp_id (camp_id),
    INDEX idx_trust_id (trust_id),
    INDEX idx_donation_date (donation_date),
    INDEX idx_blood_group (blood_group),
    INDEX idx_status (status)
);

-- Blood inventory
CREATE TABLE blood_inventory (
    id VARCHAR(36) PRIMARY KEY,
    trust_id VARCHAR(36) NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    units_available DECIMAL(8,2) DEFAULT 0,
    units_reserved DECIMAL(8,2) DEFAULT 0,
    units_expired DECIMAL(8,2) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trust_id) REFERENCES trusts(id) ON DELETE CASCADE,
    UNIQUE KEY unique_trust_blood (trust_id, blood_group),
    INDEX idx_trust_id (trust_id),
    INDEX idx_blood_group (blood_group)
);

-- =====================================================
-- AI AND ANALYTICS
-- =====================================================

-- AI insights and predictions
CREATE TABLE ai_insights (
    id VARCHAR(36) PRIMARY KEY,
    trust_id VARCHAR(36) NULL,
    camp_id VARCHAR(36) NULL,
    insight_type ENUM('demand_prediction', 'donor_behavior', 'camp_success', 'inventory_optimization', 'fraud_detection'),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    data JSON,
    confidence_score DECIMAL(3,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trust_id) REFERENCES trusts(id) ON DELETE CASCADE,
    FOREIGN KEY (camp_id) REFERENCES camps(id) ON DELETE CASCADE,
    INDEX idx_trust_id (trust_id),
    INDEX idx_camp_id (camp_id),
    INDEX idx_insight_type (insight_type)
);

-- Chatbot conversations
CREATE TABLE chatbot_conversations (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NULL,
    session_id VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    intent VARCHAR(100),
    confidence DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_session_id (session_id),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- FEEDBACK AND RATINGS
-- =====================================================

-- Camp feedback
CREATE TABLE camp_feedback (
    id VARCHAR(36) PRIMARY KEY,
    camp_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT,
    categories JSON,
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (camp_id) REFERENCES camps(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_camp_user_feedback (camp_id, user_id),
    INDEX idx_camp_id (camp_id),
    INDEX idx_rating (rating)
);

-- =====================================================
-- NOTIFICATIONS AND COMMUNICATIONS
-- =====================================================

-- Notifications
CREATE TABLE notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('camp_reminder', 'donation_certificate', 'camp_update', 'system_alert', 'achievement'),
    is_read BOOLEAN DEFAULT FALSE,
    data JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- REPORTS AND ANALYTICS
-- =====================================================

-- Generated reports
CREATE TABLE reports (
    id VARCHAR(36) PRIMARY KEY,
    trust_id VARCHAR(36) NULL,
    camp_id VARCHAR(36) NULL,
    report_type ENUM('donation_summary', 'camp_analytics', 'inventory_report', 'donor_analysis', 'ai_insights'),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    file_url VARCHAR(255),
    data JSON,
    generated_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trust_id) REFERENCES trusts(id) ON DELETE CASCADE,
    FOREIGN KEY (camp_id) REFERENCES camps(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_trust_id (trust_id),
    INDEX idx_camp_id (camp_id),
    INDEX idx_report_type (report_type)
);

-- =====================================================
-- SYSTEM CONFIGURATION
-- =====================================================

-- System settings
CREATE TABLE system_settings (
    id VARCHAR(36) PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key)
);

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert sample trusts
INSERT INTO trusts (id, name, email, phone, address, city, state, registration_number, trust_type, description, is_verified) VALUES
(UUID(), 'BloodConnect Trust', 'trust@bloodconnect.com', '+91-9876543210', '123 Blood Bank Street', 'Mumbai', 'Maharashtra', 'TRUST-2024-001', 'Blood Bank', 'Leading blood donation organization in Mumbai', TRUE),
(UUID(), 'RedHope Foundation', 'info@redhope.org', '+91-9876543211', '456 Life Saving Avenue', 'Delhi', 'Delhi', 'TRUST-2024-002', 'NGO', 'Dedicated to saving lives through blood donation', TRUE),
(UUID(), 'JeevanDaan Trust', 'contact@jeevandaan.org', '+91-9876543212', '789 Donation Road', 'Bangalore', 'Karnataka', 'TRUST-2024-003', 'Hospital', 'Hospital-based blood donation center', TRUE);

-- Insert sample users
INSERT INTO users (id, email, password_hash, name, role, phone, blood_group, is_verified) VALUES
(UUID(), 'admin@bloodconnect.com', '$2b$10$hashed_password_here', 'System Admin', 'admin', '+91-9876543200', NULL, TRUE),
(UUID(), 'trust@bloodconnect.com', '$2b$10$hashed_password_here', 'BloodConnect Trust Admin', 'trust', '+91-9876543201', NULL, TRUE),
(UUID(), 'donor1@example.com', '$2b$10$hashed_password_here', 'Ravi Patel', 'donor', '+91-9876543202', 'B+', TRUE),
(UUID(), 'donor2@example.com', '$2b$10$hashed_password_here', 'Priya Sharma', 'donor', '+91-9876543203', 'O+', TRUE),
(UUID(), 'donor3@example.com', '$2b$10$hashed_password_here', 'Amit Kumar', 'donor', '+91-9876543204', 'A+', TRUE);

-- Insert sample camps (using variables to store trust IDs)
SET @trust1_id = (SELECT id FROM trusts WHERE email = 'trust@bloodconnect.com');
SET @trust2_id = (SELECT id FROM trusts WHERE email = 'info@redhope.org');
SET @trust3_id = (SELECT id FROM trusts WHERE email = 'contact@jeevandaan.org');

INSERT INTO camps (id, name, trust_id, description, location, city, state, start_date, end_date, start_time, end_time, target_donors, status, camp_type, contact_person, contact_phone, contact_email, is_verified) VALUES
(UUID(), 'Mega Blood Donation Camp - Mumbai Central', @trust1_id, 'Large scale blood donation camp for emergency blood requirements', 'Mumbai Central Station', 'Mumbai', 'Maharashtra', '2024-02-15', '2024-02-15', '09:00:00', '18:00:00', 200, 'upcoming', 'mega', 'Dr. Rajesh Kumar', '+91-9876543210', 'camp@bloodconnect.com', TRUE),
(UUID(), 'Emergency Blood Drive - Delhi', @trust2_id, 'Emergency blood collection drive for hospital requirements', 'Delhi General Hospital', 'Delhi', 'Delhi', '2024-02-10', '2024-02-10', '08:00:00', '16:00:00', 100, 'completed', 'emergency', 'Dr. Priya Singh', '+91-9876543211', 'emergency@redhope.org', TRUE),
(UUID(), 'Regular Donation Camp - Bangalore', @trust3_id, 'Regular monthly blood donation camp', 'Bangalore Medical Center', 'Bangalore', 'Karnataka', '2024-02-20', '2024-02-20', '10:00:00', '17:00:00', 150, 'upcoming', 'regular', 'Dr. Amit Patel', '+91-9876543212', 'regular@jeevandaan.org', TRUE);

-- Insert sample blood inventory
INSERT INTO blood_inventory (id, trust_id, blood_group, units_available, units_reserved) VALUES
(UUID(), @trust1_id, 'A+', 50.5, 10.0),
(UUID(), @trust1_id, 'A-', 25.0, 5.0),
(UUID(), @trust1_id, 'B+', 40.0, 8.0),
(UUID(), @trust1_id, 'B-', 15.0, 3.0),
(UUID(), @trust1_id, 'AB+', 30.0, 6.0),
(UUID(), @trust1_id, 'AB-', 10.0, 2.0),
(UUID(), @trust1_id, 'O+', 80.0, 15.0),
(UUID(), @trust1_id, 'O-', 20.0, 4.0);

-- Insert sample donations (using variables to store user and camp IDs)
SET @user1_id = (SELECT id FROM users WHERE email = 'donor1@example.com');
SET @user2_id = (SELECT id FROM users WHERE email = 'donor2@example.com');
SET @user3_id = (SELECT id FROM users WHERE email = 'donor3@example.com');
SET @camp2_id = (SELECT id FROM camps WHERE name = 'Emergency Blood Drive - Delhi');

INSERT INTO donations (id, user_id, camp_id, trust_id, donation_date, blood_group, units, hemoglobin_level, blood_pressure, pulse_rate, weight, height, bmi, status, certificate_generated) VALUES
(UUID(), @user1_id, @camp2_id, @trust2_id, '2024-02-10 10:30:00', 'B+', 1.0, 13.5, '120/80', 72, 70.0, 170.0, 24.2, 'completed', TRUE),
(UUID(), @user2_id, @camp2_id, @trust2_id, '2024-02-10 11:15:00', 'O+', 1.0, 14.2, '118/75', 68, 65.0, 165.0, 23.9, 'completed', TRUE),
(UUID(), @user3_id, @camp2_id, @trust2_id, '2024-02-10 14:20:00', 'A+', 1.0, 13.8, '125/82', 75, 75.0, 175.0, 24.5, 'completed', TRUE);

-- Insert sample camp registrations
SET @camp1_id = (SELECT id FROM camps WHERE name = 'Mega Blood Donation Camp - Mumbai Central');
SET @camp3_id = (SELECT id FROM camps WHERE name = 'Regular Donation Camp - Bangalore');

INSERT INTO camp_registrations (id, camp_id, user_id, status, attendance_date) VALUES
(UUID(), @camp1_id, @user1_id, 'registered', NULL),
(UUID(), @camp1_id, @user2_id, 'registered', NULL),
(UUID(), @camp1_id, @user3_id, 'registered', NULL),
(UUID(), @camp2_id, @user1_id, 'attended', '2024-02-10 10:30:00'),
(UUID(), @camp2_id, @user2_id, 'attended', '2024-02-10 11:15:00'),
(UUID(), @camp2_id, @user3_id, 'attended', '2024-02-10 14:20:00');

-- Insert sample AI insights
INSERT INTO ai_insights (id, trust_id, insight_type, title, description, data, confidence_score) VALUES
(UUID(), @trust1_id, 'demand_prediction', 'High Blood Demand Prediction', 'Predicted high demand for O+ blood group in next 30 days', '{"blood_group": "O+", "demand_increase": 25, "timeframe": "30 days"}', 0.85),
(UUID(), @trust1_id, 'donor_behavior', 'Donor Retention Analysis', 'Analysis of donor retention patterns and recommendations', '{"retention_rate": 0.75, "recommendations": ["Follow-up calls", "Certificate generation"]}', 0.92),
(UUID(), @trust1_id, 'camp_success', 'Camp Success Metrics', 'Analysis of camp success factors and optimization opportunities', '{"success_rate": 0.88, "factors": ["Location", "Timing", "Promotion"]}', 0.78);

-- Insert sample system settings
INSERT INTO system_settings (id, setting_key, setting_value, description, is_public) VALUES
(UUID(), 'site_name', 'BloodConnect', 'Application name', TRUE),
(UUID(), 'site_description', 'AI-Powered Blood Donation Management System', 'Application description', TRUE),
(UUID(), 'contact_email', 'support@bloodconnect.com', 'Support email address', TRUE),
(UUID(), 'contact_phone', '+91-9876543200', 'Support phone number', TRUE),
(UUID(), 'max_camp_registrations', '200', 'Maximum registrations per camp', FALSE),
(UUID(), 'certificate_template', 'default', 'Default certificate template', FALSE),
(UUID(), 'ai_enabled', 'true', 'Enable AI features', FALSE);

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for active camps with registration counts
CREATE VIEW active_camps_view AS
SELECT 
    c.*,
    t.name as trust_name,
    COUNT(cr.id) as registered_count,
    COUNT(CASE WHEN cr.status = 'attended' THEN 1 END) as attended_count
FROM camps c
LEFT JOIN trusts t ON c.trust_id = t.id
LEFT JOIN camp_registrations cr ON c.id = cr.camp_id
WHERE c.is_active = TRUE
GROUP BY c.id;

-- View for donation statistics
CREATE VIEW donation_stats_view AS
SELECT 
    d.blood_group,
    COUNT(d.id) as total_donations,
    SUM(d.units) as total_units,
    AVG(d.hemoglobin_level) as avg_hemoglobin,
    COUNT(DISTINCT d.user_id) as unique_donors
FROM donations d
WHERE d.status = 'completed'
GROUP BY d.blood_group;

-- View for trust performance
CREATE VIEW trust_performance_view AS
SELECT 
    t.id,
    t.name,
    COUNT(c.id) as total_camps,
    COUNT(CASE WHEN c.status = 'completed' THEN 1 END) as completed_camps,
    COUNT(d.id) as total_donations,
    SUM(d.units) as total_blood_units
FROM trusts t
LEFT JOIN camps c ON t.id = c.trust_id
LEFT JOIN donations d ON t.id = d.trust_id
GROUP BY t.id;

-- =====================================================
-- STORED PROCEDURES
-- =====================================================

-- Procedure to register for a camp
DELIMITER //
CREATE PROCEDURE RegisterForCamp(
    IN p_user_id VARCHAR(36),
    IN p_camp_id VARCHAR(36)
)
BEGIN
    DECLARE camp_exists INT;
    DECLARE already_registered INT;
    DECLARE camp_full INT;
    
    -- Check if camp exists and is active
    SELECT COUNT(*) INTO camp_exists FROM camps WHERE id = p_camp_id AND is_active = TRUE;
    
    -- Check if user is already registered
    SELECT COUNT(*) INTO already_registered FROM camp_registrations WHERE user_id = p_user_id AND camp_id = p_camp_id;
    
    -- Check if camp is full
    SELECT COUNT(*) INTO camp_full FROM camp_registrations WHERE camp_id = p_camp_id;
    
    IF camp_exists = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Camp not found or inactive';
    ELSEIF already_registered > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Already registered for this camp';
    ELSEIF camp_full >= (SELECT target_donors FROM camps WHERE id = p_camp_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Camp is full';
    ELSE
        INSERT INTO camp_registrations (id, camp_id, user_id) 
        VALUES (UUID(), p_camp_id, p_user_id);
        
        UPDATE camps SET registered_donors = registered_donors + 1 WHERE id = p_camp_id;
    END IF;
END //
DELIMITER ;

-- Procedure to record a donation
DELIMITER //
CREATE PROCEDURE RecordDonation(
    IN p_user_id VARCHAR(36),
    IN p_camp_id VARCHAR(36),
    IN p_blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    IN p_units DECIMAL(3,1),
    IN p_hemoglobin DECIMAL(4,1),
    IN p_blood_pressure VARCHAR(20),
    IN p_pulse_rate INT,
    IN p_weight DECIMAL(5,2),
    IN p_height DECIMAL(5,2)
)
BEGIN
    DECLARE p_trust_id VARCHAR(36);
    DECLARE p_bmi DECIMAL(4,2);
    
    -- Get trust ID from camp
    SELECT trust_id INTO p_trust_id FROM camps WHERE id = p_camp_id;
    
    -- Calculate BMI
    SET p_bmi = p_weight / ((p_height / 100) * (p_height / 100));
    
    -- Insert donation record
    INSERT INTO donations (
        id, user_id, camp_id, trust_id, donation_date, 
        blood_group, units, hemoglobin_level, blood_pressure, 
        pulse_rate, weight, height, bmi, status
    ) VALUES (
        UUID(), p_user_id, p_camp_id, p_trust_id, NOW(),
        p_blood_group, p_units, p_hemoglobin, p_blood_pressure,
        p_pulse_rate, p_weight, p_height, p_bmi, 'completed'
    );
    
    -- Update camp actual donors count
    UPDATE camps SET actual_donors = actual_donors + 1 WHERE id = p_camp_id;
    
    -- Update blood inventory
    INSERT INTO blood_inventory (id, trust_id, blood_group, units_available)
    VALUES (UUID(), p_trust_id, p_blood_group, p_units)
    ON DUPLICATE KEY UPDATE units_available = units_available + p_units;
    
    -- Update registration status
    UPDATE camp_registrations 
    SET status = 'attended', attendance_date = NOW()
    WHERE user_id = p_user_id AND camp_id = p_camp_id;
END //
DELIMITER ;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update camp status based on dates
DELIMITER //
CREATE TRIGGER update_camp_status
BEFORE UPDATE ON camps
FOR EACH ROW
BEGIN
    IF NEW.start_date <= CURDATE() AND NEW.end_date >= CURDATE() THEN
        SET NEW.status = 'ongoing';
    ELSEIF NEW.end_date < CURDATE() THEN
        SET NEW.status = 'completed';
    END IF;
END //
DELIMITER ;

-- Trigger to create notification on camp registration
DELIMITER //
CREATE TRIGGER camp_registration_notification
AFTER INSERT ON camp_registrations
FOR EACH ROW
BEGIN
    INSERT INTO notifications (id, user_id, title, message, type, data)
    VALUES (
        UUID(),
        NEW.user_id,
        'Camp Registration Confirmed',
        CONCAT('You have successfully registered for camp. Please arrive on time.'),
        'camp_reminder',
        JSON_OBJECT('camp_id', NEW.camp_id)
    );
END //
DELIMITER ;

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Additional indexes for better performance
CREATE INDEX idx_camps_dates ON camps(start_date, end_date);
CREATE INDEX idx_donations_date_blood ON donations(donation_date, blood_group);
CREATE INDEX idx_users_blood_active ON users(blood_group, is_active);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

-- =====================================================
-- COMMENTS AND DOCUMENTATION
-- =====================================================

/*
BloodConnect Database Schema Documentation

This database schema supports a comprehensive blood donation management system with the following features:

1. User Management:
   - Multi-role users (donors, admins, trusts)
   - Secure authentication with JWT tokens
   - User profiles with blood group information

2. Trust Management:
   - Trust/organization registration and verification
   - Trust administrators with role-based permissions
   - Trust-specific blood inventory management

3. Camp Management:
   - Blood donation camp creation and management
   - Camp registration system
   - Real-time status tracking

4. Donation Tracking:
   - Complete donation records with medical data
   - Blood inventory management
   - Certificate generation tracking

5. AI and Analytics:
   - AI insights storage
   - Chatbot conversation logs
   - Predictive analytics data

6. Feedback and Communication:
   - Camp feedback and ratings
   - Notification system
   - Report generation

Key Features:
- Comprehensive data integrity with foreign key constraints
- Performance optimized with strategic indexes
- Stored procedures for common operations
- Triggers for automated actions
- Views for complex queries
- Sample data for testing

Usage:
1. Run this SQL file to create the complete database
2. The sample data provides a working foundation
3. Use the stored procedures for common operations
4. Leverage the views for reporting and analytics
*/ 