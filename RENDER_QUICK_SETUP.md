# Render.com - Quick Automated Setup

## 🚀 What You Need to Do (Very Quick!)

Your Render account IP ranges: `74.220.48.0/24`, `74.220.56.0/24`

---

## ⚡ SUPER QUICK SETUP (Copy-Paste)

### **Step 1: Create MySQL Database**
```
Go to: https://render.com/dashboard
1. New → MySQL
2. Copy these EXACT values:
   - Name: smartsupport-mysql
   - Region: Oregon
   - Master Username: appuser
   - Master Password: SecurePass123
3. Click Create
4. WAIT 2-3 MINUTES
```

---

### **Step 2: Get MySQL Internal URL**
```
After MySQL is created:
1. Click on smartsupport-mysql database
2. Look for "Connections" section
3. Copy "Internal Database URL"
   (Format: mysql://appuser:password@some-host.render.com:3306/smartsupport)
4. SAVE THIS - you'll need it in Step 3
```

---

### **Step 3: Update Backend Environment Variable**
```
1. Go to: https://render.com/dashboard
2. Click smartsupport-backend service
3. Click "Settings" tab
4. Scroll to "Environment" section
5. FIND this variable: SPRING_DATASOURCE_URL
6. REPLACE the value with:
   jdbc:mysql://[MYSQL_HOST]:[PORT]/smartsupport?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
   
   Example (replace [MYSQL_HOST] with your actual host from Step 2):
   jdbc:mysql://smartsupport-mysql-xxxx.render.com:3306/smartsupport?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata

7. Click "Save"
8. Backend will auto-redeploy
```

---

### **Step 4: Deploy Frontend**
```
1. New → Static Site
2. Fill in:
   - Name: smartsupport-frontend
   - Repo: JatinKalda/smartsupport
   - Build Command: cd frontend && npm install --legacy-peer-deps && npm run build
   - Publish Directory: frontend/dist
3. Create Site
4. WAIT 2-3 MINUTES
```

---

### **Step 5: Update Frontend Environment**
```
1. Go to smartsupport-frontend
2. Settings → Environment
3. Add new variable:
   KEY: VITE_API_BASE_URL
   VALUE: https://smartsupport-backend-[YOUR-ID].onrender.com
   
   (Replace [YOUR-ID] with your actual backend service ID from the URL)
   
   Example: https://smartsupport-backend-abc123def.onrender.com

4. Save and Redeploy
```

---

## ✅ You're Done!

**Your live links:**
- Frontend: `https://smartsupport-frontend-xxx.onrender.com`
- Backend: `https://smartsupport-backend-xxx.onrender.com`

**Share the FRONTEND link with your interviewer!** 🎉

---

## 🆘 If Something Goes Wrong

**Backend won't start?**
- Check logs in Render Dashboard
- Usually means MySQL connection is wrong
- Verify: Database URL has correct host, username, password

**Frontend shows "Cannot connect"?**
- Check VITE_API_BASE_URL environment variable
- Verify backend URL is correct
- Rebuild frontend after changing URL

**MySQL not connecting?**
- Ensure MySQL service is "LIVE" (green status)
- Use "Internal Database URL" not "External"
- Check username/password match exactly

---

## 📋 Render Docs
- Official: https://render.com/docs
- MySQL: https://render.com/docs/databases
- Troubleshooting: https://render.com/docs/troubleshooting-deploys

