const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/db');
const axios = require('axios');
const { sendOtpEmail, sendResetPasswordEmail } = require('../services/email');

const router = express.Router();

// ─── Helper: generate JWT ──────────────────────────────────────────────────────
function generateToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// ─── POST /api/auth/signup ─────────────────────────────────────────────────────
router.post(
  '/signup',
  [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { firstName, lastName, email, password } = req.body;

    try {
      // Check if email already exists
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ success: false, message: 'Email address already in use.' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Insert user
      const { rows } = await pool.query(
        `INSERT INTO users (first_name, last_name, email, password, provider, enabled)
         VALUES ($1, $2, $3, $4, 'LOCAL', TRUE)
         RETURNING id, first_name, last_name, email, role`,
        [firstName, lastName, email, hashedPassword]
      );

      const user = rows[0];
      const token = generateToken(user.id);

      return res.status(201).json({
        success: true,
        message: 'User registered successfully.',
        accessToken: token,
        user: {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          role: user.role || 'CUSTOMER',
        },
      });
    } catch (err) {
      console.error('Signup error:', err.message);
      res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
  }
);

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    try {
      const { rows } = await pool.query(
        'SELECT id, first_name, last_name, email, password, enabled, role FROM users WHERE email = $1',
        [email]
      );

      if (!rows.length) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const user = rows[0];

      if (!user.enabled) {
        return res.status(403).json({ success: false, message: 'Account is disabled. Contact support.' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      // Generate 6-digit OTP code and expiration (10 mins)
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await pool.query(
        'UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE id = $3',
        [otpCode, expiresAt, user.id]
      );

      // Trigger OTP email dispatch asynchronously in background (instant HTTP response)
      sendOtpEmail(user.email, otpCode).catch((emailErr) => {
        console.error('⚠️ OTP email dispatch background error:', emailErr.message);
      });

      return res.json({
        success: true,
        requireOtp: true,
        message: 'OTP verification code sent to your email address.',
        email: user.email,
      });
    } catch (err) {
      console.error('Login error:', err.message);
      res.status(500).json({ success: false, message: 'Server error during login.' });
    }
  }
);

// ─── POST /api/auth/verify-otp ──────────────────────────────────────────────────
router.post(
  '/verify-otp',
  [
    body('email').isEmail().withMessage('Please provide a valid email.'),
    body('otpCode').isLength({ min: 6, max: 6 }).withMessage('OTP must be a 6-digit code.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { email, otpCode } = req.body;

    try {
      const { rows } = await pool.query(
        'SELECT id, first_name, last_name, email, enabled, role, otp_code, otp_expires_at FROM users WHERE email = $1',
        [email]
      );

      if (!rows.length) {
        return res.status(400).json({ success: false, message: 'User account not found.' });
      }

      const user = rows[0];

      if (!user.otp_code || user.otp_code !== otpCode) {
        return res.status(400).json({ success: false, message: 'Invalid OTP verification code.' });
      }

      if (new Date(user.otp_expires_at) < new Date()) {
        return res.status(400).json({ success: false, message: 'OTP verification code has expired. Please try again.' });
      }

      // Clear OTP
      await pool.query('UPDATE users SET otp_code = NULL, otp_expires_at = NULL WHERE id = $1', [user.id]);

      const token = generateToken(user.id);

      return res.json({
        success: true,
        message: 'Verification successful. Welcome!',
        accessToken: token,
        tokenType: 'Bearer',
        user: {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      console.error('Verify OTP error:', err.message);
      res.status(500).json({ success: false, message: 'Server error during OTP verification.' });
    }
  }
);

// ─── POST /api/auth/resend-otp ──────────────────────────────────────────────────
router.post('/resend-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address is required.' });
  }

  try {
    const { rows } = await pool.query('SELECT id, email FROM users WHERE email = $1', [email]);
    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'User account not found.' });
    }

    const user = rows[0];
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query(
      'UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE id = $3',
      [otpCode, expiresAt, user.id]
    );

    await sendOtpEmail(user.email, otpCode);

    return res.json({
      success: true,
      message: 'New OTP code sent to your email address.',
    });
  } catch (err) {
    console.error('Resend OTP error:', err.message);
    res.status(500).json({ success: false, message: 'Server error resending OTP code.' });
  }
});

// ─── POST /api/auth/google ─────────────────────────────────────────────────────
router.post('/google', async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ success: false, message: 'Google credential ID token is required.' });
  }

  try {
    // 1. Verify token by calling Google's OAuth2 tokeninfo endpoint
    const { data: googleUser } = await axios.get(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`
    );

    // 2. Validate audience match if client ID is set
    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    if (expectedClientId && googleUser.aud !== expectedClientId) {
      return res.status(400).json({ success: false, message: 'Invalid token audience.' });
    }

    const { email, given_name, family_name } = googleUser;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Google token does not contain email.' });
    }

    // 3. Check if user already exists
    let user;
    const { rows } = await pool.query(
      'SELECT id, first_name, last_name, email, enabled, provider, role FROM users WHERE email = $1',
      [email]
    );

    if (rows.length > 0) {
      user = rows[0];
      if (!user.enabled) {
        return res.status(403).json({ success: false, message: 'Account is disabled. Contact support.' });
      }

      // Hardcode admin rule for jatin.22420321@viit.ac.in
      if (email.toLowerCase() === 'jatin.22420321@viit.ac.in' && user.role !== 'ADMIN') {
        await pool.query("UPDATE users SET role = 'ADMIN' WHERE id = $1", [user.id]);
        user.role = 'ADMIN';
      }

      // If user signed up locally but is now logging in with Google, we update their provider
      if (user.provider !== 'GOOGLE') {
        await pool.query('UPDATE users SET provider = $1 WHERE id = $2', ['GOOGLE', user.id]);
        user.provider = 'GOOGLE';
      }
    } else {
      // 4. Create new user with Google provider
      const dummyPassword = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const hashedPassword = await bcrypt.hash(dummyPassword, 12);
      const defaultRole = (email.toLowerCase() === 'jatin.22420321@viit.ac.in') ? 'ADMIN' : 'CUSTOMER';
      
      const insertResult = await pool.query(
        `INSERT INTO users (first_name, last_name, email, password, provider, enabled, role)
         VALUES ($1, $2, $3, $4, 'GOOGLE', TRUE, $5)
         RETURNING id, first_name, last_name, email, provider, role`,
        [given_name || 'Google', family_name || 'User', email, hashedPassword, defaultRole]
      );
      user = insertResult.rows[0];
    }

    // 5. Generate our standard JWT access token
    const token = generateToken(user.id);

    return res.json({
      success: true,
      message: 'Login successful via Google.',
      accessToken: token,
      tokenType: 'Bearer',
      user: {
        id: user.id,
        firstName: user.first_name || user.firstName,
        lastName: user.last_name || user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Google OAuth error:', err.message);
    res.status(500).json({ success: false, message: 'Google authentication failed. Please try again.' });
  }
});

// ─── POST /api/auth/forgot-password ───────────────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address is required.' });
  }

  try {
    const { rows } = await pool.query('SELECT id, email FROM users WHERE email = $1', [email]);
    if (!rows.length) {
      return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
    }

    const user = rows[0];
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      'UPDATE users SET reset_token = $1, reset_token_expires_at = $2 WHERE id = $3',
      [resetToken, expiresAt, user.id]
    );

    // Send reset email via Gmail SMTP
    await sendResetPasswordEmail(user.email, resetToken);

    return res.json({ success: true, message: 'Password reset link and security code sent to your email.' });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.status(500).json({ success: false, message: 'Server error processing password reset.' });
  }
});

// ─── POST /api/auth/reset-password ────────────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  const { email, token, password } = req.body;
  if (!token || !password) {
    return res.status(400).json({ success: false, message: 'Security token and new password are required.' });
  }

  try {
    let user;
    if (email) {
      const { rows } = await pool.query(
        'SELECT id, reset_token, reset_token_expires_at FROM users WHERE email = $1',
        [email]
      );
      if (rows.length) user = rows[0];
    } else {
      const { rows } = await pool.query(
        'SELECT id, reset_token, reset_token_expires_at FROM users WHERE reset_token = $1',
        [token]
      );
      if (rows.length) user = rows[0];
    }

    if (!user || !user.reset_token || user.reset_token !== token) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
    }

    if (new Date(user.reset_token_expires_at) < new Date()) {
      return res.status(400).json({ success: false, message: 'Password reset token has expired. Please request a new link.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      'UPDATE users SET password = $1, reset_token = NULL, reset_token_expires_at = NULL WHERE id = $2',
      [hashedPassword, user.id]
    );

    return res.json({ success: true, message: 'Password has been reset successfully. You may now log in.' });
  } catch (err) {
    console.error('Reset password error:', err.message);
    res.status(500).json({ success: false, message: 'Server error updating password.' });
  }
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
const { authenticate } = require('../middleware/auth');

router.get('/me', authenticate, async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      firstName: req.user.first_name,
      lastName: req.user.last_name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

module.exports = router;
