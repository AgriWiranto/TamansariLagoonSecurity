-- Emergency Database Setup - SAFE VERSION (No Permission Issues)
-- Run this script in phpMyAdmin SQL tab

USE security_lagoon;

-- Clean slate - drop existing tables if any
DROP TABLE IF EXISTS emergency_metrics;
DROP TABLE IF EXISTS emergency_response_log;
DROP TABLE IF EXISTS active_emergencies;
DROP TABLE IF EXISTS emergency_types;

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

-- 2. Insert emergency types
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
    responders TEXT,
    telegram_sent BOOLEAN DEFAULT FALSE,
    whatsapp_sent BOOLEAN DEFAULT FALSE,
    image_path VARCHAR(500),
    detection_metadata TEXT,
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
    metadata TEXT,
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
    metadata TEXT,
    INDEX idx_metrics_emergency (emergency_id),
    INDEX idx_metrics_type (metric_type),
    INDEX idx_metrics_recorded (recorded_at)
);

-- Insert sample data
INSERT INTO active_emergencies (
    emergency_id, type_code, title, description, location, 
    confidence_level, severity, status, responders, detection_metadata,
    telegram_sent, whatsapp_sent
) VALUES 
(
    'EM-20241201-001', 'fire', 'Fire Detection Alert',
    'AI system detected fire with 94.5% confidence level',
    'Security Camera Zone 1', 94.5, 'critical', 'active',
    'Fire Department, Security Team',
    'confidence: 94.5, source: YOLOv11, camera_id: CAM-001',
    TRUE, TRUE
),
(
    'EM-20241201-002', 'violence', 'Violence Detection Alert',
    'AI system detected violent behavior with 87.2% confidence level',
    'Main Entrance Lobby', 87.2, 'critical', 'active',
    'Security Team, Police',
    'confidence: 87.2, source: YOLOv11, camera_id: CAM-002',
    TRUE, FALSE
);

-- Insert response logs
INSERT INTO emergency_response_log (emergency_id, action_type, action_description, metadata) VALUES
('EM-20241201-001', 'created', 'Emergency created by AI detection system with confidence 94.5%', 'ai_confidence: 94.5, detection_type: fire'),
('EM-20241201-001', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: YES', 'telegram_sent: true, whatsapp_sent: true'),
('EM-20241201-002', 'created', 'Emergency created by AI detection system with confidence 87.2%', 'ai_confidence: 87.2, detection_type: violence'),
('EM-20241201-002', 'notification_sent', 'Notifications sent - Telegram: YES, WhatsApp: NO', 'telegram_sent: true, whatsapp_sent: false');

-- Verification (safe queries only)
SELECT '✅ Emergency database setup complete!' as status;
SELECT COUNT(*) as emergency_types_count FROM emergency_types;
SELECT COUNT(*) as active_emergencies_count FROM active_emergencies;
SELECT COUNT(*) as response_logs_count FROM emergency_response_log;
SELECT COUNT(*) as metrics_count FROM emergency_metrics;
