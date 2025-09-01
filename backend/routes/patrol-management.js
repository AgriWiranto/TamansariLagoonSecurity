const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const { authenticateToken } = require('../middleware/auth');
const { pool } = require('../config/database');

// Get all patrol schedules (default endpoint)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [schedules] = await pool.execute(`
      SELECT 
        ps.*,
        st.first_name,
        st.last_name,
        st.badge_number
      FROM patrol_schedules ps
      LEFT JOIN security_team st ON ps.officer_id = st.id
      WHERE ps.is_active = 1
      ORDER BY ps.scheduled_start DESC
      LIMIT 50
    `);
    
    res.json(schedules);
  } catch (error) {
    console.error('Patrol schedules fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patrol schedules'
    });
  }
});

// Get all patrol routes (TEST - NO AUTH)
router.get('/routes-test', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT * FROM patrol_routes 
      WHERE is_active = TRUE 
      ORDER BY route_name
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Patrol routes fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patrol routes'
    });
  }
});

// Get all patrol routes
router.get('/routes', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT * FROM patrol_routes 
      WHERE is_active = TRUE 
      ORDER BY route_name
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Patrol routes fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patrol routes'
    });
  }
});

// Get available security officers for patrol assignment (TEST - NO AUTH)
router.get('/officers-test', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        first_name,
        last_name,
        badge_number,
        position,
        department,
        status,
        \`rank\`
      FROM security_team 
      WHERE is_active = TRUE AND status IN ('on_duty', 'off_duty')
      ORDER BY \`rank\`, first_name
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Security officers fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security officers'
    });
  }
});

// Get patrol schedules (TEST - NO AUTH)
router.get('/schedules-test', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        ps.*,
        pr.route_name,
        pr.checkpoints,
        st.badge_number,
        st.first_name,
        st.last_name
      FROM patrol_schedules ps
      JOIN patrol_routes pr ON ps.route_id = pr.id
      JOIN security_team st ON ps.officer_id = st.id
      WHERE ps.is_active = TRUE
      ORDER BY ps.scheduled_start DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Patrol schedules fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patrol schedules'
    });
  }
});

// Get available security officers for patrol assignment
router.get('/officers', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        first_name,
        last_name,
        badge_number,
        position,
        department,
        status,
        \`rank\`
      FROM security_team 
      WHERE is_active = TRUE AND status IN ('on_duty', 'off_duty')
      ORDER BY \`rank\`, first_name
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Security officers fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security officers'
    });
  }
});

// Get patrol schedules
router.get('/schedules', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        ps.*,
        pr.route_name,
        pr.checkpoints,
        st.badge_number,
        st.first_name,
        st.last_name
      FROM patrol_schedules ps
      JOIN patrol_routes pr ON ps.route_id = pr.id
      JOIN security_team st ON ps.officer_id = st.id
      WHERE ps.is_active = TRUE
      ORDER BY ps.scheduled_start DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Patrol schedules fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patrol schedules'
    });
  }
});

// Get patrol logs
router.get('/logs', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    
    const [rows] = await pool.execute(`
      SELECT 
        pl.*,
        ps.scheduled_start,
        pr.route_name,
        st.badge_number,
        st.first_name,
        st.last_name
      FROM patrol_logs pl
      JOIN patrol_schedules ps ON pl.schedule_id = ps.id
      JOIN patrol_routes pr ON ps.route_id = pr.id
      JOIN security_team st ON ps.officer_id = st.id
      ORDER BY pl.created_at DESC
      LIMIT ? OFFSET ?
    `, [limit, offset]);
    
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM patrol_logs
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
    console.error('Patrol logs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patrol logs'
    });
  }
});

// Create patrol schedule
router.post('/schedules', authenticateToken, async (req, res) => {
  try {
    const {
      route_id,
      officer_id,
      scheduled_start,
      scheduled_end,
      priority,
      notes
    } = req.body;

    // Convert ISO datetime to MySQL format
    const mysqlScheduledStart = scheduled_start ? new Date(scheduled_start).toISOString().slice(0, 19).replace('T', ' ') : null;
    // If scheduled_end is not provided, set it to 1 hour after start time
    let mysqlScheduledEnd;
    if (scheduled_end) {
      mysqlScheduledEnd = new Date(scheduled_end).toISOString().slice(0, 19).replace('T', ' ');
    } else if (scheduled_start) {
      const endTime = new Date(scheduled_start);
      endTime.setHours(endTime.getHours() + 1); // Default to 1 hour duration
      mysqlScheduledEnd = endTime.toISOString().slice(0, 19).replace('T', ' ');
    } else {
      mysqlScheduledEnd = null;
    }

    console.log('📝 Creating patrol schedule with data:', {
      route_id,
      officer_id,
      scheduled_start: mysqlScheduledStart,
      scheduled_end: mysqlScheduledEnd,
      priority,
      notes,
      created_by: req.user.id
    });

    const [result] = await pool.execute(`
      INSERT INTO patrol_schedules (
        route_id, officer_id, scheduled_start, scheduled_end,
        priority, notes, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, 'scheduled', ?)
    `, [route_id, officer_id, mysqlScheduledStart, mysqlScheduledEnd, priority, notes, req.user.id]);

    console.log('✅ Patrol schedule created successfully, ID:', result.insertId);

    res.status(201).json({
      success: true,
      message: 'Patrol schedule created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('❌ Create patrol schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create patrol schedule',
      error: error.message
    });
  }
});

// Update patrol schedule status
router.patch('/schedules/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    const updateFields = ['status = ?', 'updated_at = CURRENT_TIMESTAMP'];
    const params = [status];
    
    if (status === 'in_progress') {
      updateFields.push('actual_start = CURRENT_TIMESTAMP');
    } else if (status === 'completed') {
      updateFields.push('actual_end = CURRENT_TIMESTAMP');
    }
    
    params.push(req.params.id);
    
    const [result] = await pool.execute(`
      UPDATE patrol_schedules SET
        ${updateFields.join(', ')}
      WHERE id = ? AND is_active = TRUE
    `, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Patrol schedule not found'
      });
    }

    res.json({
      success: true,
      message: 'Patrol schedule status updated successfully'
    });
  } catch (error) {
    console.error('Update patrol schedule status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update patrol schedule status'
    });
  }
});

// Log patrol checkpoint
router.post('/logs/checkpoint', authenticateToken, async (req, res) => {
  try {
    const {
      schedule_id,
      checkpoint_name,
      status,
      notes,
      location_lat,
      location_lng
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO patrol_logs (
        schedule_id, checkpoint_name, status, notes,
        location_lat, location_lng, logged_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [schedule_id, checkpoint_name, status, notes, location_lat, location_lng, req.user.id]);

    res.status(201).json({
      success: true,
      message: 'Checkpoint logged successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Log checkpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log checkpoint'
    });
  }
});

// Get patrol statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const [scheduleStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_patrols,
        SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) as scheduled,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'missed' THEN 1 ELSE 0 END) as missed
      FROM patrol_schedules 
      WHERE is_active = TRUE AND DATE(scheduled_start) = CURDATE()
    `);
    
    const [routeStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_routes,
        AVG(estimated_duration) as avg_duration
      FROM patrol_routes 
      WHERE is_active = TRUE
    `);
    
    res.json({
      success: true,
      data: {
        today_patrols: scheduleStats[0],
        routes: routeStats[0]
      }
    });
  } catch (error) {
    console.error('Patrol stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patrol statistics'
    });
  }
});

// Create patrol route
router.post('/routes', authenticateToken, async (req, res) => {
  try {
    const {
      route_name,
      description,
      checkpoints,
      estimated_duration,
      difficulty_level
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO patrol_routes (
        route_name, description, checkpoints, estimated_duration,
        difficulty_level, created_by
      ) VALUES (?, ?, ?, ?, ?, ?)
    `, [route_name, description, JSON.stringify(checkpoints), estimated_duration, difficulty_level, req.user.id]);

    res.status(201).json({
      success: true,
      message: 'Patrol route created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Create patrol route error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create patrol route'
    });
  }
});

module.exports = router;
