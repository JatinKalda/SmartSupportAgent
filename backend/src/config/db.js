const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err.message);
});

/**
 * Initialize database tables (run once on startup)
 */
async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        first_name  VARCHAR(100)  NOT NULL,
        last_name   VARCHAR(100)  NOT NULL,
        email       VARCHAR(255)  UNIQUE NOT NULL,
        password    VARCHAR(255)  NOT NULL,
        provider    VARCHAR(50)   DEFAULT 'LOCAL',
        enabled     BOOLEAN       DEFAULT TRUE,
        role        VARCHAR(50)   DEFAULT 'CUSTOMER',
        created_at  TIMESTAMP     DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id             SERIAL PRIMARY KEY,
        customer_name  VARCHAR(255),
        issue          TEXT,
        category       VARCHAR(100),
        priority       VARCHAR(50)   DEFAULT 'MEDIUM',
        response       TEXT,
        status         VARCHAR(50)   DEFAULT 'OPEN',
        sentiment      VARCHAR(50)   DEFAULT 'Neutral',
        summary        TEXT,
        action_items   TEXT,
        customer_email VARCHAR(255),
        user_id        INTEGER,
        created_at     TIMESTAMP     DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id         SERIAL PRIMARY KEY,
        title      VARCHAR(255)  NOT NULL,
        content    TEXT          NOT NULL,
        created_at TIMESTAMP     DEFAULT NOW()
      );
    `);

    // Schema Migrations: Add new columns if they do not exist
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'CUSTOMER';
    `);
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_code VARCHAR(10);
    `);
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expires_at TIMESTAMP;
    `);
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255);
    `);
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires_at TIMESTAMP;
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS sentiment VARCHAR(50) DEFAULT 'Neutral';
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS summary TEXT;
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS action_items TEXT;
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS fraud_risk VARCHAR(50) DEFAULT 'Low';
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS fraud_reason TEXT DEFAULT 'No suspicious activity detected';
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS customer_email VARCHAR(255);
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS user_id INTEGER;
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS slack_channel VARCHAR(100);
    `);
    await client.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS slack_thread_ts VARCHAR(100);
    `);

    // Ensure admin@example.com is set to ADMIN
    await client.query(`
      UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
    `);

    // Ensure jatin.22420321@viit.ac.in is set to ADMIN
    await client.query(`
      UPDATE users SET role = 'ADMIN' WHERE email = 'jatin.22420321@viit.ac.in';
    `);

    // Seed default FAQ articles if none exist
    const articlesCount = await client.query('SELECT COUNT(*) FROM articles');
    if (parseInt(articlesCount.rows[0].count, 10) === 0) {
      await client.query(`
        INSERT INTO articles (title, content) VALUES
        ('Return Policy', 'Our store offers a 30-day return policy for all items. Products must be returned in their original packaging, unused, and with all tags intact. Refunds are processed back to the original payment method within 5-7 business days of receipt at our warehouse. Sale items and gift cards are non-refundable.'),
        ('Shipping & Delivery', 'Standard shipping takes 3-5 business days, while express shipping takes 1-2 business days. Shipping is free for orders over $50. Once an order is shipped, a tracking link will be emailed to you. If your package is delayed, please check the tracking link or contact our courier support before raising a ticket.'),
        ('Refund Processing Time', 'Refunds typically take 5-7 business days to appear on your bank statement after we receive and inspect the returned items. If you do not see the refund within 10 days, please contact your credit card provider or bank. Double charges are refunded immediately upon transaction validation.'),
        ('Account & Password Reset', 'To reset your passcode, click on the "Forgot Password" link on the login page and enter your registered email. A reset link will be sent to you within a few minutes. If you do not receive the email, please check your spam folder or ensure your account is not disabled.')
      `);
      console.log('✅ Seeded default FAQ articles');
    }

    console.log('✅ Database tables ready');
  } catch (err) {
    console.error('❌ Failed to initialize database tables:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, initDB };
