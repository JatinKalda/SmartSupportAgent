const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * JWT authentication middleware.
 * Reads the Bearer token from the Authorization header,
 * verifies it, fetches the user, and attaches it to req.user.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided. Authorization denied.' });
    }

    const token = authHeader.substring(7);

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
      }
      return res.status(401).json({ success: false, message: 'Invalid token. Authorization denied.' });
    }

    // Fetch user from DB to ensure they still exist and are enabled
    const { rows } = await pool.query(
      'SELECT id, first_name, last_name, email, enabled, role FROM users WHERE id = $1',
      [decoded.id]
    );

    if (!rows.length || !rows[0].enabled) {
      return res.status(401).json({ success: false, message: 'User account not found or disabled.' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    res.status(500).json({ success: false, message: 'Server error during authentication.' });
  }
}

module.exports = { authenticate };
