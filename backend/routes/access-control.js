const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all access control points
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT * FROM access_control_points 
      WHERE is_active = TRUE 
      ORDER BY location, door_name
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Access points fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch access control points'
    });
  }
});

// Get access logs with pagination
router.get('/logs', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    
    const [rows] = await pool.execute(`
      SELECT 
        al.*,
        acp.door_name,
        acp.location,
        u.first_name,
        u.last_name,
        u.email
      FROM access_logs al
      JOIN access_control_points acp ON al.access_point_id = acp.id
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.access_time DESC
      LIMIT ? OFFSET ?
    `, [limit, offset]);
    
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM access_logs
    `);
    
    res.json({
      success: true,
      data: rows,
      pagination: {
        page,
        limit,
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Access logs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch access logs'
    });
  }
});

// Update access point status
router.patch('/access-points/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    const [result] = await pool.execute(`
      UPDATE access_control_points SET
        status = ?,
        last_status_change = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = TRUE
    `, [status, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Access point not found'
      });
    }

    res.json({
      success: true,
      message: 'Access point status updated successfully'
    });
  } catch (error) {
    console.error('Update access point status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update access point status'
    });
  }
});

// Add access control point
router.post('/access-points', authenticateToken, async (req, res) => {
  try {
    const {
      door_name,
      location,
      access_level_required,
      description
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO access_control_points (
        door_name, location, access_level_required, 
        description, status, created_by
      ) VALUES (?, ?, ?, ?, 'locked', ?)
    `, [door_name, location, access_level_required, description, req.user.id]);

    res.status(201).json({
      success: true,
      message: 'Access control point added successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Add access point error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add access control point'
    });
  }
});

// Log access attempt
router.post('/logs', authenticateToken, async (req, res) => {
  try {
    const {
      access_point_id,
      card_number,
      access_granted,
      reason
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO access_logs (
        access_point_id, user_id, card_number, 
        access_granted, reason, access_time
      ) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `, [access_point_id, req.user.id, card_number, access_granted, reason]);

    res.status(201).json({
      success: true,
      message: 'Access attempt logged successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Log access attempt error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log access attempt'
    });
  }
});

// Get access statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const [pointStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_points,
        SUM(CASE WHEN status = 'unlocked' THEN 1 ELSE 0 END) as unlocked,
        SUM(CASE WHEN status = 'locked' THEN 1 ELSE 0 END) as locked,
        SUM(CASE WHEN status = 'offline' THEN 1 ELSE 0 END) as offline
      FROM access_control_points 
      WHERE is_active = TRUE
    `);
    
    const [logStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_attempts,
        SUM(CASE WHEN access_granted = TRUE THEN 1 ELSE 0 END) as granted,
        SUM(CASE WHEN access_granted = FALSE THEN 1 ELSE 0 END) as denied
      FROM access_logs 
      WHERE DATE(access_time) = CURDATE()
    `);
    
    res.json({
      success: true,
      data: {
        points: pointStats[0],
        today_logs: logStats[0]
      }
    });
  } catch (error) {
    console.error('Access stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch access statistics'
    });
  }
});

module.exports = router;
