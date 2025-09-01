const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all FAQ items
router.get('/', authenticateToken, async (req, res) => {
  try {
    const category = req.query.category || '';
    const search = req.query.search || '';

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (category) {
      whereClause += ' AND category = ?';
      params.push(category);
    }

    if (search) {
      whereClause += ' AND (question LIKE ? OR answer LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const [faqs] = await pool.execute(`
      SELECT 
        id, question, answer, category, is_active, 
        display_order, created_at, updated_at
      FROM faq_items 
      ${whereClause}
      ORDER BY display_order, created_at
    `, params);

    res.json({ faqs });

  } catch (error) {
    console.error('FAQ fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch FAQ items' });
  }
});

// Get FAQ by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [faqs] = await pool.execute(`
      SELECT 
        id, question, answer, category, is_active, 
        display_order, created_at, updated_at
      FROM faq_items 
      WHERE id = ?
    `, [req.params.id]);

    if (faqs.length === 0) {
      return res.status(404).json({ error: 'FAQ item not found' });
    }

    res.json({ faq: faqs[0] });

  } catch (error) {
    console.error('FAQ fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch FAQ item' });
  }
});

// Add new FAQ
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      question, answer, category, is_active, display_order
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO faq_items 
      (question, answer, category, is_active, display_order) 
      VALUES (?, ?, ?, ?, ?)
    `, [question, answer, category, is_active, display_order]);

    const [newFaq] = await pool.execute(`
      SELECT 
        id, question, answer, category, is_active, 
        display_order, created_at, updated_at
      FROM faq_items 
      WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      faq: newFaq[0],
      message: 'FAQ item created successfully'
    });

  } catch (error) {
    console.error('FAQ creation error:', error);
    res.status(500).json({ error: 'Failed to create FAQ item' });
  }
});

// Update FAQ
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      question, answer, category, is_active, display_order
    } = req.body;

    const [result] = await pool.execute(`
      UPDATE faq_items 
      SET question = ?, answer = ?, category = ?, is_active = ?, display_order = ?
      WHERE id = ?
    `, [question, answer, category, is_active, display_order, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'FAQ item not found' });
    }

    const [updatedFaq] = await pool.execute(`
      SELECT 
        id, question, answer, category, is_active, 
        display_order, created_at, updated_at
      FROM faq_items 
      WHERE id = ?
    `, [req.params.id]);

    res.json({
      faq: updatedFaq[0],
      message: 'FAQ item updated successfully'
    });

  } catch (error) {
    console.error('FAQ update error:', error);
    res.status(500).json({ error: 'Failed to update FAQ item' });
  }
});

// Delete FAQ
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM faq_items WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'FAQ item not found' });
    }

    res.json({ message: 'FAQ item deleted successfully' });

  } catch (error) {
    console.error('FAQ delete error:', error);
    res.status(500).json({ error: 'Failed to delete FAQ item' });
  }
});

module.exports = router;
