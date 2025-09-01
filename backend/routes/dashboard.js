const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const [stats] = await pool.execute(`
      SELECT 
        id,
        stat_type,
        title,
        value,
        subtitle,
        progress,
        increase_percentage,
        icon_name,
        date_recorded,
        created_at
      FROM dashboard_stats 
      ORDER BY stat_type, created_at DESC
    `);

    // Group stats by stat_type
    const groupedStats = stats.reduce((acc, stat) => {
      if (!acc[stat.stat_type]) {
        acc[stat.stat_type] = [];
      }
      acc[stat.stat_type].push(stat);
      return acc;
    }, {});

    res.json({
      success: true,
      stats: groupedStats,
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch dashboard statistics' 
    });
  }
});

// Get recent transactions
router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const [transactions] = await pool.execute(`
      SELECT 
        t.id,
        t.transaction_id,
        t.amount,
        t.type,
        t.category,
        t.description,
        t.status,
        t.created_at,
        u.first_name,
        u.last_name
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
      LIMIT ?
    `, [limit]);

    res.json({ transactions });

  } catch (error) {
    console.error('Dashboard transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Get recent activity
router.get('/activity', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    
    const [activities] = await pool.execute(`
      SELECT 
        al.id,
        al.action,
        al.table_name,
        al.record_id,
        al.old_values,
        al.new_values,
        al.created_at,
        u.first_name,
        u.last_name
      FROM activity_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC
      LIMIT ?
    `, [limit]);

    res.json({ activities });

  } catch (error) {
    console.error('Dashboard activity error:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

// Get chart data
router.get('/charts/:type', authenticateToken, async (req, res) => {
  try {
    const { type } = req.params;
    const period = req.query.period || '7days';

    let dateFilter = '';
    switch (period) {
      case '24hours':
        dateFilter = 'AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)';
        break;
      case '7days':
        dateFilter = 'AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        break;
      case '30days':
        dateFilter = 'AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
        break;
      case '90days':
        dateFilter = 'AND created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)';
        break;
    }

    const [chartData] = await pool.execute(`
      SELECT 
        chart_type,
        data_point,
        data_value,
        label,
        category,
        created_at
      FROM chart_data 
      WHERE chart_type = ? ${dateFilter}
      ORDER BY created_at DESC
    `, [type]);

    res.json({ 
      chartData,
      type,
      period
    });

  } catch (error) {
    console.error('Chart data error:', error);
    res.status(500).json({ error: 'Failed to fetch chart data' });
  }
});

module.exports = router;
