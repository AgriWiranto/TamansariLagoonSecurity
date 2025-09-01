const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get system settings
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [settings] = await pool.execute(`
      SELECT 
        id, setting_key, setting_value, setting_type, 
        category, description, is_public, updated_at
      FROM system_settings 
      ORDER BY category, setting_key
    `);

    // Group settings by category
    const groupedSettings = settings.reduce((acc, setting) => {
      if (!acc[setting.category]) {
        acc[setting.category] = [];
      }
      acc[setting.category].push(setting);
      return acc;
    }, {});

    res.json({ settings: groupedSettings });

  } catch (error) {
    console.error('Settings fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Get setting by key
router.get('/:key', authenticateToken, async (req, res) => {
  try {
    const [settings] = await pool.execute(`
      SELECT 
        id, setting_key, setting_value, setting_type, 
        category, description, is_public, updated_at
      FROM system_settings 
      WHERE setting_key = ?
    `, [req.params.key]);

    if (settings.length === 0) {
      return res.status(404).json({ error: 'Setting not found' });
    }

    res.json({ setting: settings[0] });

  } catch (error) {
    console.error('Setting fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch setting' });
  }
});

// Update setting
router.put('/:key', authenticateToken, async (req, res) => {
  try {
    const { setting_value, description } = req.body;

    const [result] = await pool.execute(`
      UPDATE system_settings 
      SET setting_value = ?, description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE setting_key = ?
    `, [setting_value, description, req.params.key]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Setting not found' });
    }

    const [updatedSetting] = await pool.execute(`
      SELECT 
        id, setting_key, setting_value, setting_type, 
        category, description, is_public, updated_at
      FROM system_settings 
      WHERE setting_key = ?
    `, [req.params.key]);

    res.json({
      setting: updatedSetting[0],
      message: 'Setting updated successfully'
    });

  } catch (error) {
    console.error('Setting update error:', error);
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// Add new setting
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      setting_key, setting_value, setting_type, category, description, is_public
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO system_settings 
      (setting_key, setting_value, setting_type, category, description, is_public) 
      VALUES (?, ?, ?, ?, ?, ?)
    `, [setting_key, setting_value, setting_type, category, description, is_public]);

    const [newSetting] = await pool.execute(`
      SELECT 
        id, setting_key, setting_value, setting_type, 
        category, description, is_public, updated_at
      FROM system_settings 
      WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      setting: newSetting[0],
      message: 'Setting created successfully'
    });

  } catch (error) {
    console.error('Setting creation error:', error);
    res.status(500).json({ error: 'Failed to create setting' });
  }
});

// Delete setting
router.delete('/:key', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM system_settings WHERE setting_key = ?',
      [req.params.key]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Setting not found' });
    }

    res.json({ message: 'Setting deleted successfully' });

  } catch (error) {
    console.error('Setting delete error:', error);
    res.status(500).json({ error: 'Failed to delete setting' });
  }
});

module.exports = router;
