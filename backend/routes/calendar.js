const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all calendar events
router.get('/', authenticateToken, async (req, res) => {
  try {
    const start = req.query.start;
    const end = req.query.end;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (start) {
      whereClause += ' AND start_date >= ?';
      params.push(start);
    }

    if (end) {
      whereClause += ' AND end_date <= ?';
      params.push(end);
    }

    const [events] = await pool.execute(`
      SELECT 
        id, title, description, start_date, end_date, 
        start_time, end_time, all_day, color, created_at
      FROM calendar_events 
      ${whereClause}
      ORDER BY start_date, start_time
    `, params);

    res.json({ events });

  } catch (error) {
    console.error('Calendar events fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch calendar events' });
  }
});

// Get event by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [events] = await pool.execute(`
      SELECT 
        id, title, description, start_date, end_date, 
        start_time, end_time, all_day, color, created_at
      FROM calendar_events 
      WHERE id = ?
    `, [req.params.id]);

    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ event: events[0] });

  } catch (error) {
    console.error('Calendar event fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch calendar event' });
  }
});

// Add new event
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      title, description, start_date, end_date, start_time, end_time, all_day, color
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO calendar_events 
      (title, description, start_date, end_date, start_time, end_time, all_day, color) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [title, description, start_date, end_date, start_time, end_time, all_day, color]);

    const [newEvent] = await pool.execute(`
      SELECT 
        id, title, description, start_date, end_date, 
        start_time, end_time, all_day, color, created_at
      FROM calendar_events 
      WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      event: newEvent[0],
      message: 'Event created successfully'
    });

  } catch (error) {
    console.error('Calendar event creation error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update event
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      title, description, start_date, end_date, start_time, end_time, all_day, color
    } = req.body;

    const [result] = await pool.execute(`
      UPDATE calendar_events 
      SET title = ?, description = ?, start_date = ?, end_date = ?, 
          start_time = ?, end_time = ?, all_day = ?, color = ?
      WHERE id = ?
    `, [title, description, start_date, end_date, start_time, end_time, all_day, color, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const [updatedEvent] = await pool.execute(`
      SELECT 
        id, title, description, start_date, end_date, 
        start_time, end_time, all_day, color, created_at
      FROM calendar_events 
      WHERE id = ?
    `, [req.params.id]);

    res.json({
      event: updatedEvent[0],
      message: 'Event updated successfully'
    });

  } catch (error) {
    console.error('Calendar event update error:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM calendar_events WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });

  } catch (error) {
    console.error('Calendar event delete error:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

module.exports = router;
