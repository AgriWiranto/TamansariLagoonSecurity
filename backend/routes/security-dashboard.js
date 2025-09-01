const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const auth = require('../middleware/auth');
const { pool } = require('../config/database');

// Get security dashboard overview
router.get('/overview', auth.authenticateToken, async (req, res) => {
  try {
    // Get security team status
    const [teamStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_personnel,
        SUM(CASE WHEN status = 'on_duty' THEN 1 ELSE 0 END) as on_duty,
        SUM(CASE WHEN status = 'on_patrol' THEN 1 ELSE 0 END) as on_patrol,
        SUM(CASE WHEN status = 'off_duty' THEN 1 ELSE 0 END) as off_duty
      FROM security_team 
      WHERE is_active = TRUE
    `);

    // Get CCTV camera status
    const [cctvStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_cameras,
        SUM(CASE WHEN status = 'online' THEN 1 ELSE 0 END) as online,
        SUM(CASE WHEN status = 'offline' THEN 1 ELSE 0 END) as offline,
        SUM(CASE WHEN recording_status = 'recording' THEN 1 ELSE 0 END) as recording
      FROM cctv_cameras 
      WHERE is_active = TRUE
    `);

    // Get access control status
    const [accessStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_points,
        SUM(CASE WHEN status = 'unlocked' THEN 1 ELSE 0 END) as unlocked,
        SUM(CASE WHEN status = 'locked' THEN 1 ELSE 0 END) as locked,
        SUM(CASE WHEN status = 'offline' THEN 1 ELSE 0 END) as offline
      FROM access_control_points 
      WHERE is_active = TRUE
    `);

    // Get recent incidents
    const [incidentStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_incidents,
        SUM(CASE WHEN severity = 'critical' THEN 1 ELSE 0 END) as critical,
        SUM(CASE WHEN severity = 'high' THEN 1 ELSE 0 END) as high,
        SUM(CASE WHEN status IN ('open', 'in_progress') THEN 1 ELSE 0 END) as active
      FROM incident_reports 
      WHERE is_active = TRUE AND DATE(created_at) = CURDATE()
    `);

    // Get patrol status
    const [patrolStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_patrols,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as active_patrols,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_today
      FROM patrol_schedules 
      WHERE is_active = TRUE AND DATE(scheduled_start) = CURDATE()
    `);

    // Get recent alerts
    const [recentAlerts] = await pool.execute(`
      SELECT 
        'incident' as type,
        title as message,
        severity as level,
        created_at as timestamp
      FROM incident_reports 
      WHERE is_active = TRUE AND status IN ('open', 'in_progress')
      ORDER BY created_at DESC 
      LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        team: teamStats[0],
        cctv: cctvStats[0],
        access_control: accessStats[0],
        incidents: incidentStats[0],
        patrols: patrolStats[0],
        recent_alerts: recentAlerts,
        system_status: 'online',
        last_updated: new Date()
      }
    });
  } catch (error) {
    console.error('Security dashboard overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security dashboard overview'
    });
  }
});

// Get system alerts
router.get('/alerts', auth.authenticateToken, async (req, res) => {
  try {
    const [alerts] = await pool.execute(`
      SELECT 
        'cctv' as source,
        CONCAT('Camera offline: ', camera_name) as message,
        'warning' as severity,
        last_ping as timestamp
      FROM cctv_cameras 
      WHERE status = 'offline' AND is_active = TRUE
      
      UNION ALL
      
      SELECT 
        'access' as source,
        CONCAT('Access point offline: ', door_name) as message,
        'warning' as severity,
        last_status_change as timestamp
      FROM access_control_points 
      WHERE status = 'offline' AND is_active = TRUE
      
      UNION ALL
      
      SELECT 
        'incident' as source,
        CONCAT('Critical incident: ', title) as message,
        'critical' as severity,
        created_at as timestamp
      FROM incident_reports 
      WHERE severity = 'critical' AND status IN ('open', 'in_progress') AND is_active = TRUE
      
      ORDER BY timestamp DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Security alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security alerts'
    });
  }
});

// Get recent activities
router.get('/activities', auth.authenticateToken, async (req, res) => {
  try {
    const [activities] = await pool.execute(`
      SELECT 
        'access' as type,
        CONCAT(u.first_name, ' ', u.last_name, ' accessed ', acp.door_name) as description,
        al.access_time as timestamp,
        CASE WHEN al.access_granted THEN 'success' ELSE 'failed' END as status
      FROM access_logs al
      JOIN access_control_points acp ON al.access_point_id = acp.id
      LEFT JOIN users u ON al.user_id = u.id
      WHERE DATE(al.access_time) = CURDATE()
      
      UNION ALL
      
      SELECT 
        'patrol' as type,
        CONCAT(u.first_name, ' ', u.last_name, ' completed checkpoint: ', pl.checkpoint_name) as description,
        pl.created_at as timestamp,
        pl.status
      FROM patrol_logs pl
      JOIN patrol_schedules ps ON pl.schedule_id = ps.id
      JOIN security_team st ON ps.officer_id = st.id
      JOIN users u ON st.user_id = u.id
      WHERE DATE(pl.created_at) = CURDATE()
      
      UNION ALL
      
      SELECT 
        'incident' as type,
        CONCAT('New incident reported: ', ir.title) as description,
        ir.created_at as timestamp,
        ir.severity as status
      FROM incident_reports ir
      WHERE DATE(ir.created_at) = CURDATE() AND ir.is_active = TRUE
      
      ORDER BY timestamp DESC
      LIMIT 20
    `);

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    console.error('Security activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security activities'
    });
  }
});

// Update system status
router.patch('/system-status', auth.authenticateToken, async (req, res) => {
  try {
    const { system, status } = req.body;
    
    // Log system status change
    await pool.execute(`
      INSERT INTO system_logs (
        system_name, status, changed_by, notes
      ) VALUES (?, ?, ?, 'Status changed via dashboard')
    `, [system, status, req.user.id]);

    res.json({
      success: true,
      message: 'System status updated successfully'
    });
  } catch (error) {
    console.error('Update system status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update system status'
    });
  }
});

module.exports = router;
