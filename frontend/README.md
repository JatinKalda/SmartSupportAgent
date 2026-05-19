# SmartSupport - AI-Powered Customer Support Ticket System

A production-ready React frontend for managing customer support tickets with AI-powered categorization, prioritization, and response generation. Built with React 18, Vite, Tailwind CSS, and integrated with Spring Boot backend.

## 🌟 Features

### Core Functionality
- **Dashboard**: Real-time overview with statistics and recent tickets
- **Ticket Management**: Create, view, update, and delete support tickets
- **AI Integration**: Automatic ticket categorization and priority assignment
- **Status Tracking**: Real-time ticket status updates (OPEN, IN_PROGRESS, RESOLVED)
- **Analytics**: Performance metrics, resolution rates, and trend analysis
- **Search & Filter**: Advanced search and multi-filter capabilities
- **User Settings**: Customizable preferences and configuration

### UI/UX Features
- **Responsive Design**: Optimized for mobile, tablet, and desktop
- **Professional UI**: Modern SaaS-style interface with smooth animations
- **Dark Mode Support**: User preference for light/dark themes
- **Loading States**: Skeleton loaders and spinners for better UX
- **Error Handling**: Graceful error boundaries and user-friendly messages
- **Toast Notifications**: Real-time feedback for user actions
- **Accessibility**: WCAG compliant with keyboard navigation

### Technical Features
- **Type Safety**: Proper error handling and validation
- **API Integration**: Axios with interceptors for request/response handling
- **State Management**: React hooks for efficient state management
- **Performance**: Code splitting, lazy loading, and optimization
- **Security**: CORS handling, token management, and secure headers
- **Environment Variables**: Flexible configuration for different environments

## 🛠️ Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2 | UI framework |
| Vite | 5.0 | Build tool |
| Tailwind CSS | 3.4 | Styling |
| Axios | 1.6 | HTTP client |
| React Router | 6.20 | Routing |
| Lucide React | 0.294 | Icons |
| React Hot Toast | 2.4 | Notifications |

## 📋 Prerequisites

- Node.js 16+ and npm 8+
- Spring Boot backend running on `http://localhost:8080`
- MySQL database configured and running
- Git for version control

## 🚀 Quick Start

### 1. **Clone the Repository**

```bash
git clone https://github.com/yourusername/smartsupport-frontend.git
cd smartsupport-frontend
```

### 2. **Install Dependencies**

```bash
npm install
```

### 3. **Configure Environment Variables**

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8080

# App Configuration
VITE_APP_NAME=SmartSupport
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_NOTIFICATIONS=true
```

### 4. **Start Development Server**

```bash
npm run dev
```

Access the application at `http://localhost:5173`

### 5. **Build for Production**

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/              # Reusable React components
│   ├── Sidebar.jsx           # Navigation sidebar
│   ├── Navbar.jsx            # Top navigation bar
│   ├── ErrorBoundary.jsx     # Error handling wrapper
│   ├── StatsCard.jsx         # Statistics display
│   ├── TicketCard.jsx        # Ticket preview card
│   ├── TicketTable.jsx       # Tickets data table
│   ├── TicketForm.jsx        # Ticket creation form
│   ├── StatusBadge.jsx       # Status indicator
│   ├── LoadingSpinner.jsx    # Loading indicator
│   ├── SearchBar.jsx         # Search input
│   └── DeleteConfirmationModal.jsx # Confirmation dialog
├── pages/                   # Page components
│   ├── Dashboard.jsx         # Main dashboard
│   ├── CreateTicket.jsx      # New ticket creation
│   ├── AllTickets.jsx        # Tickets list page
│   ├── TicketDetails.jsx     # Single ticket view
│   ├── Analytics.jsx         # Analytics dashboard
│   └── Settings.jsx          # User settings
├── services/                # API services
│   └── api.js                # Axios configuration & API calls
├── utils/                   # Utility functions
│   └── helpers.js            # Formatting, validation helpers
├── hooks/                   # Custom React hooks (future)
├── layouts/                 # Layout components (future)
├── assets/                  # Static assets
├── App.jsx                  # Main app component
├── main.jsx                 # App entry point
└── index.css                # Global styles
```

## 🔌 Backend API Integration

### Base URL
```
http://localhost:8080
```

### Ticket Endpoints

#### Create Ticket
```http
POST /ticket
Content-Type: application/json

{
  "customerName": "John Doe",
  "issue": "Payment failed during checkout"
}

Response:
{
  "id": 1,
  "customerName": "John Doe",
  "issue": "Payment failed during checkout",
  "category": "Payment",
  "priority": "High",
  "response": "Thank you for reporting...",
  "status": "OPEN",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

#### Get All Tickets
```http
GET /tickets

Response:
[
  {
    "id": 1,
    "customerName": "John Doe",
    "issue": "Payment failed",
    "category": "Payment",
    "priority": "High",
    "response": "...",
    "status": "OPEN",
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

#### Get Single Ticket
```http
GET /ticket/{id}

Response:
{
  "id": 1,
  "customerName": "John Doe",
  ...
}
```

#### Update Ticket
```http
PUT /ticket/{id}
Content-Type: application/json

{
  "status": "IN_PROGRESS"
}

Response:
{
  "id": 1,
  ...
  "status": "IN_PROGRESS"
}
```

#### Delete Ticket
```http
DELETE /ticket/{id}

Response:
{
  "message": "Ticket deleted successfully"
}
```

## 🛡️ Error Handling

The application includes comprehensive error handling:

1. **API Errors**: Automatic retry logic and user-friendly messages
2. **Network Errors**: Connection timeout and offline detection
3. **Component Errors**: Error boundary catches and displays errors
4. **Validation Errors**: Form validation with clear feedback
5. **Server Errors**: Appropriate HTTP status code handling

### Error Response Format

```javascript
{
  message: "User-friendly error message",
  status: 400,
  data: { /* Server error data */ },
  originalError: { /* Original error object */ }
}
```

## 🎨 Customization

### Theme Colors

Edit `tailwind.config.js` to customize colors:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        50: '#eff6ff',
        600: '#2563eb',
        700: '#1d4ed8',
        // ... more colors
      },
    },
  },
}
```

### API Configuration

Update `.env` file for different environments:

```bash
# Development
VITE_API_BASE_URL=http://localhost:8080

# Production
VITE_API_BASE_URL=https://api.smartsupport.com
```

## 📊 Backend Integration Checklist

- [ ] Spring Boot backend running on correct port
- [ ] CORS enabled in Spring Boot (`@CrossOrigin` annotations)
- [ ] MySQL database configured and connected
- [ ] All API endpoints implemented and tested
- [ ] Request/response formats match expectations
- [ ] Status field properly managed in Ticket entity
- [ ] Database migrations completed
- [ ] Authentication implemented (if needed)

## 🧪 Testing

### API Testing with cURL

```bash
# Create ticket
curl -X POST http://localhost:8080/ticket \
  -H "Content-Type: application/json" \
  -d '{"customerName":"John","issue":"Payment failed"}'

# Get all tickets
curl http://localhost:8080/tickets

# Get ticket by ID
curl http://localhost:8080/ticket/1

# Update ticket
curl -X PUT http://localhost:8080/ticket/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS"}'

# Delete ticket
curl -X DELETE http://localhost:8080/ticket/1
```

### Browser DevTools

1. Open Developer Tools (F12)
2. Go to Network tab
3. Monitor API requests and responses
4. Check Console for errors

## 🚀 Deployment

### Deployment Platforms

#### Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

#### Netlify

```bash
# Build
npm run build

# Deploy dist folder to Netlify
```

#### Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

Build and run:

```bash
docker build -t smartsupport-frontend .
docker run -p 5173:5173 smartsupport-frontend
```

#### AWS S3 + CloudFront

```bash
# Build
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

### Environment Setup for Production

Create `.env.production`:

```env
VITE_API_BASE_URL=https://api.yourdomain.com
VITE_APP_NAME=SmartSupport
VITE_ENABLE_ANALYTICS=true
```

### Performance Optimization

- Code splitting is enabled automatically by Vite
- Images are optimized using modern formats
- CSS is minified and purged of unused styles
- JavaScript is minified and tree-shaken
- Dependencies are analyzed for size optimization

View bundle analysis:

```bash
npm run build -- --analyze
```

## 🔒 Security Best Practices

1. **API Base URL**: Use environment variables, never hardcode URLs
2. **Token Management**: Store tokens in httpOnly cookies when possible
3. **CORS Configuration**: Only allow trusted origins
4. **Input Validation**: Validate all user inputs on frontend and backend
5. **Error Messages**: Don't expose sensitive information in error messages
6. **HTTPS**: Always use HTTPS in production
7. **Dependencies**: Regularly update dependencies for security patches

## 📱 Responsive Design

The application is fully responsive:

- **Mobile** (< 768px): Single column, optimized touch targets
- **Tablet** (768px - 1024px): Two columns, adjusted spacing
- **Desktop** (> 1024px): Full layout with sidebar

Test responsiveness:

```bash
# Open Chrome DevTools
# Press Ctrl+Shift+M (Cmd+Shift+M on Mac)
# Test different devices
```

## 🐛 Troubleshooting

### Issue: API Connection Error

**Solution:**
1. Verify Spring Boot backend is running: `http://localhost:8080`
2. Check CORS is enabled in Spring Boot
3. Verify `VITE_API_BASE_URL` in `.env`
4. Check network tab in DevTools

### Issue: Build Fails

**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: Tailwind Styles Not Applied

**Solution:**
```bash
# Rebuild Tailwind
npm run dev

# Clear cache
rm -rf .vite
npm run dev
```

### Issue: 404 Errors After Deployment

**Solution:** Configure your server to redirect all routes to `index.html`

#### Vercel: Auto-configured
#### Netlify: Add `_redirects` file
```
/*  /index.html  200
```

#### Apache `.htaccess`
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

## 📚 Documentation

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [React Router Documentation](https://reactrouter.com)
- [Axios Documentation](https://axios-http.com)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## 🙋 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact: support@smartsupport.ai
- Documentation: [docs.smartsupport.ai](https://docs.smartsupport.ai)

## 🎉 Acknowledgments

Built with modern web technologies and best practices. Thanks to the React, Vite, and Tailwind CSS communities.

---

**Made with ❤️ for better customer support**

Latest Update: January 2024  
Version: 1.0.0

