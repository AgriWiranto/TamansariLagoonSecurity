const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all emergency protocols
router.get('/protocols', authenticateToken, async (req, res) => {
  try {
    const [protocols] = await pool.execute(`
      SELECT * FROM emergency_protocols 
      WHERE is_active = 1
      ORDER BY priority_level DESC, created_at DESC
    `);
    
    res.json({
      success: true,
      data: protocols
    });
  } catch (error) {
    console.error('Error fetching emergency protocols:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency protocols',
      error: error.message
    });
  }
});

// Get emergency alerts
router.get('/alerts', authenticateToken, async (req, res) => {
  try {
    const [alerts] = await pool.execute(`
      SELECT 
        ea.*,
        ep.protocol_name,
        u.username as triggered_by_username,
        u2.username as acknowledged_by_username,
        u3.username as resolved_by_username
      FROM emergency_alerts ea
      LEFT JOIN emergency_protocols ep ON ea.protocol_id = ep.id
      LEFT JOIN users u ON ea.triggered_by = u.id
      LEFT JOIN users u2 ON ea.acknowledged_by = u2.id
      LEFT JOIN users u3 ON ea.resolved_by = u3.id
      ORDER BY ea.triggered_at DESC
      LIMIT 100
    `);
    
    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Error fetching emergency alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency alerts',
      error: error.message
    });
  }
});

// Create emergency protocol
router.post('/protocols', authenticateToken, async (req, res) => {
  try {
    const {
      protocol_name,
      emergency_type,
      priority_level,
      description,
      procedures,
      contact_list,
      estimated_response_time
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO emergency_protocols 
      (protocol_name, emergency_type, priority_level, description, procedures, contact_list, estimated_response_time, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [protocol_name, emergency_type, priority_level, description, JSON.stringify(procedures), JSON.stringify(contact_list), estimated_response_time, req.user.id]);

    res.status(201).json({
      success: true,
      message: 'Emergency protocol created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Error creating emergency protocol:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create emergency protocol',
      error: error.message
    });
  }
});

// Trigger emergency alert
router.post('/alerts', authenticateToken, async (req, res) => {
  try {
    const {
      protocol_id,
      alert_type,
      severity,
      location,
      description
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO emergency_alerts 
      (protocol_id, alert_type, severity, location, description, triggered_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [protocol_id, alert_type, severity, location, description, req.user.id]);

    res.status(201).json({
      success: true,
      message: 'Emergency alert triggered successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Error triggering emergency alert:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to trigger emergency alert',
      error: error.message
    });
  }
});

// Update emergency protocol
router.put('/protocols/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      protocol_name,
      emergency_type,
      priority_level,
      description,
      procedures,
      contact_list,
      estimated_response_time
    } = req.body;

    await pool.execute(`
      UPDATE emergency_protocols 
      SET protocol_name = ?, emergency_type = ?, priority_level = ?, 
          description = ?, procedures = ?, contact_list = ?, 
          estimated_response_time = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `, [protocol_name, emergency_type, priority_level, description, JSON.stringify(procedures), JSON.stringify(contact_list), estimated_response_time, id]);

    res.json({
      success: true,
      message: 'Emergency protocol updated successfully'
    });
  } catch (error) {
    console.error('Error updating emergency protocol:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update emergency protocol',
      error: error.message
    });
  }
});

// Acknowledge emergency alert
router.put('/alerts/:id/acknowledge', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.execute(`
      UPDATE emergency_alerts 
      SET status = 'acknowledged', acknowledged_by = ?, acknowledged_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status = 'active'
    `, [req.user.id, id]);

    res.json({
      success: true,
      message: 'Emergency alert acknowledged successfully'
    });
  } catch (error) {
    console.error('Error acknowledging emergency alert:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to acknowledge emergency alert',
      error: error.message
    });
  }
});

// Resolve emergency alert
router.put('/alerts/:id/resolve', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.execute(`
      UPDATE emergency_alerts 
      SET status = 'resolved', resolved_by = ?, resolved_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status IN ('active', 'acknowledged')
    `, [req.user.id, id]);

    res.json({
      success: true,
      message: 'Emergency alert resolved successfully'
    });
  } catch (error) {
    console.error('Error resolving emergency alert:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve emergency alert',
      error: error.message
    });
  }
});

// Delete emergency protocol
router.delete('/protocols/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.execute(`
      UPDATE emergency_protocols 
      SET is_active = 0, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [id]);

    res.json({
      success: true,
      message: 'Emergency protocol deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting emergency protocol:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete emergency protocol',
      error: error.message
    });
  }
});

module.exports = router;
