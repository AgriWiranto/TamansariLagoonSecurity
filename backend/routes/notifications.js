const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all notifications
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const type = req.query.type || '';
    const read = req.query.read;

    let whereClause = 'WHERE user_id = ?';
    const params = [req.user.id];

    if (type) {
      whereClause += ' AND type = ?';
      params.push(type);
    }

    if (read !== undefined) {
      whereClause += ' AND is_read = ?';
      params.push(read === 'true');
    }

    // Get total count
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM notifications ${whereClause}
    `, params);

    // Get notifications
    const [notifications] = await pool.execute(`
      SELECT 
        id, type, title, message, is_read, 
        created_at
      FROM notifications 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, limit, offset]);

    res.json({
      notifications,
      pagination: {
        current: page,
        total: Math.ceil(countResult[0].total / limit),
        count: countResult[0].total,
        limit
      }
    });

  } catch (error) {
    console.error('Notifications fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(`
      UPDATE notifications 
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `, [req.params.id, req.user.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ message: 'Notification marked as read' });

  } catch (error) {
    console.error('Notification update error:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Mark all notifications as read
router.put('/read-all', authenticateToken, async (req, res) => {
  try {
    await pool.execute(`
      UPDATE notifications 
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE user_id = ? AND is_read = false
    `, [req.user.id]);

    res.json({ message: 'All notifications marked as read' });

  } catch (error) {
    console.error('Notifications update error:', error);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

// Delete notification
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ message: 'Notification deleted successfully' });

  } catch (error) {
    console.error('Notification delete error:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
});

// Get notification count
router.get('/count', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_read = false THEN 1 ELSE 0 END) as unread
      FROM notifications 
      WHERE user_id = ?
    `, [req.user.id]);

    res.json({
      total: result[0].total,
      unread: result[0].unread
    });

  } catch (error) {
    console.error('Notification count error:', error);
    res.status(500).json({ error: 'Failed to fetch notification count' });
  }
});

module.exports = router;
