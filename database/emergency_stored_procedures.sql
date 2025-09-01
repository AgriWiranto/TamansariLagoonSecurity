-- Emergency Stored Procedures
-- Run this script in phpMyAdmin after tables and views are created
-- File: emergency_stored_procedures.sql

USE security_lagoon;

-- Drop existing procedures if any
DROP PROCEDURE IF EXISTS CreateEmergencyFromAI;
DROP PROCEDURE IF EXISTS UpdateEmergencyStatus;
DROP PROCEDURE IF EXISTS MarkNotificationSent;

-- Change delimiter for procedure creation
DELIMITER //

-- Procedure 1: Create emergency from AI detection
CREATE PROCEDURE CreateEmergencyFromAI(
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
    DECLARE v_responders JSON;
    
    -- Generate emergency ID with timestamp
    SET v_emergency_id = CONCAT('EM-', DATE_FORMAT(NOW(), '%Y%m%d%H%i'), '-', 
                                LPAD(FLOOR(RAND() * 999) + 1, 3, '0'));
    
    -- Get severity from emergency_types table
    SELECT severity INTO v_severity FROM emergency_types WHERE type_code = p_type_code;
    
    -- Set title, description and responders based on type
    IF p_type_code = 'fire' THEN
        SET v_title = 'Fire Detection Alert';
        SET v_description = CONCAT('AI system detected fire with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Fire Department', 'Security Team');
    ELSEIF p_type_code = 'smoke' THEN
        SET v_title = 'Smoke Detection Alert';
        SET v_description = CONCAT('AI system detected smoke with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Fire Department', 'Security Team');
    ELSEIF p_type_code = 'violence' THEN
        SET v_title = 'Violence Detection Alert';
        SET v_description = CONCAT('AI system detected violent behavior with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Security Team', 'Police');
    ELSEIF p_type_code = 'medical' THEN
        SET v_title = 'Medical Emergency Alert';
        SET v_description = CONCAT('Medical emergency detected with ', p_confidence, '% confidence level');
        SET v_responders = JSON_ARRAY('Medical Team', 'Security Team');
    ELSE
        SET v_title = CONCAT(UPPER(p_type_code), ' Detection Alert');
        SET v_description = CONCAT('AI system detected ', p_type_code, ' with ', p_confidence, '% confidence');
        SET v_responders = JSON_ARRAY('Security Team');
    END IF;
    
    -- Insert emergency record
    INSERT INTO active_emergencies (
        emergency_id, type_code, title, description, location,
        confidence_level, severity, status, detection_metadata, image_path,
        responders
    ) VALUES (
        v_emergency_id, p_type_code, v_title, v_description, p_location, 
        p_confidence, v_severity, 'active', p_detection_data, p_image_path,
        v_responders
    );
    
    -- Log creation
    INSERT INTO emergency_response_log (emergency_id, action_type, action_description, metadata)
    VALUES (v_emergency_id, 'created', 
            CONCAT('Emergency created by AI detection system with confidence ', p_confidence, '%'),
            JSON_OBJECT('ai_confidence', p_confidence, 'detection_type', p_type_code));
    
    -- Return emergency ID
    SELECT v_emergency_id as emergency_id, 'Emergency created successfully' as message;
END//

-- Procedure 2: Update emergency status
CREATE PROCEDURE UpdateEmergencyStatus(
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
END//

-- Procedure 3: Mark notification as sent
CREATE PROCEDURE MarkNotificationSent(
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
END//

-- Reset delimiter
DELIMITER ;

-- Test the procedures
SELECT 'Testing stored procedures...' as status;

-- Test CreateEmergencyFromAI
CALL CreateEmergencyFromAI(
    'fire', 
    'Test Camera Zone - Procedure Test', 
    98.7, 
    '/test/images/fire_procedure_test.jpg',
    JSON_OBJECT('confidence', 98.7, 'source', 'Procedure Test', 'camera_id', 'TEST-001')
);

-- Get the emergency ID for testing other procedures
SET @test_emergency := (SELECT emergency_id FROM active_emergencies WHERE location LIKE '%Procedure Test%' ORDER BY detected_at DESC LIMIT 1);

-- Test MarkNotificationSent
CALL MarkNotificationSent(@test_emergency, TRUE, TRUE);

-- Test UpdateEmergencyStatus (without user ID since we don't have users table yet)
CALL UpdateEmergencyStatus(@test_emergency, 'acknowledged', NULL, 'Emergency acknowledged via procedure test');

-- Verify the test
SELECT 'Procedure test results:' as info;
SELECT emergency_id, status, telegram_sent, whatsapp_sent, acknowledged_at 
FROM active_emergencies 
WHERE emergency_id = @test_emergency;

SELECT '✅ Stored procedures created and tested successfully!' as final_status;
