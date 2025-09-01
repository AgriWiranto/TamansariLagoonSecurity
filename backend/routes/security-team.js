const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all security team members
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        first_name,
        last_name,
        email,
        phone,
        badge_number,
        position,
        department,
        shift_type,
        \`rank\`,
        experience_years,
        certifications,
        emergency_contact,
        emergency_phone,
        status,
        last_status_change,
        hire_date,
        profile_image,
        is_active,
        created_at,
        updated_at
      FROM security_team
      WHERE is_active = TRUE
      ORDER BY \`rank\`, created_at DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Security team fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security team data'
    });
  }
});

// Get team member by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        first_name,
        last_name,
        email,
        phone,
        badge_number,
        position,
        department,
        shift_type,
        \`rank\`,
        experience_years,
        certifications,
        emergency_contact,
        emergency_phone,
        status,
        last_status_change,
        hire_date,
        profile_image,
        is_active,
        created_at,
        updated_at
      FROM security_team
      WHERE id = ? AND is_active = TRUE
    `, [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Team member not found'
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Team member fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team member'
    });
  }
});

// Add new team member
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      badge_number,
      position,
      department,
      shift_type,
      rank,
      experience_years,
      certifications,
      emergency_contact,
      emergency_phone,
      hire_date
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO security_team (
        first_name, last_name, email, phone, badge_number, position, 
        department, shift_type, \`rank\`, experience_years, certifications, 
        emergency_contact, emergency_phone, hire_date, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'off_duty', ?)
    `, [
      first_name, last_name, email, phone, badge_number, position,
      department, shift_type, rank, experience_years, 
      certifications ? JSON.stringify(certifications) : null,
      emergency_contact, emergency_phone, hire_date, req.user.id
    ]);

    res.status(201).json({
      success: true,
      message: 'Team member added successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Add team member error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add team member'
    });
  }
});

// Update team member
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      badge_number,
      position,
      department,
      shift_type,
      rank,
      experience_years,
      certifications,
      emergency_contact,
      emergency_phone,
      hire_date
    } = req.body;

    await pool.execute(`
      UPDATE security_team 
      SET first_name = ?, last_name = ?, email = ?, phone = ?, 
          badge_number = ?, position = ?, department = ?, shift_type = ?, 
          \`rank\` = ?, experience_years = ?, certifications = ?, 
          emergency_contact = ?, emergency_phone = ?, hire_date = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = TRUE
    `, [
      first_name, last_name, email, phone, badge_number, position,
      department, shift_type, rank, experience_years,
      certifications ? JSON.stringify(certifications) : null,
      emergency_contact, emergency_phone, hire_date, req.params.id
    ]);

    res.json({
      success: true,
      message: 'Team member updated successfully'
    });
  } catch (error) {
    console.error('Update team member error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update team member'
    });
  }
});

// Update team member status
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    await pool.execute(`
      UPDATE security_team 
      SET status = ?, last_status_change = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = TRUE
    `, [status, req.params.id]);

    res.json({
      success: true,
      message: 'Status updated successfully'
    });
  } catch (error) {
    console.error('Status update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update status'
    });
  }
});

// Delete team member (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await pool.execute(`
      UPDATE security_team 
      SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [req.params.id]);

    res.json({
      success: true,
      message: 'Team member removed successfully'
    });
  } catch (error) {
    console.error('Delete team member error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove team member'
    });
  }
});

// Get team statistics
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_members,
        SUM(CASE WHEN status = 'on_duty' THEN 1 ELSE 0 END) as on_duty,
        SUM(CASE WHEN status = 'on_patrol' THEN 1 ELSE 0 END) as on_patrol,
        SUM(CASE WHEN status = 'off_duty' THEN 1 ELSE 0 END) as off_duty,
        SUM(CASE WHEN status = 'emergency' THEN 1 ELSE 0 END) as emergency,
        SUM(CASE WHEN status = 'sick_leave' THEN 1 ELSE 0 END) as sick_leave
      FROM security_team 
      WHERE is_active = TRUE
    `);
    
    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    console.error('Team stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team statistics'
    });
  }
});

// Get team members by department
router.get('/department/:department', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT * FROM security_team 
      WHERE department = ? AND is_active = TRUE
      ORDER BY \`rank\`, first_name
    `, [req.params.department]);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Department team fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch department team'
    });
  }
});

// Get team members by status
router.get('/status/:status', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT * FROM security_team 
      WHERE status = ? AND is_active = TRUE
      ORDER BY last_status_change DESC
    `, [req.params.status]);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Status team fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team by status'
    });
  }
});

module.exports = router;
