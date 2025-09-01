const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all team members
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [teamMembers] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, position, 
        department, is_active, hire_date, created_at
      FROM team_members 
      ORDER BY department, position, name
    `);

    res.json({ teamMembers });

  } catch (error) {
    console.error('Team fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
});

// Get team member by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [teamMembers] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, position, 
        department, is_active, hire_date, created_at
      FROM team_members 
      WHERE id = ?
    `, [req.params.id]);

    if (teamMembers.length === 0) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    res.json({ teamMember: teamMembers[0] });

  } catch (error) {
    console.error('Team member fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch team member' });
  }
});

// Add new team member
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name, age, email, phone, position, department, hire_date
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO team_members 
      (name, age, email, phone, position, department, hire_date, is_active) 
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `, [name, age, email, phone, position, department, hire_date]);

    const [newTeamMember] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, position, 
        department, is_active, hire_date, created_at
      FROM team_members 
      WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      teamMember: newTeamMember[0],
      message: 'Team member added successfully'
    });

  } catch (error) {
    console.error('Team member creation error:', error);
    res.status(500).json({ error: 'Failed to add team member' });
  }
});

// Update team member
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      name, age, email, phone, position, department, is_active, hire_date
    } = req.body;

    const [result] = await pool.execute(`
      UPDATE team_members 
      SET name = ?, age = ?, email = ?, phone = ?, 
          position = ?, department = ?, is_active = ?, hire_date = ?
      WHERE id = ?
    `, [name, age, email, phone, position, department, is_active, hire_date, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    const [updatedTeamMember] = await pool.execute(`
      SELECT 
        id, name, age, email, phone, position, 
        department, is_active, hire_date, created_at
      FROM team_members 
      WHERE id = ?
    `, [req.params.id]);

    res.json({
      teamMember: updatedTeamMember[0],
      message: 'Team member updated successfully'
    });

  } catch (error) {
    console.error('Team member update error:', error);
    res.status(500).json({ error: 'Failed to update team member' });
  }
});

// Delete team member
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM team_members WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    res.json({ message: 'Team member deleted successfully' });

  } catch (error) {
    console.error('Team member delete error:', error);
    res.status(500).json({ error: 'Failed to delete team member' });
  }
});

module.exports = router;
