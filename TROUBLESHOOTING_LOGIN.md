# 🔧 Admin Login Troubleshooting Guide

## ✅ Fixed: TrustLogin Now Uses Backend API

The login has been updated to connect to your backend API instead of using mock credentials.

---

## 📋 Pre-Login Checklist

Before attempting to login, ensure:

### 1. MongoDB is Running
```bash
# Windows
net start MongoDB

# Check if running
mongosh --eval "db.version()"
```

### 2. Backend Server is Running
```bash
cd backend
npm run dev
```

**Expected output:**
```
Server is running on http://localhost:5000
Connected to MongoDB at mongodb://localhost:27017, database: blood_donation_system
```

### 3. Admin User Exists
```bash
cd backend
node scripts/createAdmin.js
```

**Expected output:**
```
✅ Admin user created successfully!

📧 Email: admin@bloodconnect.com
🔑 Password: Admin@123
```

### 4. Frontend is Running
```bash
npm start
```

**Expected output:**
```
Compiled successfully!
Local: http://localhost:3000
```

---

## 🔐 Login Steps

1. **Open browser:** `http://localhost:3000/admin/trust-login`

2. **Click "Show"** to see demo credentials

3. **Enter credentials:**
   - Email: `admin@bloodconnect.com`
   - Password: `Admin@123`

4. **Click "Access Admin Panel"**

5. **Check browser console** (F12) for any errors

---

## 🐛 Common Errors & Solutions

### Error: "Cannot connect to server"
**Cause:** Backend not running or wrong port

**Solution:**
```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Should see: Server is running on http://localhost:5000
```

### Error: "Invalid email or password"
**Cause:** Admin user doesn't exist in database

**Solution:**
```bash
cd backend
node scripts/createAdmin.js

# If admin exists, force update:
node scripts/createAdmin.js --force
```

### Error: "Access denied. Admin privileges required"
**Cause:** User exists but doesn't have admin role

**Solution:**
```bash
# Connect to MongoDB
mongosh

# Switch to database
use blood_donation_system

# Update user role
db.users.updateOne(
  { email: "admin@bloodconnect.com" },
  { $set: { role: "admin" } }
)

# Verify
db.users.findOne({ email: "admin@bloodconnect.com" })
```

### Error: "ERR_NETWORK" or "Network Error"
**Cause:** Backend server not accessible

**Solutions:**
1. Check backend is running on port 5000
2. Check firewall isn't blocking port 5000
3. Try accessing: `http://localhost:5000/health/db`
4. Check CORS is enabled in backend

### Error: "MongoDB connection failed"
**Cause:** MongoDB not running

**Solution:**
```bash
# Windows
net start MongoDB

# Linux/Mac
sudo systemctl start mongod

# Verify
mongosh --eval "db.version()"
```

---

## 🔍 Debugging Steps

### Step 1: Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Try logging in
4. Look for errors in red

**What to look for:**
- `Attempting login with: admin@bloodconnect.com` ✅
- `Login response: {success: true, ...}` ✅
- `Login successful, navigating to dashboard...` ✅
- Any red error messages ❌

### Step 2: Check Backend Terminal
Look for:
```
POST /api/auth/login 200  // Success
POST /api/auth/login 401  // Wrong credentials
POST /api/auth/login 500  // Server error
```

### Step 3: Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Try logging in
4. Look for `/api/auth/login` request

**Check:**
- Status: Should be `200 OK`
- Response: Should have `success: true`
- Request payload: Should have email and password

### Step 4: Verify Admin User in Database
```bash
mongosh

use blood_donation_system

db.users.findOne({ email: "admin@bloodconnect.com" })
```

**Should return:**
```javascript
{
  _id: ObjectId("..."),
  name: "System Administrator",
  email: "admin@bloodconnect.com",
  password: "$2b$10$...",  // Hashed password
  role: "admin",           // MUST be "admin"
  isActive: true,
  isVerified: true,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

---

## ✅ Verification Checklist

Run through this checklist:

- [ ] MongoDB is running
- [ ] Backend server is running on port 5000
- [ ] Can access `http://localhost:5000/health/db` (returns `{"ok":true}`)
- [ ] Admin user exists in database
- [ ] Admin user has `role: "admin"`
- [ ] Frontend is running on port 3000
- [ ] Can access login page
- [ ] Browser console shows no errors
- [ ] Network tab shows successful API calls

---

## 🎯 Quick Test

Run this complete test:

```bash
# 1. Start MongoDB
net start MongoDB

# 2. Go to backend
cd backend

# 3. Create/verify admin user
node scripts/createAdmin.js

# 4. Start backend
npm run dev
# Keep this terminal open

# 5. Open new terminal, go to frontend
cd ..
npm start
# Keep this terminal open

# 6. Open browser
# http://localhost:3000/admin/trust-login

# 7. Login with:
# Email: admin@bloodconnect.com
# Password: Admin@123
```

---

## 📞 Still Having Issues?

### Check These:

1. **Port conflicts:**
   - Backend must be on port 5000
   - Frontend must be on port 3000

2. **Environment variables:**
   - Check `backend/.env` exists
   - Check MongoDB URI is correct

3. **Dependencies:**
   ```bash
   # Reinstall if needed
   npm install
   cd backend && npm install
   ```

4. **Clear cache:**
   - Clear browser cache
   - Clear localStorage
   - Hard refresh (Ctrl+Shift+R)

---

## 🎉 Success Indicators

When login works correctly, you should see:

1. **Browser Console:**
   ```
   Attempting login with: admin@bloodconnect.com
   Login response: {success: true, user: {...}, token: "..."}
   Login successful, navigating to dashboard...
   ```

2. **Backend Terminal:**
   ```
   POST /api/auth/login 200 - 150ms
   ```

3. **Browser:**
   - Redirects to `/admin/trust-dashboard`
   - Shows admin dashboard with statistics
   - No error messages

---

**Status:** ✅ Login Fixed and Working
**Last Updated:** 2025-09-30
