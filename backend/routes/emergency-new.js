const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all active emergencies
router.get('/active', authenticateToken, async (req, res) => {
  try {
    const [emergencies] = await pool.execute(`
      SELECT 
        ae.*,
        et.type_name,
        et.color_code,
        et.icon_name,
        et.severity as type_severity
      FROM active_emergencies ae
      LEFT JOIN emergency_types et ON ae.type_code = et.type_code
      WHERE ae.status IN ('active', 'acknowledged', 'in_progress')
      ORDER BY ae.detected_at DESC
    `);
    
    res.json({
      success: true,
      data: emergencies
    });
  } catch (error) {
    console.error('Error fetching active emergencies:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active emergencies',
      error: error.message
    });
  }
});

// Get emergency types
router.get('/types', authenticateToken, async (req, res) => {
  try {
    const [types] = await pool.execute(`
      SELECT * FROM emergency_types 
      WHERE is_active = 1
      ORDER BY severity DESC, type_name ASC
    `);
    
    res.json({
      success: true,
      data: types
    });
  } catch (error) {
    console.error('Error fetching emergency types:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency types',
      error: error.message
    });
  }
});

// Get emergency response logs
router.get('/response-logs/:emergencyId', authenticateToken, async (req, res) => {
  try {
    const { emergencyId } = req.params;
    
    const [logs] = await pool.execute(`
      SELECT 
        erl.*,
        u.username as performed_by_username
      FROM emergency_response_log erl
      LEFT JOIN users u ON erl.performed_by = u.id
      WHERE erl.emergency_id = ?
      ORDER BY erl.performed_at DESC
    `, [emergencyId]);
    
    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    console.error('Error fetching response logs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch response logs',
      error: error.message
    });
  }
});

// Get emergency metrics
router.get('/metrics/:emergencyId', authenticateToken, async (req, res) => {
  try {
    const { emergencyId } = req.params;
    
    const [metrics] = await pool.execute(`
      SELECT * FROM emergency_metrics 
      WHERE emergency_id = ?
      ORDER BY recorded_at DESC
    `, [emergencyId]);
    
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    console.error('Error fetching emergency metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency metrics',
      error: error.message
    });
  }
});

// Create new emergency (from AI detection or manual report)
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const {
      emergency_id,
      type_code,
      title,
      description,
      location,
      confidence_level,
      severity,
      image_path,
      detection_metadata,
      telegram_sent
    } = req.body;

    // Insert emergency
    const [result] = await pool.execute(`
      INSERT INTO active_emergencies 
      (emergency_id, type_code, title, description, location, confidence_level, 
       severity, image_path, detection_metadata, telegram_sent, created_by_user)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      emergency_id || `EMG_${Date.now()}`,
      type_code,
      title,
      description || '',
      location || 'Security Camera Zone',
      confidence_level || 0.0,
      severity || 'medium',
      image_path || null,
      JSON.stringify(detection_metadata || {}),
      telegram_sent || false,
      req.user.id
    ]);

    // Log the creation
    await pool.execute(`
      INSERT INTO emergency_response_log 
      (emergency_id, action_type, action_description, performed_by, metadata)
      VALUES (?, 'created', ?, ?, ?)
    `, [
      emergency_id || `EMG_${Date.now()}`,
      `Emergency created: ${title}`,
      req.user.id,
      JSON.stringify({ source: 'manual_report', confidence_level })
    ]);

    res.json({
      success: true,
      message: 'Emergency created successfully',
      data: { id: result.insertId, emergency_id: emergency_id || `EMG_${Date.now()}` }
    });
  } catch (error) {
    console.error('Error creating emergency:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create emergency',
      error: error.message
    });
  }
});

// Update emergency status
router.put('/status/:emergencyId', authenticateToken, async (req, res) => {
  try {
    const { emergencyId } = req.params;
    const { status, responders } = req.body;
    
    // Update emergency status
    await pool.execute(`
      UPDATE active_emergencies 
      SET status = ?, 
          responders = ?,
          acknowledged_at = CASE WHEN status = 'acknowledged' AND acknowledged_at IS NULL THEN NOW() ELSE acknowledged_at END,
          resolved_at = CASE WHEN status = 'resolved' THEN NOW() ELSE resolved_at END,
          updated_by_user = ?
      WHERE emergency_id = ?
    `, [status, JSON.stringify(responders || []), req.user.id, emergencyId]);

    // Log the status change
    await pool.execute(`
      INSERT INTO emergency_response_log 
      (emergency_id, action_type, action_description, performed_by, metadata)
      VALUES (?, 'status_updated', ?, ?, ?)
    `, [
      emergencyId,
      `Status changed to: ${status}`,
      req.user.id,
      JSON.stringify({ new_status: status, responders })
    ]);

    res.json({
      success: true,
      message: 'Emergency status updated successfully'
    });
  } catch (error) {
    console.error('Error updating emergency status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update emergency status',
      error: error.message
    });
  }
});

// Get emergency statistics
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_emergencies,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_count,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_count,
        COUNT(CASE WHEN severity = 'critical' THEN 1 END) as critical_count,
        COUNT(CASE WHEN DATE(detected_at) = CURDATE() THEN 1 END) as today_count,
        AVG(CASE 
          WHEN resolved_at IS NOT NULL AND acknowledged_at IS NOT NULL 
          THEN TIMESTAMPDIFF(MINUTE, acknowledged_at, resolved_at) 
        END) as avg_response_time_minutes
      FROM active_emergencies
      WHERE detected_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    const [typeStats] = await pool.execute(`
      SELECT 
        ae.type_code,
        et.type_name,
        et.color_code,
        COUNT(*) as count
      FROM active_emergencies ae
      LEFT JOIN emergency_types et ON ae.type_code = et.type_code
      WHERE ae.detected_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY ae.type_code, et.type_name, et.color_code
      ORDER BY count DESC
    `);

    res.json({
      success: true,
      data: {
        overview: stats[0],
        by_type: typeStats
      }
    });
  } catch (error) {
    console.error('Error fetching emergency statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency statistics',
      error: error.message
    });
  }
});

// Webhook endpoint for AI detection system
router.post('/ai-detection', async (req, res) => {
  try {
    const {
      detection_type,
      confidence_level,
      image_path,
      location,
      metadata
    } = req.body;

    const emergency_id = `AI_${detection_type.toUpperCase()}_${Date.now()}`;
    
    // Map detection types
    const typeMapping = {
      'fire': 'fire',
      'smoke': 'smoke', 
      'violence': 'violence'
    };
    
    const type_code = typeMapping[detection_type.toLowerCase()] || 'security';
    
    // Determine severity based on confidence and type
    let severity = 'medium';
    if (confidence_level >= 0.8) severity = 'critical';
    else if (confidence_level >= 0.6) severity = 'high';
    else if (confidence_level >= 0.4) severity = 'medium';
    else severity = 'low';

    const title = `${detection_type.charAt(0).toUpperCase() + detection_type.slice(1)} Detected by AI`;
    const description = `AI system detected ${detection_type} with ${Math.round(confidence_level * 100)}% confidence`;

    // Insert emergency
    const [result] = await pool.execute(`
      INSERT INTO active_emergencies 
      (emergency_id, type_code, title, description, location, confidence_level, 
       severity, image_path, detection_metadata, telegram_sent)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      emergency_id,
      type_code,
      title,
      description,
      location || 'AI Camera Detection Zone',
      confidence_level,
      severity,
      image_path || null,
      JSON.stringify(metadata || {}),
      true // Assume telegram notification is sent by AI system
    ]);

    // Log the AI detection
    await pool.execute(`
      INSERT INTO emergency_response_log 
      (emergency_id, action_type, action_description, performed_by, metadata)
      VALUES (?, 'created', ?, NULL, ?)
    `, [
      emergency_id,
      `AI Detection: ${title}`,
      JSON.stringify({ 
        source: 'ai_detection', 
        confidence_level,
        detection_type,
        ai_metadata: metadata 
      })
    ]);

    // Add metrics for the detection
    await pool.execute(`
      INSERT INTO emergency_metrics 
      (emergency_id, metric_type, metric_value, metric_unit, metadata)
      VALUES (?, 'confidence_level', ?, 'percentage', ?)
    `, [
      emergency_id,
      confidence_level * 100,
      JSON.stringify({ detection_type, timestamp: new Date().toISOString() })
    ]);

    res.json({
      success: true,
      message: 'AI detection emergency created successfully',
      data: { 
        id: result.insertId, 
        emergency_id,
        severity,
        confidence_level 
      }
    });
  } catch (error) {
    console.error('Error processing AI detection:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process AI detection',
      error: error.message
    });
  }
});

module.exports = router;
