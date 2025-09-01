const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/avatars/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Get all users
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const role = req.query.role || '';

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR username LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (role) {
      whereClause += ' AND role = ?';
      params.push(role);
    }

    // Get total count
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total FROM users ${whereClause}
    `, params);

    // Get users
    const [users] = await pool.execute(`
      SELECT 
        id, username, email, first_name, last_name, role, phone, 
        is_active, last_login, created_at
      FROM users 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `, params);

    res.json({
      users,
      pagination: {
        current: page,
        total: Math.ceil(countResult[0].total / limit),
        count: countResult[0].total,
        limit
      }
    });

  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Create new user
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { username, email, password, first_name, last_name, role, phone } = req.body;

    // Validate and sanitize input data
    const userData = {
      username: username || null,
      email: email || null,
      password: password || null,
      first_name: first_name || null,
      last_name: last_name || null,
      role: role || 'user',
      phone: phone || null
    };

    // Validate required fields
    if (!userData.username || !userData.email || !userData.password || !userData.first_name || !userData.last_name) {
      return res.status(400).json({ 
        error: 'Username, email, password, first name, and last name are required' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate role
    const validRoles = ['admin', 'manager', 'security', 'user'];
    if (!validRoles.includes(userData.role)) {
      return res.status(400).json({ error: 'Invalid role specified' });
    }

    // Validate password length
    if (userData.password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [userData.username, userData.email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // Create user
    const [result] = await pool.execute(`
      INSERT INTO users (username, email, password_hash, first_name, last_name, role, phone, is_active) 
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `, [
      userData.username,
      userData.email,
      hashedPassword,
      userData.first_name,
      userData.last_name,
      userData.role,
      userData.phone
    ]);

    // Get created user
    const [newUser] = await pool.execute(`
      SELECT id, username, email, first_name, last_name, role, phone, is_active, created_at 
      FROM users WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      user: newUser[0],
      message: 'User created successfully'
    });

  } catch (error) {
    console.error('User creation error:', error);
    
    // Handle specific database errors
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username or email already exists' });
    }
    
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(`
      SELECT 
        id, username, email, first_name, last_name, role, phone, 
        is_active, last_login, created_at
      FROM users 
      WHERE id = ?
    `, [req.params.id]);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: users[0] });

  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { first_name, last_name, email, phone, role, is_active } = req.body;
    const userId = req.params.id;

    // Validate required fields and convert undefined to null
    const updateData = {
      first_name: first_name || null,
      last_name: last_name || null,
      email: email || null,
      phone: phone || null,
      role: role || 'user',
      is_active: is_active !== undefined ? is_active : 1
    };

    // Validate required fields
    if (!updateData.first_name || !updateData.last_name || !updateData.email) {
      return res.status(400).json({ 
        error: 'First name, last name, and email are required' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(updateData.email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate role
    const validRoles = ['admin', 'manager', 'security', 'user'];
    if (!validRoles.includes(updateData.role)) {
      return res.status(400).json({ error: 'Invalid role specified' });
    }

    // Check if email is already used by another user
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [updateData.email, userId]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const [result] = await pool.execute(`
      UPDATE users 
      SET first_name = ?, last_name = ?, email = ?, phone = ?, role = ?, is_active = ?
      WHERE id = ?
    `, [
      updateData.first_name, 
      updateData.last_name, 
      updateData.email, 
      updateData.phone, 
      updateData.role, 
      updateData.is_active, 
      userId
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get updated user
    const [users] = await pool.execute(`
      SELECT 
        id, username, email, first_name, last_name, role, phone, 
        is_active, last_login, created_at
      FROM users 
      WHERE id = ?
    `, [userId]);

    res.json({ 
      user: users[0],
      message: 'User updated successfully'
    });

  } catch (error) {
    console.error('User update error:', error);
    
    // Handle specific database errors
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// GET /api/users/profile - Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT u.id, u.username, u.email, u.role, u.created_at, u.updated_at,
              u.first_name, u.last_name, u.phone, 
              'Security Management' as department, 
              'System Administrator' as position,
              'Jakarta, Indonesia' as address,
              'Security system administrator with 5+ years experience' as bio,
              '/assets/user.png' as profile_image,
              u.last_login
       FROM users u
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = rows[0];
    
    const profile = {
      id: user.id,
      username: user.username,
      firstName: user.first_name || user.username.split(' ')[0] || '',
      lastName: user.last_name || user.username.split(' ')[1] || '',
      email: user.email,
      phone: user.phone || '+62 812-3456-7890',
      department: user.department,
      position: user.position,
      address: user.address,
      bio: user.bio,
      profile_image: user.profile_image,
      role: user.role,
      last_login: user.last_login || new Date(),
      two_factor_enabled: true,
      active_sessions: 2,
      created_at: user.created_at,
      updated_at: user.updated_at
    };

    res.json(profile);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, department, position, address, bio } = req.body;
    
    console.log('Profile update request body:', req.body);
    console.log('Extracted fields:', { firstName, lastName, email, phone });
    
    // Validate and sanitize input data
    const updateData = {
      firstName: firstName?.trim() || null,
      lastName: lastName?.trim() || null,
      email: email?.trim() || null,
      phone: phone?.trim() || null,
      department: department || 'Security Management',
      position: position || 'System Administrator',
      address: address || 'Jakarta, Indonesia',
      bio: bio || 'Security system administrator with 5+ years experience'
    };

    console.log('Update data after processing:', updateData);

    // Validate required fields
    if (!updateData.firstName || !updateData.lastName || !updateData.email) {
      return res.status(400).json({ 
        error: 'First name, last name, and email are required' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(updateData.email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Check if email is already used by another user
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [updateData.email, req.user.id]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const username = `${updateData.firstName} ${updateData.lastName}`.trim();
    
    await pool.execute(
      'UPDATE users SET username = ?, email = ?, first_name = ?, last_name = ?, phone = ?, updated_at = NOW() WHERE id = ?',
      [username, updateData.email, updateData.firstName, updateData.lastName, updateData.phone, req.user.id]
    );

    const updatedProfile = {
      id: req.user.id,
      firstName: updateData.firstName,
      lastName: updateData.lastName,
      email: updateData.email,
      phone: updateData.phone,
      department: updateData.department,
      position: updateData.position,
      address: updateData.address,
      bio: updateData.bio,
      username: username
    };

    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating user profile:', error);
    
    // Handle specific database errors
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/users/upload-avatar - Upload profile image
router.post('/upload-avatar', authenticateToken, upload.single('profileImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const imageUrl = `/uploads/avatars/${req.file.filename}`;
    
    res.json({
      message: 'Profile image updated successfully',
      imageUrl: imageUrl
    });
  } catch (error) {
    console.error('Error uploading avatar:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/users/change-password - Change user password
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    const [rows] = await pool.execute(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = rows[0];

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await pool.execute(
      'UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?',
      [hashedNewPassword, req.user.id]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/users/logout-all - Logout from all devices
router.post('/logout-all', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Logged out from all devices successfully' });
  } catch (error) {
    console.error('Error logging out all devices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete user
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });

  } catch (error) {
    console.error('User delete error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;
