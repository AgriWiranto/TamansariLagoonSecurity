-- Emergency Database Setup - Fixed SQL Syntax
-- Run this in phpMyAdmin SQL tab (FIXED VERSION)

USE security_lagoon;

-- Drop existing tables if any (in correct order due to foreign keys)
DROP TABLE IF EXISTS emergency_metrics;
DROP TABLE IF EXISTS emergency_response_log;
DROP TABLE IF EXISTS active_emergencies;
DROP TABLE IF EXISTS emergency_types;

-- Drop existing procedures and views if any
DROP PROCEDURE IF EXISTS CreateEmergencyFromAI;
DROP PROCEDURE IF EXISTS UpdateEmergencyStatus;
DROP PROCEDURE IF EXISTS MarkNotificationSent;
DROP VIEW IF EXISTS v_active_emergencies;
DROP VIEW IF EXISTS v_emergency_stats;

-- 1. Create emergency_types table
CREATE TABLE emergency_types (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type_code VARCHAR(20) UNIQUE NOT NULL,
    type_name VARCHAR(100) NOT NULL,
    description TEXT,
    color_code VARCHAR(7) DEFAULT '#ef4444',
    icon_name VARCHAR(50) DEFAULT 'Warning',
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    default_protocol TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Insert emergency types data
INSERT INTO emergency_types (type_code, type_name, description, color_code, icon_name, severity, default_protocol) VALUES
('fire', 'Fire Emergency', 'Fire or flames detected by AI system', '#ef4444', 'LocalFireDepartment', 'critical', 'Activate fire alarm, evacuate area, contact fire department'),
('smoke', 'Smoke Detection', 'Smoke detected by AI surveillance system', '#6b7280', 'Smoke', 'high', 'Investigate source, prepare evacuation, monitor air quality'),
('violence', 'Violence Detection', 'Violent behavior detected by AI analysis', '#dc2626', 'Security', 'critical', 'Alert security team, contact law enforcement, secure area'),
('medical', 'Medical Emergency', 'Medical assistance required', '#10b981', 'MedicalServices', 'high', 'Contact medical services, provide first aid, clear access routes'),
('security', 'Security Threat', 'General security threat or breach', '#f59e0b', 'Warning', 'medium', 'Alert security team, secure perimeter, investigate threat');

-- 3. Create active_emergencies table
CREATE TABLE active_emergencies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emergency_id VARCHAR(50) UNIQUE NOT NULL,
    type_code VARCHAR(20) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    location VARCHAR(200) DEFAULT 'Security Camera Zone',
    confidence_level DECIMAL(5,2) DEFAULT 0.00,
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    status ENUM('active', 'acknowledged', 'in_progress', 'resolved', 'false_alarm') DEFAULT 'active',
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    acknowledged_at TIMESTAMP NULL,
    resolved_at TIMESTAMP NULL,
    responders JSON,
    telegram_sent BOOLEAN DEFAULT FALSE,
    whatsapp_sent BOOLEAN DEFAULT FALSE,
    image_path VARCHAR(500),
    detection_metadata JSON,
    created_by_user INT DEFAULT NULL,
    updated_by_user INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (type_code) REFERENCES emergency_types(type_code) ON UPDATE CASCADE,
    INDEX idx_emergency_type (type_code),
    INDEX idx_emergency_status (status),
    INDEX idx_emergency_detected (detected_at),
    INDEX idx_emergency_severity (severity)
);

-- 4. Create emergency_response_log table
CREATE TABLE emergency_response_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emergency_id VARCHAR(50) NOT NULL,
    action_type ENUM('created', 'acknowledged', 'status_updated', 'resolved', 'notification_sent', 'responder_assigned') NOT NULL,
    action_description TEXT NOT NULL,
    performed_by INT DEFAULT NULL,
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSON,
    INDEX idx_log_emergency (emergency_id),
    INDEX idx_log_action (action_type),
    INDEX idx_log_performed (performed_at)
);

-- 5. Create emergency_metrics table
CREATE TABLE emergency_metrics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emergency_id VARCHAR(50) NOT NULL,
    metric_type VARCHAR(50) NOT NULL,
    metric_value DECIMAL(10,2) NOT NULL,
    metric_unit VARCHAR(20),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSON,
    INDEX idx_metrics_emergency (emergency_id),
    INDEX idx_metrics_type (metric_type),
    INDEX idx_metrics_recorded (recorded_at)
);

-- Verify tables creation
SELECT 'Tables created successfully!' as status;

-- Insert sample test data
SET @sample_emergency_id_1 = CONCAT('EM-', DATE_FORMAT(NOW(), '%Y%m%d%H%i'), '-001');
SET @sample_emergency_id_2 = CONCAT('EM-', DATE_FORMAT(NOW(), '%Y%m%d%H%i'), '-002');

INSERT INTO active_emergencies (
    emergency_id, type_code, title, description, location, 
    confidence_level, severity, status, responders, detection_metadata,
    telegram_sent, whatsapp_sent
) VALUES 
(
    @sample_emergency_id_1, 'fire', 'Fire Detection Alert',
    'AI system detected fire with 94.5% confidence level',
    'Security Camera Zone 1', 94.5, 'critical', 'active',
    JSON_ARRAY('Fire Department', 'Security Team'),
    JSON_OBJECT('confidence', 94.5, 'source', 'YOLOv11', 'camera_id', 'CAM-001'),
    TRUE, TRUE
),
(
    @sample_emergency_id_2, 'violence', 'Violence Detection Alert',
    'AI system detected violent behavior with 87.2% confidence level',
    'Main Entrance Lobby', 87.2, 'critical', 'active',
    JSON_ARRAY('Security Team', 'Police'),
    JSON_OBJECT('confidence', 87.2, 'source', 'YOLOv11', 'camera_id', 'CAM-002'),
    TRUE, FALSE
);

-- Insert response logs
INSERT INTO emergency_response_log (emergency_id, action_type, action_description, metadata) VALUES
(@sample_emergency_id_1, 'created', 'Emergency created by AI detection system with confidence 94.5%', JSON_OBJECT('ai_confidence', 94.5, 'detection_type', 'fire')),
(@sample_emergency_id_1, 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: YES', JSON_OBJECT('telegram_sent', true, 'whatsapp_sent', true)),
(@sample_emergency_id_2, 'created', 'Emergency created by AI detection system with confidence 87.2%', JSON_OBJECT('ai_confidence', 87.2, 'detection_type', 'violence')),
(@sample_emergency_id_2, 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: NO', JSON_OBJECT('telegram_sent', true, 'whatsapp_sent', false));

-- Final verification
SELECT 'Sample data inserted successfully!' as status;
SELECT 
    'emergency_types' AS table_name,
    COUNT(*) AS record_count
FROM emergency_types
UNION ALL
SELECT 
    'active_emergencies' AS table_name,
    COUNT(*) AS record_count
FROM active_emergencies
UNION ALL
SELECT 
    'emergency_response_log' AS table_name,
    COUNT(*) AS record_count
FROM emergency_response_log
UNION ALL
SELECT 
    'emergency_metrics' AS table_name,
    COUNT(*) AS record_count
FROM emergency_metrics;

-- Show sample emergency data
SELECT 'Sample Emergency Data:' as info;
SELECT 
    emergency_id,
    type_code,
    title,
    location,
    confidence_level,
    severity,
    status,
    telegram_sent,
    whatsapp_sent,
    detected_at
FROM active_emergencies 
ORDER BY detected_at DESC;

SELECT '✅ Database setup complete! Tables and sample data ready for testing.' as final_status;
