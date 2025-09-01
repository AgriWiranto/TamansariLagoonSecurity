const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all CCTV cameras
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        camera_name,
        location,
        ip_address,
        rtmp_url,
        status,
        recording_status,
        resolution,
        last_ping,
        motion_detection,
        night_vision,
        pan_tilt_zoom,
        is_active,
        created_at,
        updated_at
      FROM cctv_cameras
      WHERE is_active = TRUE
      ORDER BY location, camera_name
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('CCTV cameras fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch CCTV cameras'
    });
  }
});

// Get camera by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        camera_name,
        location,
        ip_address,
        rtmp_url,
        status,
        recording_status,
        resolution,
        storage_location,
        last_ping,
        motion_detection,
        night_vision,
        pan_tilt_zoom,
        is_active,
        created_at,
        updated_at
      FROM cctv_cameras
      WHERE id = ? AND is_active = TRUE
    `, [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Camera not found'
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('CCTV camera fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch camera'
    });
  }
});

// Add new camera
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      camera_name,
      location,
      ip_address,
      rtmp_url,
      resolution,
      motion_detection,
      night_vision,
      pan_tilt_zoom
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO cctv_cameras (
        camera_name, location, ip_address, rtmp_url, resolution,
        motion_detection, night_vision, pan_tilt_zoom, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      camera_name, location, ip_address, rtmp_url, resolution,
      motion_detection || false, night_vision || false, 
      pan_tilt_zoom || false, req.user?.id || 1
    ]);

    res.status(201).json({
      success: true,
      message: 'Camera added successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Add camera error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add camera'
    });
  }
});

// Update camera
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      camera_name,
      location,
      ip_address,
      rtmp_url,
      resolution,
      motion_detection,
      night_vision,
      pan_tilt_zoom
    } = req.body;

    const [result] = await pool.execute(`
      UPDATE cctv_cameras SET
        camera_name = ?,
        location = ?,
        ip_address = ?,
        rtmp_url = ?,
        resolution = ?,
        motion_detection = ?,
        night_vision = ?,
        pan_tilt_zoom = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = TRUE
    `, [
      camera_name, location, ip_address, rtmp_url, resolution,
      motion_detection, night_vision, pan_tilt_zoom, req.params.id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Camera not found'
      });
    }

    res.json({
      success: true,
      message: 'Camera updated successfully'
    });
  } catch (error) {
    console.error('Update camera error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update camera'
    });
  }
});

// Delete camera (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(`
      UPDATE cctv_cameras SET
        is_active = FALSE,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Camera not found'
      });
    }

    res.json({
      success: true,
      message: 'Camera removed successfully'
    });
  } catch (error) {
    console.error('Delete camera error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove camera'
    });
  }
});

// Update camera status
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    const [result] = await pool.execute(`
      UPDATE cctv_cameras SET
        status = ?,
        last_ping = CASE WHEN ? = 'online' THEN CURRENT_TIMESTAMP ELSE last_ping END,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = TRUE
    `, [status, status, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Camera not found'
      });
    }

    res.json({
      success: true,
      message: 'Camera status updated successfully'
    });
  } catch (error) {
    console.error('Update camera status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update camera status'
    });
  }
});

// Update recording status
router.patch('/:id/recording', authenticateToken, async (req, res) => {
  try {
    const { recording_status } = req.body;
    
    const [result] = await pool.execute(`
      UPDATE cctv_cameras SET
        recording_status = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = TRUE
    `, [recording_status, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Camera not found'
      });
    }

    res.json({
      success: true,
      message: 'Recording status updated successfully'
    });
  } catch (error) {
    console.error('Update recording status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update recording status'
    });
  }
});

// Get CCTV statistics
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_cameras,
        SUM(CASE WHEN status = 'online' THEN 1 ELSE 0 END) as online_cameras,
        SUM(CASE WHEN status = 'offline' THEN 1 ELSE 0 END) as offline_cameras,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as maintenance_cameras,
        SUM(CASE WHEN recording_status = 'recording' THEN 1 ELSE 0 END) as recording_cameras
      FROM cctv_cameras 
      WHERE is_active = TRUE
    `);
    
    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    console.error('CCTV stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch CCTV statistics'
    });
  }
});

// Get recordings by camera
router.get('/:id/recordings', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        start_time,
        end_time,
        file_path,
        file_size,
        duration,
        motion_detected,
        is_flagged,
        created_at
      FROM cctv_recordings
      WHERE camera_id = ?
      ORDER BY start_time DESC
      LIMIT 50
    `, [req.params.id]);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('CCTV recordings fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recordings'
    });
  }
});

module.exports = router;
