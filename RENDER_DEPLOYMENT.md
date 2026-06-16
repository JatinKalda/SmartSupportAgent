# Render.com Deployment Guide - Step by Step

## 🎯 Configuration for Backend Service

Fill in these exact values in your Render form:

### **Basic Settings**

| Field | Value |
|-------|-------|
| **Name** | `smartsupport-backend` |
| **Language** | Docker ✅ (Already selected) |
| **Branch** | `main` |
| **Region** | Oregon (US West) ✅ or your choice |
| **Root Directory** | Leave EMPTY |

---

### **Instance Type**
- Select: **Free** (for hobby projects)
- ⚠️ Will sleep after inactivity but wakes on request

---

### **Environment Variables**

Click **"Add Environment Variable"** and add these ONE BY ONE:

```
KEY: GEMINI_API_KEY
VALUE: your_gemini_api_key_here

KEY: MYSQL_USERNAME
VALUE: appuser

KEY: MYSQL_PASSWORD
VALUE: render_mysql_password_123

KEY: SPRING_DATASOURCE_URL
VALUE: jdbc:mysql://mysql-service:3306/smartsupport?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata

KEY: SPRING_DATASOURCE_USERNAME
VALUE: appuser

KEY: SPRING_DATASOURCE_PASSWORD
VALUE: render_mysql_password_123

KEY: SPRING_JPA_HIBERNATE_DDL_AUTO
VALUE: update

KEY: SERVER_PORT
VALUE: 10000
```

⚠️ **Important**: Use `10000` for SERVER_PORT on Render (they don't allow port 8080)

---

### **Advanced Settings**

| Field | Value |
|-------|-------|
| **Health Check Path** | `/api/ticket/health` |
| **Docker Build Context** | (leave empty - default) |
| **Dockerfile Path** | `./Dockerfile` |
| **Docker Command** | (leave empty) |
| **Pre-Deploy Command** | (leave empty) |
| **Auto-Deploy** | ✅ On Commit |

---

### **Build Filters**

Leave empty (deploy on all commits)

---

## ✅ Click "Deploy" 

Once you click Deploy, Render will:
1. Build your Docker image (~3-5 min)
2. Start the backend service
3. Show you a live URL like: `https://smartsupport-backend-xxxx.onrender.com`

---

## 🗄️ Next: Create MySQL Database

After backend is deploying:

1. **Go back to Render Dashboard**
2. **New → Database**
3. Fill in:
   - **Name**: `smartsupport-mysql`
   - **Database**: MySQL
   - **Region**: Oregon (same as backend!)
   - **Version**: 8.0
   - **Instance Type**: Free

4. **Create Database**

5. **Copy Connection Info:**
   - Save the **Internal Database URL**
   - Format: `mysql://username:password@host:3306/database`

---

## 📝 Update Backend with Database URL

After MySQL is ready:

1. Go to your **smartsupport-backend** service
2. **Settings → Environment Variables**
3. Update `SPRING_DATASOURCE_URL`:
   ```
   jdbc:mysql://internal-mysql-host:3306/smartsupport?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
   ```
   (Replace with actual host from MySQL service)

4. **Save** - Backend will redeploy automatically

---

## 🎨 Next: Deploy Frontend (Static Site)

1. **Go to Render Dashboard**
2. **New → Static Site**
3. Fill in:
   - **Name**: `smartsupport-frontend`
   - **Repository**: `JatinKalda/smartsupport`
   - **Branch**: `main`
   - **Build Command**: `cd frontend && npm install --legacy-peer-deps && npm run build`
   - **Publish Directory**: `frontend/dist`

4. **Create Site**

5. Get your **live URL**: `https://smartsupport-frontend-xxxx.onrender.com`

---

## 🔗 Final Setup

### Update Frontend to Point to Backend

In your Render Dashboard:
1. Go to **smartsupport-frontend** Static Site
2. **Settings → Environment**
3. Add:
   ```
   VITE_API_BASE_URL=https://smartsupport-backend-xxxx.onrender.com
   ```

4. **Deploy** again

---

## ✅ You're Done!

Your live links:
- **Frontend**: `https://smartsupport-frontend-xxxx.onrender.com`
- **Backend**: `https://smartsupport-backend-xxxx.onrender.com`
- **Database**: MySQL (internal)

**Share the frontend link with your interviewer!** 🎉

---

## ⚠️ Free Tier Notes

- Services sleep after 15 min of inactivity
- First request takes ~30 sec (wakes up)
- After that, runs normally
- No data loss, database is persistent

---

## 🆘 Troubleshooting

### Backend won't connect to MySQL
1. Check MySQL service is running
2. Verify credentials match exactly
3. Use **Internal Database URL** (not External)

### Frontend shows "Cannot connect to backend"
1. Verify backend service is running
2. Check `VITE_API_BASE_URL` environment variable
3. Rebuild frontend after updating URL

### Port issues
- Always use `SERVER_PORT=10000` on Render
- Frontend handles port 80/443 automatically

