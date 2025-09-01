-- Emergency Database Setup - Complete Schema
-- Run this in phpMyAdmin SQL tab

USE security_lagoon;

-- Drop existing tables if any (in correct order due to foreign keys)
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

-- 6. Create Views
DELIMITER $$

-- View for active emergencies with type details
CREATE OR REPLACE VIEW v_active_emergencies AS
SELECT 
    ae.id,
    ae.emergency_id,
    ae.type_code,
    et.type_name,
    et.color_code,
    et.icon_name,
    ae.title,
    ae.description,
    ae.location,
    ae.confidence_level,
    ae.severity,
    ae.status,
    ae.detected_at,
    ae.acknowledged_at,
    ae.resolved_at,
    ae.responders,
    ae.telegram_sent,
    ae.whatsapp_sent,
    ae.image_path,
    TIMESTAMPDIFF(MINUTE, ae.detected_at, COALESCE(ae.resolved_at, NOW())) as duration_minutes,
    ae.created_by_user,
    ae.updated_by_user,
    ae.created_at,
    ae.updated_at
FROM active_emergencies ae
JOIN emergency_types et ON ae.type_code = et.type_code
WHERE ae.status IN ('active', 'acknowledged', 'in_progress') 
   OR (ae.status IN ('resolved', 'false_alarm') AND ae.resolved_at > DATE_SUB(NOW(), INTERVAL 2 HOUR))
ORDER BY FIELD(ae.severity, 'critical', 'high', 'medium', 'low'), ae.detected_at DESC$$

-- View for emergency statistics
CREATE OR REPLACE VIEW v_emergency_stats AS
SELECT 
    et.type_code,
    et.type_name,
    COUNT(ae.id) as total_count,
    COUNT(CASE WHEN ae.status = 'active' THEN 1 END) as active_count,
    COUNT(CASE WHEN ae.status = 'resolved' THEN 1 END) as resolved_count,
    COUNT(CASE WHEN ae.status = 'false_alarm' THEN 1 END) as false_alarm_count,
    AVG(CASE WHEN ae.status = 'resolved' THEN 
        TIMESTAMPDIFF(MINUTE, ae.detected_at, ae.resolved_at) 
    END) as avg_resolution_time,
    MAX(ae.detected_at) as last_detection
FROM emergency_types et
LEFT JOIN active_emergencies ae ON et.type_code = ae.type_code
GROUP BY et.type_code, et.type_name$$

-- 7. Stored Procedures

-- Procedure to create emergency from AI detection
CREATE OR REPLACE PROCEDURE CreateEmergencyFromAI(
    IN p_type_code VARCHAR(20),
    IN p_location VARCHAR(200),
    IN p_confidence DECIMAL(5,2),
    IN p_image_path VARCHAR(500),
    IN p_detection_data JSON
)
BEGIN
    DECLARE v_emergency_id VARCHAR(50);
    DECLARE v_title VARCHAR(200);
    DECLARE v_severity ENUM('low', 'medium', 'high', 'critical');
    DECLARE v_description TEXT;
    
    -- Generate emergency ID with timestamp
    SET v_emergency_id = CONCAT('EM-', DATE_FORMAT(NOW(), '%Y%m%d%H%i'), '-', 
                                LPAD(FLOOR(RAND() * 999) + 1, 3, '0'));
    
    -- Get severity and create title/description based on type
    SELECT severity INTO v_severity FROM emergency_types WHERE type_code = p_type_code;
    
    CASE p_type_code
        WHEN 'fire' THEN 
            SET v_title = 'Fire Detection Alert';
            SET v_description = CONCAT('AI system detected fire with ', p_confidence, '% confidence level');
        WHEN 'smoke' THEN 
            SET v_title = 'Smoke Detection Alert';
            SET v_description = CONCAT('AI system detected smoke with ', p_confidence, '% confidence level');
        WHEN 'violence' THEN 
            SET v_title = 'Violence Detection Alert';
            SET v_description = CONCAT('AI system detected violent behavior with ', p_confidence, '% confidence level');
        ELSE 
            SET v_title = CONCAT(UPPER(p_type_code), ' Detection Alert');
            SET v_description = CONCAT('AI system detected ', p_type_code, ' with ', p_confidence, '% confidence');
    END CASE;
    
    -- Insert emergency record
    INSERT INTO active_emergencies (
        emergency_id, type_code, title, description, location,
        confidence_level, severity, status, detection_metadata, image_path,
        responders
    ) VALUES (
        v_emergency_id, p_type_code, v_title, v_description, p_location, 
        p_confidence, v_severity, 'active', p_detection_data, p_image_path,
        CASE p_type_code
            WHEN 'fire' THEN JSON_ARRAY('Fire Department', 'Security Team')
            WHEN 'violence' THEN JSON_ARRAY('Security Team', 'Police')
            WHEN 'medical' THEN JSON_ARRAY('Medical Team', 'Security Team')
            ELSE JSON_ARRAY('Security Team')
        END
    );
    
    -- Log creation
    INSERT INTO emergency_response_log (emergency_id, action_type, action_description, metadata)
    VALUES (v_emergency_id, 'created', 
            CONCAT('Emergency created by AI detection system with confidence ', p_confidence, '%'),
            JSON_OBJECT('ai_confidence', p_confidence, 'detection_type', p_type_code));
    
    -- Return emergency ID
    SELECT v_emergency_id as emergency_id, 'Emergency created successfully' as message;
END$$

-- Procedure to update emergency status
CREATE OR REPLACE PROCEDURE UpdateEmergencyStatus(
    IN p_emergency_id VARCHAR(50),
    IN p_status ENUM('active', 'acknowledged', 'in_progress', 'resolved', 'false_alarm'),
    IN p_user_id INT,
    IN p_notes TEXT
)
BEGIN
    DECLARE v_old_status VARCHAR(20);
    
    -- Get current status
    SELECT status INTO v_old_status FROM active_emergencies WHERE emergency_id = p_emergency_id;
    
    -- Update emergency status
    UPDATE active_emergencies 
    SET status = p_status,
        acknowledged_at = CASE WHEN p_status = 'acknowledged' AND acknowledged_at IS NULL THEN NOW() ELSE acknowledged_at END,
        resolved_at = CASE WHEN p_status IN ('resolved', 'false_alarm') AND resolved_at IS NULL THEN NOW() ELSE resolved_at END,
        updated_by_user = p_user_id
    WHERE emergency_id = p_emergency_id;
    
    -- Log the status update
    INSERT INTO emergency_response_log (emergency_id, action_type, action_description, performed_by, metadata)
    VALUES (p_emergency_id, 'status_updated', 
            CONCAT('Status changed from ', v_old_status, ' to ', p_status, 
                   CASE WHEN p_notes IS NOT NULL AND p_notes != '' THEN CONCAT('. Notes: ', p_notes) ELSE '' END),
            p_user_id,
            JSON_OBJECT('old_status', v_old_status, 'new_status', p_status, 'notes', p_notes));
    
    SELECT CONCAT('Emergency ', p_emergency_id, ' status updated to ', p_status) as message;
END$$

-- Procedure to mark notification as sent
CREATE OR REPLACE PROCEDURE MarkNotificationSent(
    IN p_emergency_id VARCHAR(50),
    IN p_telegram_sent BOOLEAN,
    IN p_whatsapp_sent BOOLEAN
)
BEGIN
    -- Update notification status
    UPDATE active_emergencies 
    SET telegram_sent = p_telegram_sent,
        whatsapp_sent = p_whatsapp_sent
    WHERE emergency_id = p_emergency_id;
    
    -- Log notification
    INSERT INTO emergency_response_log (emergency_id, action_type, action_description, metadata)
    VALUES (p_emergency_id, 'notification_sent', 
            CONCAT('Notifications sent - Telegram: ', IF(p_telegram_sent, 'YES', 'NO'), 
                   ', WhatsApp: ', IF(p_whatsapp_sent, 'YES', 'NO')),
            JSON_OBJECT('telegram_sent', p_telegram_sent, 'whatsapp_sent', p_whatsapp_sent, 'sent_at', NOW()));
    
    SELECT CONCAT('Notification status updated for emergency ', p_emergency_id) as message;
END$$

DELIMITER ;

-- 8. Create sample test data for demonstration
CALL CreateEmergencyFromAI(
    'fire', 
    'Security Camera Zone 1', 
    94.5, 
    '/images/fire_detection_sample.jpg',
    JSON_OBJECT('confidence', 94.5, 'source', 'YOLOv11', 'camera_id', 'CAM-001', 'timestamp', NOW())
);

CALL CreateEmergencyFromAI(
    'violence', 
    'Main Entrance Lobby', 
    87.2, 
    '/images/violence_detection_sample.jpg',
    JSON_OBJECT('confidence', 87.2, 'source', 'YOLOv11', 'camera_id', 'CAM-002', 'timestamp', NOW())
);

-- Mark first emergency as having notifications sent
UPDATE active_emergencies 
SET telegram_sent = TRUE, whatsapp_sent = TRUE 
WHERE type_code = 'fire' 
ORDER BY detected_at DESC 
LIMIT 1;

-- 9. Verification queries
SELECT 'Database Setup Complete!' as status;
SELECT 'Tables Created:' as info, GROUP_CONCAT(table_name) as tables
FROM information_schema.tables 
WHERE table_schema = 'security_lagoon' 
AND table_name IN ('emergency_types', 'active_emergencies', 'emergency_response_log', 'emergency_metrics');

SELECT 'Emergency Types:' as info;
SELECT type_code, type_name, severity FROM emergency_types ORDER BY type_code;

SELECT 'Sample Active Emergencies:' as info;
SELECT emergency_id, type_code, title, location, confidence_level, status, telegram_sent, whatsapp_sent, detected_at 
FROM active_emergencies 
ORDER BY detected_at DESC;

SELECT 'Views and Procedures Created Successfully!' as final_status;
