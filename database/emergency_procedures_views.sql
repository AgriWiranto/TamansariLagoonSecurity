-- Emergency Stored Procedures and Views
-- Run this AFTER running emergency_tables_only.sql
-- File: emergency_procedures_views.sql

USE security_lagoon;

-- First, let's create the views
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
ORDER BY FIELD(ae.severity, 'critical', 'high', 'medium', 'low'), ae.detected_at DESC;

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
GROUP BY et.type_code, et.type_name;

SELECT 'Views created successfully!' as status;

-- Test views
SELECT 'Testing v_active_emergencies view:' as info;
SELECT emergency_id, type_name, title, status, detected_at FROM v_active_emergencies LIMIT 3;

SELECT 'Testing v_emergency_stats view:' as info;
SELECT type_code, type_name, total_count, active_count FROM v_emergency_stats;

SELECT '✅ Views setup complete!' as final_status;
