const express = require('express');
const { pool } = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { getAIResponse } = require('../services/gemini');
const { sendTicketCreatedEmail, sendTicketResolvedEmail } = require('../services/email');

const router = express.Router();

// ─── GET /api/ticket/health  (public) ─────────────────────────────────────────
router.get('/health', (req, res) => {
  res.json({ status: 'UP', service: 'SmartSupport API', timestamp: new Date().toISOString() });
});

// All routes below require authentication
router.use(authenticate);

// ─── GET /api/tickets ─────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const queryParams = [];

    let queryText = `
      SELECT id, customer_name AS "customerName", issue, category, priority, response, status, sentiment, summary, action_items AS "actionItems",
             fraud_risk AS "fraudRisk", fraud_reason AS "fraudReason", created_at AS "createdAt"
      FROM tickets
    `;

    const conditions = [];

    // RBAC: CUSTOMER can only see their own tickets
    if (req.user.role === 'CUSTOMER') {
      queryParams.push(req.user.id);
      conditions.push(`user_id = $${queryParams.length}`);
    }

    if (search && search.trim()) {
      queryParams.push(`%${search.toLowerCase()}%`);
      const searchIdx = queryParams.length;
      conditions.push(`(
        LOWER(customer_name) LIKE $${searchIdx}
        OR LOWER(issue)          LIKE $${searchIdx}
        OR LOWER(category)       LIKE $${searchIdx}
        OR LOWER(priority)       LIKE $${searchIdx}
        OR LOWER(status)         LIKE $${searchIdx}
      )`);
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ' ORDER BY created_at DESC';

    const { rows } = await pool.query(queryText, queryParams);
    res.json(rows);
  } catch (err) {
    console.error('Get all tickets error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch tickets.' });
  }
});

// ─── GET /api/ticket/:id ──────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT id, customer_name AS "customerName", issue, category, priority, response, status, sentiment, summary, action_items AS "actionItems",
              fraud_risk AS "fraudRisk", fraud_reason AS "fraudReason", user_id AS "userId", customer_email AS "customerEmail", created_at AS "createdAt"
       FROM tickets WHERE id = $1`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    const ticket = rows[0];

    // RBAC: CUSTOMER can only view their own tickets
    if (req.user.role === 'CUSTOMER' && ticket.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: Access denied to this ticket.' });
    }

    res.json(ticket);
  } catch (err) {
    console.error('Get ticket error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch ticket.' });
  }
});

// ─── POST /api/ticket ─────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { customerName, issue } = req.body;

    if (!customerName || !issue) {
      return res.status(400).json({ success: false, message: 'customerName and issue are required.' });
    }

    // Knowledge Base Retrieval: Search articles matching issue keywords
    const words = issue.split(/\s+/).map(w => w.replace(/[^a-zA-Z]/g, '').toLowerCase()).filter(w => w.length > 3);
    let matchedArticles = [];
    if (words.length > 0) {
      const likeConditions = words.map((_, idx) => `LOWER(title) LIKE $${idx + 1} OR LOWER(content) LIKE $${idx + 1}`);
      const likeParams = words.map(w => `%${w}%`);
      try {
        const artQuery = await pool.query(
          `SELECT title, content FROM articles WHERE ${likeConditions.join(' OR ')} LIMIT 3`,
          likeParams
        );
        matchedArticles = artQuery.rows;
      } catch (artErr) {
        console.error('KB Search error:', artErr.message);
      }
    }
    const context = matchedArticles.map(a => `[Policy Article: ${a.title}]\n${a.content}`).join('\n\n');

    // Call Gemini AI with Context
    const aiResponse = await getAIResponse(issue, context);

    // Parse category, priority, sentiment, and fraud risk from Gemini response
    let category = 'General Support';
    let priority = 'Medium';
    let sentiment = 'Neutral';
    let summary = '';
    let actionItems = '';
    let fraudRisk = 'Low';
    let fraudReason = 'Standard customer inquiry with no policy abuse signals.';

    const categoryMatch = aiResponse.match(/Category:\s*(.+)/i);
    const priorityMatch = aiResponse.match(/Priority:\s*(.+)/i);
    const sentimentMatch = aiResponse.match(/Sentiment:\s*(.+)/i);
    const fraudRiskMatch = aiResponse.match(/Fraud Risk:\s*(.+)/i);
    const fraudReasonMatch = aiResponse.match(/Fraud Reason:\s*(.+)/i);
    const summaryMatch = aiResponse.match(/Summary:\s*(.+)/i);
    const actionItemsMatch = aiResponse.match(/Action Items:\s*([\s\S]+?)(?=\n\n|\n[A-Za-z]+:|$)/i);

    if (categoryMatch) category = categoryMatch[1].trim();
    if (priorityMatch) priority = priorityMatch[1].trim().replace(/[^A-Za-z]/g, '');
    if (sentimentMatch) {
      const parsedSent = sentimentMatch[1].trim();
      const lowerSent = parsedSent.toLowerCase();
      if (lowerSent.includes('frustrated') || lowerSent.includes('angry') || lowerSent.includes('bad')) {
        sentiment = 'Frustrated';
      } else if (lowerSent.includes('satisfied') || lowerSent.includes('happy') || lowerSent.includes('good')) {
        sentiment = 'Satisfied';
      } else {
        sentiment = 'Neutral';
      }
    }
    if (fraudRiskMatch) {
      const parsedRisk = fraudRiskMatch[1].trim();
      if (parsedRisk.toLowerCase().includes('high')) fraudRisk = 'High';
      else if (parsedRisk.toLowerCase().includes('med')) fraudRisk = 'Medium';
      else fraudRisk = 'Low';
    }
    if (fraudReasonMatch) fraudReason = fraudReasonMatch[1].trim();
    if (summaryMatch) summary = summaryMatch[1].trim();
    if (actionItemsMatch) actionItems = actionItemsMatch[1].trim();

    // Normalize priority to High/Medium/Low
    const priorityLower = priority.toLowerCase();
    if (priorityLower.includes('high')) priority = 'High';
    else if (priorityLower.includes('low')) priority = 'Low';
    else priority = 'Medium';

    const userId = req.user.id;
    const customerEmail = req.user.email;

    // Insert ticket
    const { rows } = await pool.query(
      `INSERT INTO tickets (customer_name, issue, category, priority, response, status, sentiment, summary, action_items, customer_email, user_id, fraud_risk, fraud_reason)
       VALUES ($1, $2, $3, $4, $5, 'OPEN', $6, $7, $8, $9, $10, $11, $12)
       RETURNING id, customer_name AS "customerName", issue, category, priority, response, status, sentiment, summary, action_items AS "actionItems", customer_email AS "customerEmail", fraud_risk AS "fraudRisk", fraud_reason AS "fraudReason", created_at AS "createdAt"`,
      [customerName, issue, category, priority, aiResponse, sentiment, summary, actionItems, customerEmail, userId, fraudRisk, fraudReason]
    );

    const newTicket = rows[0];

    // Trigger ticket created email notification asynchronously
    if (customerEmail) {
      sendTicketCreatedEmail(customerEmail, newTicket.id, customerName, issue, aiResponse)
        .catch(err => console.error('Error triggering created email:', err.message));
    }

    res.status(201).json(newTicket);
  } catch (err) {
    console.error('Create ticket error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to create ticket.' });
  }
});

// ─── PUT /api/ticket/:id ──────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { customerName, issue, category, priority, response, status, sentiment, summary, actionItems } = req.body;

    // Check ticket exists & fetch current status/email/customer name
    const existing = await pool.query('SELECT status, customer_name, customer_email, issue FROM tickets WHERE id = $1', [id]);
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }
    const currentTicket = existing.rows[0];

    // Build dynamic update query
    const updates = [];
    const params = [];
    let paramIdx = 1;

    if (customerName !== undefined) { updates.push(`customer_name = $${paramIdx++}`); params.push(customerName); }
    if (issue !== undefined)        { updates.push(`issue = $${paramIdx++}`);          params.push(issue); }
    if (category !== undefined)     { updates.push(`category = $${paramIdx++}`);       params.push(category); }
    if (priority !== undefined)     { updates.push(`priority = $${paramIdx++}`);       params.push(priority); }
    if (response !== undefined)     { updates.push(`response = $${paramIdx++}`);       params.push(response); }
    if (status !== undefined)       { updates.push(`status = $${paramIdx++}`);         params.push(status); }
    if (sentiment !== undefined)    { updates.push(`sentiment = $${paramIdx++}`);      params.push(sentiment); }
    if (summary !== undefined)      { updates.push(`summary = $${paramIdx++}`);        params.push(summary); }
    if (actionItems !== undefined)  { updates.push(`action_items = $${paramIdx++}`);   params.push(actionItems); }

    if (!updates.length) {
      return res.status(400).json({ success: false, message: 'No fields to update.' });
    }

    params.push(id);
    const { rows } = await pool.query(
      `UPDATE tickets SET ${updates.join(', ')}
       WHERE id = $${paramIdx}
       RETURNING id, customer_name AS "customerName", issue, category, priority, response, status, sentiment, summary, action_items AS "actionItems", customer_email AS "customerEmail", created_at AS "createdAt"`,
      params
    );

    const updatedTicket = rows[0];

    // Send resolved email if status transitions to RESOLVED
    if (status === 'RESOLVED' && currentTicket.status !== 'RESOLVED' && currentTicket.customer_email) {
      sendTicketResolvedEmail(currentTicket.customer_email, id, currentTicket.customer_name, currentTicket.issue)
          .catch(err => console.error('Error triggering resolved email:', err.message));
    }

    res.json(updatedTicket);
  } catch (err) {
    console.error('Update ticket error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update ticket.' });
  }
});

// ─── DELETE /api/ticket/:id ───────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Restrict ticket deletes to ADMIN only
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden: Only administrators can delete records.' });
    }

    const result = await pool.query('DELETE FROM tickets WHERE id = $1 RETURNING id', [id]);

    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    res.json({ success: true, message: 'Ticket deleted successfully.' });
  } catch (err) {
    console.error('Delete ticket error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to delete ticket.' });
  }
});

module.exports = router;
