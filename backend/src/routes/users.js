const express = require('express');
const { pool } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Middleware to restrict access to ADMIN only
function adminOnly(req, res, next) {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'Forbidden: Admin access required.' });
  }
  next();
}

router.use(adminOnly);

// ─── GET /api/users (List all users) ──────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, first_name AS "firstName", last_name AS "lastName", email, provider, enabled, role, created_at AS "createdAt"
       FROM users ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('List users error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch user accounts.' });
  }
});

// ─── PUT /api/users/:id (Update user role or enabled status) ──────────────────
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { enabled, role } = req.body;

    // Prevent administrators from disabling or changing their own account role to avoid lockouts
    if (parseInt(id, 10) === req.user.id) {
      return res.status(400).json({ success: false, message: 'Forbidden: You cannot modify your own administrative role or status.' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE id = $1', [id]);
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const updates = [];
    const params = [];
    let paramIdx = 1;

    if (enabled !== undefined) {
      updates.push(`enabled = $${paramIdx++}`);
      params.push(enabled);
    }
    if (role !== undefined) {
      updates.push(`role = $${paramIdx++}`);
      params.push(role);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update.' });
    }

    params.push(id);
    const { rows } = await pool.query(
      `UPDATE users SET ${updates.join(', ')}
       WHERE id = $${paramIdx}
       RETURNING id, first_name AS "firstName", last_name AS "lastName", email, provider, enabled, role`,
      params
    );

    res.json(rows[0]);
  } catch (err) {
    console.error('Update user error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update user account.' });
  }
});

module.exports = router;
