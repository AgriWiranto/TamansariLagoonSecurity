const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all contacts
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // Get total count
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM contacts ${whereClause}
    `, params);

    // Get contacts
    const [contacts] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, address, 
        city, zip_code, contact_type, is_active, created_at
      FROM contacts 
      ${whereClause}
      ORDER BY name
      LIMIT ? OFFSET ?
    `, [...params, limit, offset]);

    res.json({
      contacts,
      pagination: {
        current: page,
        total: Math.ceil(countResult[0].total / limit),
        count: countResult[0].total,
        limit
      }
    });

  } catch (error) {
    console.error('Contacts fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// Get contact by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [contacts] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, address, 
        city, zip_code, contact_type, is_active, created_at
      FROM contacts 
      WHERE id = ?
    `, [req.params.id]);

    if (contacts.length === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    res.json({ contact: contacts[0] });

  } catch (error) {
    console.error('Contact fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch contact' });
  }
});

// Add new contact
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name, age, email, phone, address, city, zip_code, contact_type
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO contacts 
      (name, age, email, phone, address, city, zip_code, contact_type, is_active) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `, [name, age, email, phone, address, city, zip_code, contact_type]);

    const [newContact] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, address, 
        city, zip_code, contact_type, is_active, created_at
      FROM contacts 
      WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      contact: newContact[0],
      message: 'Contact added successfully'
    });

  } catch (error) {
    console.error('Contact creation error:', error);
    res.status(500).json({ error: 'Failed to add contact' });
  }
});

// Update contact
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      name, age, email, phone, address, city, zip_code, contact_type
    } = req.body;

    const [result] = await pool.execute(`
      UPDATE contacts 
      SET name = ?, age = ?, email = ?, phone = ?, 
          address = ?, city = ?, zip_code = ?, contact_type = ?
      WHERE id = ?
    `, [name, age, email, phone, address, city, zip_code, contact_type, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    const [updatedContact] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, address, 
        city, zip_code, contact_type, is_active, created_at
      FROM contacts 
      WHERE id = ?
    `, [req.params.id]);

    res.json({
      contact: updatedContact[0],
      message: 'Contact updated successfully'
    });

  } catch (error) {
    console.error('Contact update error:', error);
    res.status(500).json({ error: 'Failed to update contact' });
  }
});

// Delete contact
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM contacts WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    res.json({ message: 'Contact deleted successfully' });

  } catch (error) {
    console.error('Contact delete error:', error);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
});

module.exports = router;
