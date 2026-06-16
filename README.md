# SmartSupport - AI-Powered Customer Support System

Complete production-ready AI customer support ticketing system with Docker orchestration.

## 🚀 Project Architecture

```
smartsupport/
├── frontend/                 # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API integration
│   │   ├── hooks/            # Custom React hooks
│   │   └── utils/            # Helper functions
│   ├── Dockerfile            # Frontend build container
│   └── nginx.conf            # Production web server config
├── src/main/java/            # Spring Boot backend
│   ├── controller/           # REST API controllers
│   ├── entity/               # Database entities
│   ├── repository/           # Data persistence layer
│   └── service/              # Business logic
├── Dockerfile                # Backend build container
├── docker-compose.yml        # Container orchestration
├── mysql-init.sql           # Database initialization
└── README.md                # This file
```

## 📋 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite + Tailwind CSS + Axios |
| **Backend** | Spring Boot 3.5.14 + Java 17 |
| **Database** | MySQL 8.0 |
| **AI** | Gemini API 2.0 |
| **DevOps** | Docker + Docker Compose |
| **API** | RESTful with CORS support |

## 🔑 Key Features

✅ **AI-Powered Support** - Automatic ticket categorization and responses using Gemini API
✅ **Real-time Dashboard** - Monitor ticket metrics and performance
✅ **Responsive UI** - Mobile-friendly interface with Tailwind CSS
✅ **Docker Ready** - Complete containerization for seamless deployment
✅ **Production Optimized** - Multi-stage builds, compression, caching
✅ **Error Handling** - Comprehensive error messages and logging
✅ **CORS Enabled** - Secure cross-origin resource sharing
✅ **Database Persistence** - MySQL with optimized indexes
✅ **Health Checks** - Built-in service health monitoring

## 🛠️ Quick Start

### Prerequisites
- Docker & Docker Compose (for deployment)
- Or: Node.js 18+, Java 21, MySQL 8.0 (for local development)

### Option 1: Docker Deployment (Recommended) ⭐

```bash
# Clone and navigate to project
git clone https://github.com/JatinKalda/smartsupport.git
cd smartsupport

# Copy environment example
cp .env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_key_here

# Start all services (Frontend + Backend + MySQL)
docker compose up --build

# Services will be available at:
# Frontend: http://localhost
# Backend: http://localhost:8080/api
# MySQL: localhost:3306
```

### Option 2: Railway Cloud Deployment (Live Link) 🚀

1. **Push to GitHub** (already done!)
   ```bash
   git push origin main
   ```

2. **Go to Railway.app**
   - Sign up with GitHub: https://railway.app
   - Click "New Project" → "Deploy from GitHub repo"
   - Select `JatinKalda/smartsupport`

3. **Add Environment Variables**
   - Go to Variables
   - Add:
     ```
     GEMINI_API_KEY=your_key_here
     MYSQL_USERNAME=appuser
     MYSQL_PASSWORD=your_secure_password
     ```

4. **Deploy**
   - Railway auto-deploys!
   - Get your live link: `https://smartsupport-xxx.up.railway.app`

### Option 3: Local Development

**Backend Setup:**
```bash
cd smartsupport

# Copy environment example
cp .env.example .env

# Build backend
./mvnw clean package

# Start MySQL (ensure running on port 3306)

java -jar target/smartsupport-0.0.1-SNAPSHOT.jar
```

**Frontend Setup (in another terminal):**
```bash
cd smartsupport/frontend

# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm run dev
# Available at: http://localhost:5173
```

## 📚 API Endpoints

### Base URL
```
http://localhost:8080/api
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/ticket/health` | Service health check |
| POST | `/ticket` | Create new ticket |
| GET | `/ticket` | Get all tickets |
| GET | `/ticket/{id}` | Get ticket by ID |
| PUT | `/ticket/{id}` | Update ticket |
| DELETE | `/ticket/{id}` | Delete ticket |

### Example: Create Ticket

```bash
curl -X POST http://localhost:8080/api/ticket \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "John Doe",
    "issue": "Payment processing failed",
    "category": "Payment",
    "priority": "High"
  }'
```

## 🗄️ Database Schema

### Tickets Table
```sql
CREATE TABLE tickets (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_name VARCHAR(255) NOT NULL,
  issue LONGTEXT NOT NULL,
  category VARCHAR(100),
  priority VARCHAR(50),
  response LONGTEXT,
  status VARCHAR(50) DEFAULT 'OPEN',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_priority (priority),
  INDEX idx_created_at (created_at)
);
```

### Status Values
- `OPEN` - New ticket
- `IN_PROGRESS` - Being handled
- `RESOLVED` - Completed

### Priority Levels
- `LOW` - General inquiries
- `MEDIUM` - Standard issues
- `HIGH` - Urgent problems

## 🔧 Configuration

### Environment Variables

**Production (.env):**
```env
ENVIRONMENT=production
VITE_API_BASE_URL=http://backend:8080
DB_HOST=mysql
DB_NAME=smartsupport
GEMINI_API_KEY=your_key_here
```

**Development (.env.development):**
```env
ENVIRONMENT=development
VITE_API_BASE_URL=http://localhost:8080
DB_HOST=localhost
GEMINI_API_KEY=your_key_here
```

## 🐳 Docker Commands

```bash
# Build and start services
docker compose up --build

# View logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql

# Stop services
docker compose down

# Remove volumes (careful - deletes data)
docker compose down -v

# Rebuild specific service
docker compose build backend
```

## 🚀 Deployment

### Deploy to Cloud (AWS, Azure, GCP)

1. **Push to Container Registry**
   ```bash
   # Tag images
   docker tag smartsupport-frontend:latest myregistry/frontend:latest
   docker tag smartsupport-backend:latest myregistry/backend:latest
   
   # Push
   docker push myregistry/frontend:latest
   docker push myregistry/backend:latest
   ```

2. **Deploy with Orchestration**
   - Kubernetes (K8s)
   - Docker Swarm
   - AWS ECS
   - Azure Container Instances

3. **Environment Configuration**
   - Use cloud secrets management
   - Set environment variables
   - Configure database backups
   - Enable monitoring and logging

## 📊 Project Structure Details

### Frontend Components

- **Navbar.jsx** - Top navigation with user menu
- **Sidebar.jsx** - Left navigation panel
- **TicketCard.jsx** - Individual ticket display
- **TicketTable.jsx** - Tickets in table format
- **TicketForm.jsx** - Form to create/edit tickets
- **StatsCard.jsx** - Dashboard statistics
- **ErrorBoundary.jsx** - Error handling wrapper
- **LoadingSpinner.jsx** - Loading indicator

### Backend Services

- **HelloController.java** - REST API endpoints
- **GeminiService.java** - AI response generation
- **TicketRepository.java** - Database operations
- **Ticket.java** - Entity model
- **CorsConfig.java** - CORS configuration

## 🔐 Security Features

✅ CORS protection with specific origins
✅ Database prepared statements (SQL injection prevention)
✅ Non-root Docker user execution
✅ Environment variable encryption support
✅ Input validation on all endpoints
✅ Error message sanitization
✅ Health checks for service availability

## 📈 Performance Optimizations

- Multi-stage Docker builds
- Frontend code splitting (Vite)
- Nginx gzip compression
- React lazy loading
- Database query indexing
- Connection pooling (HikariCP)
- JVM optimization flags
- Static asset caching

## 🐛 Troubleshooting

### Frontend Won't Connect to Backend
```bash
# Check backend is running
curl http://localhost:8080/api/ticket/health

# Check CORS in application.properties
# Update VITE_API_BASE_URL if needed
```

### Database Connection Error
```bash
# Verify MySQL container
docker compose ps

# Check database credentials
# Ensure mysql service is healthy
docker compose logs mysql
```

### Port Already in Use
```bash
# Change ports in docker-compose.yml
# Or kill existing process
lsof -i :8080  # Find process on port 8080
kill -9 <PID>
```

## 📝 Development Workflow

1. **Backend Development**
   ```bash
   # Edit Java files
   # Maven auto-recompiles
   mvn spring-boot:run
   ```

2. **Frontend Development**
   ```bash
   # Edit React files
   # Vite hot-reload
   npm run dev
   ```

3. **Database Changes**
   ```bash
   # Modify entity classes
   # Hibernate auto-updates schema (ddl-auto: update)
   # Or run migrations manually
   ```

## 🎯 Next Steps & Enhancements

- [ ] Add JWT authentication
- [ ] Implement user roles (Admin, Agent, Customer)
- [ ] Add ticket search and filtering
- [ ] Real-time notifications (WebSocket)
- [ ] Email notifications
- [ ] File attachment support
- [ ] Admin dashboard with analytics
- [ ] Performance monitoring and logging
- [ ] Mobile app (React Native)
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Kubernetes deployment manifests
- [ ] Load balancing setup

## 📞 API Response Examples

### Create Ticket Response
```json
{
  "id": 1,
  "customerName": "John Doe",
  "issue": "Payment failed",
  "category": "AI Generated",
  "priority": "High",
  "response": "We are checking your payment issue...",
  "status": "OPEN",
  "createdAt": "2024-01-15T10:30:00",
  "updatedAt": "2024-01-15T10:30:00"
}
```

### Error Response
```json
{
  "error": "Customer name is required"
}
```

## 📄 License

MIT License - Feel free to use this project for commercial and personal purposes.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📧 Support

For issues and questions:
- Check existing documentation
- Review GitHub issues
- Create new issue with details

---

**Built with ❤️ for modern customer support**

Last Updated: May 2026
Version: 1.0.0
Status: Production Ready ✅
