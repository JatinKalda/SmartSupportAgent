Mock backend for Smartsupport frontend.

Run:

```powershell
cd backend
npm install express cors
npm start
```

The API listens on port 8080 and exposes:
- GET /api/tickets
- GET /api/ticket/:id
- POST /api/ticket
- PUT /api/ticket/:id
- DELETE /api/ticket/:id
