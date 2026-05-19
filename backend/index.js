const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({ origin: ['http://localhost:5176', 'http://127.0.0.1:5176', 'http://localhost:5177', 'http://127.0.0.1:5177'] }));
app.use(express.json());

let nextId = 3;
const tickets = [
  { id: 1, title: 'Login issue', description: 'Cannot login with SSO', status: 'OPEN' },
  { id: 2, title: 'Page error', description: 'Dashboard throws 500', status: 'IN_PROGRESS' },
];

app.get('/api/tickets', (req, res) => {
  const { search } = req.query;
  if (search) {
    const q = search.toLowerCase();
    return res.json(tickets.filter(t => t.title.toLowerCase().includes(q) || (t.description||'').toLowerCase().includes(q)));
  }
  res.json(tickets);
});

app.get('/api/ticket/:id', (req, res) => {
  const t = tickets.find(t => t.id === parseInt(req.params.id));
  if (!t) return res.status(404).json({ message: 'Ticket not found' });
  res.json(t);
});

app.post('/api/ticket', (req, res) => {
  const data = req.body;
  const ticket = { id: nextId++, status: 'OPEN', ...data };
  tickets.push(ticket);
  res.status(201).json(ticket);
});

app.put('/api/ticket/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const idx = tickets.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Ticket not found' });
  tickets[idx] = { ...tickets[idx], ...req.body };
  res.json(tickets[idx]);
});

app.delete('/api/ticket/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const idx = tickets.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Ticket not found' });
  const removed = tickets.splice(idx, 1);
  res.json({ success: true, ticket: removed[0] });
});

app.listen(PORT, () => console.log(`Mock backend listening on http://localhost:${PORT}`));
