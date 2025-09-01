const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all invoices
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const status = req.query.status || '';

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    // Get total count
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM invoices ${whereClause}
    `, params);

    // Get invoices
    const [invoices] = await pool.execute(`
      SELECT 
        id, invoice_number, name, phone, email, cost, 
        date, status, description, created_at
      FROM invoices 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, limit, offset]);

    res.json({
      invoices,
      pagination: {
        current: page,
        total: Math.ceil(countResult[0].total / limit),
        count: countResult[0].total,
        limit
      }
    });

  } catch (error) {
    console.error('Invoices fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Get invoice by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [invoices] = await pool.execute(`
      SELECT 
        id, invoice_number, name, phone, email, cost, 
        date, status, description, created_at
      FROM invoices 
      WHERE id = ?
    `, [req.params.id]);

    if (invoices.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json({ invoice: invoices[0] });

  } catch (error) {
    console.error('Invoice fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// Add new invoice
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      invoice_number, name, phone, email, cost, date, status, description
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO invoices 
      (invoice_number, name, phone, email, cost, date, status, description) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [invoice_number, name, phone, email, cost, date, status, description]);

    const [newInvoice] = await pool.execute(`
      SELECT 
        id, invoice_number, name, phone, email, cost, 
        date, status, description, created_at
      FROM invoices 
      WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      invoice: newInvoice[0],
      message: 'Invoice created successfully'
    });

  } catch (error) {
    console.error('Invoice creation error:', error);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Update invoice
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      invoice_number, name, phone, email, cost, date, status, description
    } = req.body;

    const [result] = await pool.execute(`
      UPDATE invoices 
      SET invoice_number = ?, name = ?, phone = ?, email = ?, 
          cost = ?, date = ?, status = ?, description = ?
      WHERE id = ?
    `, [invoice_number, name, phone, email, cost, date, status, description, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const [updatedInvoice] = await pool.execute(`
      SELECT 
        id, invoice_number, name, phone, email, cost, 
        date, status, description, created_at
      FROM invoices 
      WHERE id = ?
    `, [req.params.id]);

    res.json({
      invoice: updatedInvoice[0],
      message: 'Invoice updated successfully'
    });

  } catch (error) {
    console.error('Invoice update error:', error);
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

// Delete invoice
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM invoices WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json({ message: 'Invoice deleted successfully' });

  } catch (error) {
    console.error('Invoice delete error:', error);
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

module.exports = router;
