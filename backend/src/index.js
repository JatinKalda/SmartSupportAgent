require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initDB } = require('./config/db');

const authRoutes    = require('./routes/auth');
const ticketRoutes  = require('./routes/tickets');
const userRoutes    = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 8080;

// ─── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman, server-to-server)
    if (!origin) return callback(null, true);
    
    // Normalize origin (remove trailing slash if present)
    const cleanOrigin = origin.replace(/\/$/, '');
    const cleanFrontendEnv = (process.env.FRONTEND_URL || '').replace(/\/$/, '');

    // Allow all localhost origins for development
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(cleanOrigin)) {
      return callback(null, true);
    }
    // Allow any Render.com domain (*.onrender.com)
    if (cleanOrigin.endsWith('.onrender.com') || /^https:\/\/[\w-]+\.onrender\.com$/.test(cleanOrigin)) {
      return callback(null, true);
    }
    // Allow explicitly configured frontend URL
    if (cleanFrontendEnv && cleanOrigin === cleanFrontendEnv) {
      return callback(null, true);
    }
    
    // Fallback: log warning and allow request to prevent hard 500 crashes
    console.warn(`CORS warning: Request from origin "${origin}" permitted by fallback.`);
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Authorization'],
  maxAge: 3600,
}));


// ─── Body Parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Request Logger (dev) ──────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────────
// Health check (before auth routes so it's always accessible)
app.get('/', (_req, res) => res.json({ status: 'UP', service: 'SmartSupport API' }));

app.use('/api/auth',   authRoutes);
app.use('/api/users',  userRoutes);

// Ticket routes: /api/ticket/health, /api/tickets, /api/ticket/:id
app.use('/api/ticket', ticketRoutes);   // handles /api/ticket/health, /api/ticket/:id, POST /api/ticket
app.use('/api/tickets', ticketRoutes);  // handles GET /api/tickets (list)

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`\n🚀 SmartSupport API running on http://localhost:${PORT}`);
      console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
      console.log(`   Database    : NeonDB (PostgreSQL)`);
      console.log(`   AI Engine   : Gemini 2.0 Flash\n`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
