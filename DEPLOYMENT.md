# SmartSupport Deployment Guide

Complete guide to deploy SmartSupport on Railway (or any cloud platform).

## 🚀 Quick Cloud Deployment (Railway)

### Step 1: Prepare GitHub Repository ✅
Your repository is already ready! The project includes:
- ✅ Dockerfile for backend (Spring Boot)
- ✅ Dockerfile for frontend (React + Nginx)
- ✅ railway.json configuration
- ✅ docker-compose.yml for local testing
- ✅ All sensitive keys removed from code

### Step 2: Deploy to Railway

1. **Visit Railway.app**
   ```
   https://railway.app
   ```

2. **Login with GitHub**
   - Click "Login with GitHub"
   - Authorize railway.app

3. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Search and select: `smartsupport`
   - Click "Deploy"

4. **Add Environment Variables**
   - Wait for build to start
   - Go to "Variables" tab
   - Add these variables:
     ```
     MYSQL_USERNAME=appuser
     MYSQL_PASSWORD=YourSecurePassword123!
     GEMINI_API_KEY=your_gemini_api_key_here
     ENVIRONMENT=production
     ```

5. **Configure Services**
   - Railway automatically detects multiple services
   - It will create:
     - Backend service (Spring Boot)
     - Frontend service (React)
     - MySQL database service

6. **Get Your Live Link**
   - After deployment completes
   - Go to "Deployments" → "Latest"
   - Find your live URL: `https://smartsupport-xxxx.up.railway.app`

### Step 3: Get Gemini API Key

1. **Go to Google AI Studio**
   ```
   https://aistudio.google.com/apikey
   ```

2. **Create API Key**
   - Click "Get API Key"
   - Select/create a project
   - Copy the API key
   - Add to Railway Variables as `GEMINI_API_KEY`

## 📋 File Structure for Deployment

```
smartsupport/
├── Dockerfile                 # Backend container config
├── docker-compose.yml         # Local multi-container setup
├── railway.json              # Railway platform config
├── .dockerignore             # Docker build exclusions
├── .env.example              # Environment variables template
├── src/                      # Spring Boot source
├── frontend/
│   ├── Dockerfile            # Frontend container config
│   ├── nginx.conf            # Nginx web server config
│   ├── .dockerignore         # Frontend build exclusions
│   └── src/                  # React source
└── README.md                 # This file
```

## 🔧 Environment Variables

### Required for Production:
```env
# Database
MYSQL_USERNAME=appuser
MYSQL_PASSWORD=secure_password_here

# AI Features
GEMINI_API_KEY=your_gemini_api_key

# Application
ENVIRONMENT=production
VITE_API_BASE_URL=https://your-deployed-backend-url
```

### Optional:
```env
ENVIRONMENT=production  # Default: production on Railway
```

## 🐳 Local Testing with Docker Compose

Before deploying to cloud, test locally:

```bash
# 1. Clone repo
git clone https://github.com/JatinKalda/smartsupport.git
cd smartsupport

# 2. Create .env file
cp .env.example .env

# 3. Edit .env with your Gemini API key
# GEMINI_API_KEY=your_key_here

# 4. Build and start containers
docker compose up --build

# 5. Access:
# Frontend: http://localhost
# Backend: http://localhost:8080/api
# Health check: http://localhost:8080/api/ticket/health

# 6. Stop containers
docker compose down
```

## 🔄 Auto-Deploy on Git Push

Railway automatically redeploys when you push to GitHub:

```bash
# Make changes
git add .
git commit -m "Your changes"
git push origin main

# Railway detects push and auto-deploys!
# Check deployment status in Railway dashboard
```

## 📊 Database & Persistence

### MySQL Database
- **Railway creates** persistent MySQL 8.0 database automatically
- **Data persists** across deployments
- **Backup**: Railway provides automatic backups
- **Access**: Use Railway's database connection string

### Database Initialization
- Hibernate auto-creates `tickets` table on first run
- See `src/main/java/com/jatin/smartsupport/entity/Ticket.java`

## 🚨 Troubleshooting

### Issue: Services not communicating
**Solution:**
- Check Railway logs: `Deployments → Logs`
- Verify environment variables are set
- Ensure CORS is configured (already done in code)

### Issue: Gemini API key not working
**Solution:**
- Verify API key in Railway Variables
- Check quota in Google Cloud Console
- Use fallback responses (already implemented)

### Issue: Database connection error
**Solution:**
- Verify MySQL service is running
- Check credentials in Variables match database
- Check database logs in Railway

### Issue: Frontend not loading
**Solution:**
- Check Nginx logs
- Verify `nginx.conf` proxy settings
- Ensure backend service is healthy

## 📈 Monitoring & Logs

### View Logs in Railway
```
Dashboard → Your Project → Deployments → Logs
```

### Common Log Locations:
- **Backend logs**: Spring Boot startup logs, API errors
- **Frontend logs**: Build output, Nginx access logs
- **Database logs**: MySQL connection issues

## 🔐 Security Checklist

- ✅ API key removed from code (uses environment variables)
- ✅ Database credentials not hardcoded
- ✅ CORS configured for allowed origins
- ✅ Non-root Docker user execution
- ✅ HTTPS enabled on Railway
- ✅ Health checks configured
- ✅ Error messages sanitized

## 🎯 Performance Tips

1. **Database**
   - Indexes created on `status`, `priority`, `created_at`
   - Connection pooling enabled (HikariCP)

2. **Frontend**
   - Code splitting with Vite
   - Nginx gzip compression enabled
   - Static asset caching configured

3. **Backend**
   - JVM optimized for containers
   - Connection pooling configured
   - Response caching possible

## 📞 Support & Resources

### Official Docs
- **Railway Docs**: https://docs.railway.app
- **Spring Boot Docs**: https://spring.io/projects/spring-boot
- **React Docs**: https://react.dev
- **MySQL Docs**: https://dev.mysql.com

### Gemini API
- **Get Key**: https://aistudio.google.com/apikey
- **API Docs**: https://ai.google.dev

## 🎉 You're Done!

Your project is now live! Share your link with interviewers:
```
https://smartsupport-xxxx.up.railway.app
```

**No setup needed** - it just works! 🚀
