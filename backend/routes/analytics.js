const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get analytics data
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    const period = req.query.period || '30d';
    
    let timeFilter = '';
    switch (period) {
      case '7d':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        break;
      case '30d':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
        break;
      case '90d':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)';
        break;
      case '1y':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)';
        break;
      default:
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
    }

    // Get user analytics
    const [userStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_users,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_users,
        SUM(CASE WHEN role = 'manager' THEN 1 ELSE 0 END) as manager_users,
        SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as regular_users
      FROM users ${timeFilter}
    `);

    // Get transaction analytics
    const [transactionStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_transactions,
        SUM(amount) as total_amount,
        AVG(amount) as avg_amount,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
      FROM transactions ${timeFilter}
    `);

    // Get invoice analytics
    const [invoiceStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_invoices,
        SUM(total_amount) as total_invoice_amount,
        SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount,
        SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END) as pending_amount,
        SUM(CASE WHEN status = 'overdue' THEN total_amount ELSE 0 END) as overdue_amount
      FROM invoices ${timeFilter}
    `);

    // Get CCTV analytics
    const [cctvStats] = await pool.execute(`
      SELECT 
        COUNT(DISTINCT c.id) as total_cameras,
        SUM(CASE WHEN c.status = 'active' THEN 1 ELSE 0 END) as active_cameras,
        0 as total_detections
      FROM cctv_cameras c
    `);

    res.json({
      period,
      userStats: userStats[0],
      transactionStats: transactionStats[0],
      invoiceStats: invoiceStats[0],
      cctvStats: cctvStats[0]
    });

  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics overview' });
  }
});

// Get chart data for analytics
router.get('/charts', authenticateToken, async (req, res) => {
  try {
    const type = req.query.type || 'revenue';
    const period = req.query.period || '30d';
    
    let timeFilter = '';
    let groupBy = '';
    
    switch (period) {
      case '7d':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        groupBy = 'DATE(created_at)';
        break;
      case '30d':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
        groupBy = 'DATE(created_at)';
        break;
      case '90d':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)';
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m-%d")';
        break;
      case '1y':
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)';
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
        break;
      default:
        timeFilter = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
        groupBy = 'DATE(created_at)';
    }

    let chartData = [];

    switch (type) {
      case 'revenue':
        const [revenueData] = await pool.execute(`
          SELECT 
            ${groupBy} as date,
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
            SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as net
          FROM transactions 
          ${timeFilter}
          GROUP BY ${groupBy}
          ORDER BY date
        `);
        chartData = revenueData;
        break;

      case 'users':
        const [userData] = await pool.execute(`
          SELECT 
            ${groupBy} as date,
            COUNT(*) as new_users,
            SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_users,
            SUM(CASE WHEN role = 'manager' THEN 1 ELSE 0 END) as manager_users,
            SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as regular_users
          FROM users 
          ${timeFilter}
          GROUP BY ${groupBy}
          ORDER BY date
        `);
        chartData = userData;
        break;

      case 'invoices':
        const [invoiceData] = await pool.execute(`
          SELECT 
            ${groupBy} as date,
            COUNT(*) as total_invoices,
            SUM(total_amount) as total_amount,
            SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_invoices,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_invoices
          FROM invoices 
          ${timeFilter}
          GROUP BY ${groupBy}
          ORDER BY date
        `);
        chartData = invoiceData;
        break;



      default:
        return res.status(400).json({ error: 'Invalid chart type' });
    }

    res.json({
      type,
      period,
      data: chartData
    });

  } catch (error) {
    console.error('Analytics charts error:', error);
    res.status(500).json({ error: 'Failed to fetch chart data' });
  }
});

module.exports = router;
