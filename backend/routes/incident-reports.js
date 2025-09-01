const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const { authenticateToken } = require('../middleware/auth');
const { pool } = require('../config/database');

// Get all incident reports with pagination
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const status = req.query.status;
    const severity = req.query.severity;
    
    let whereClause = 'WHERE ir.is_active = TRUE';
    let params = [];
    
    if (status) {
      whereClause += ' AND ir.status = ?';
      params.push(status);
    }
    
    if (severity) {
      whereClause += ' AND ir.severity = ?';
      params.push(severity);
    }
    
    const [rows] = await pool.execute(`
      SELECT 
        ir.*,
        u1.first_name as reported_by_first_name,
        u1.last_name as reported_by_last_name,
        u2.first_name as assigned_to_first_name,
        u2.last_name as assigned_to_last_name
      FROM incident_reports ir
      LEFT JOIN users u1 ON ir.reported_by = u1.id
      LEFT JOIN users u2 ON ir.assigned_to = u2.id
      ${whereClause}
      ORDER BY ir.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, limit, offset]);
    
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total
      FROM incident_reports ir
      ${whereClause}
    `, params);
    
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
    console.error('Incident reports fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch incident reports'
    });
  }
});

// Get incident report by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        ir.*,
        u1.first_name as reported_by_first_name,
        u1.last_name as reported_by_last_name,
        u2.first_name as assigned_to_first_name,
        u2.last_name as assigned_to_last_name
      FROM incident_reports ir
      LEFT JOIN users u1 ON ir.reported_by = u1.id
      LEFT JOIN users u2 ON ir.assigned_to = u2.id
      WHERE ir.id = ? AND ir.is_active = TRUE
    `, [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Incident report fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch incident report'
    });
  }
});

// Create new incident report
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      title,
      incident_type,
      severity,
      location,
      description,
      priority,
      assigned_to
    } = req.body;

    // Generate incident number
    const [lastIncident] = await pool.execute(`
      SELECT incident_number 
      FROM incident_reports 
      ORDER BY id DESC 
      LIMIT 1
    `);
    
    let incidentNumber;
    if (lastIncident.length > 0) {
      const lastNumber = lastIncident[0].incident_number;
      const numberPart = parseInt(lastNumber.split('-')[2]) + 1;
      incidentNumber = `INC-${new Date().getFullYear()}-${numberPart.toString().padStart(3, '0')}`;
    } else {
      incidentNumber = `INC-${new Date().getFullYear()}-001`;
    }

    const [result] = await pool.execute(`
      INSERT INTO incident_reports (
        incident_number, title, incident_type, severity, status,
        location, description, priority, reported_by, assigned_to
      ) VALUES (?, ?, ?, ?, 'open', ?, ?, ?, ?, ?)
    `, [
      incidentNumber, title, incident_type, severity,
      location, description, priority, req.user.id, assigned_to
    ]);

    res.status(201).json({
      success: true,
      message: 'Incident report created successfully',
      data: { 
        id: result.insertId,
        incident_number: incidentNumber
      }
    });
  } catch (error) {
    console.error('Create incident report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create incident report'
    });
  }
});

// Update incident report
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      title,
      incident_type,
      severity,
      status,
      location,
      description,
      priority,
      assigned_to,
      resolution_notes,
      estimated_resolution
    } = req.body;

    const [result] = await pool.execute(`
      UPDATE incident_reports SET
        title = ?,
        incident_type = ?,
        severity = ?,
        status = ?,
        location = ?,
        description = ?,
        priority = ?,
        assigned_to = ?,
        resolution_notes = ?,
        estimated_resolution = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = TRUE
    `, [
      title, incident_type, severity, status, location,
      description, priority, assigned_to, resolution_notes,
      estimated_resolution, req.params.id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found'
      });
    }

    res.json({
      success: true,
      message: 'Incident report updated successfully'
    });
  } catch (error) {
    console.error('Update incident report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update incident report'
    });
  }
});

// Update incident status
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, resolution_notes } = req.body;
    
    const updateFields = ['status = ?', 'updated_at = CURRENT_TIMESTAMP'];
    const params = [status];
    
    if (resolution_notes) {
      updateFields.push('resolution_notes = ?');
      params.push(resolution_notes);
    }
    
    if (status === 'resolved' || status === 'closed') {
      updateFields.push('resolved_at = CURRENT_TIMESTAMP');
    }
    
    params.push(req.params.id);
    
    const [result] = await pool.execute(`
      UPDATE incident_reports SET
        ${updateFields.join(', ')}
      WHERE id = ? AND is_active = TRUE
    `, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found'
      });
    }

    res.json({
      success: true,
      message: 'Incident status updated successfully'
    });
  } catch (error) {
    console.error('Update incident status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update incident status'
    });
  }
});

// Get incident statistics
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_incidents,
        SUM(CASE WHEN severity = 'critical' THEN 1 ELSE 0 END) as critical,
        SUM(CASE WHEN severity = 'high' THEN 1 ELSE 0 END) as high,
        SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority,
        SUM(CASE WHEN status IN ('open', 'in_progress') THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END) as resolved
      FROM incident_reports 
      WHERE is_active = TRUE
    `);
    
    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    console.error('Incident stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch incident statistics'
    });
  }
});

// Delete incident report (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(`
      UPDATE incident_reports SET
        is_active = FALSE,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found'
      });
    }

    res.json({
      success: true,
      message: 'Incident report deleted successfully'
    });
  } catch (error) {
    console.error('Delete incident report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete incident report'
    });
  }
});

module.exports = router;
