# Quick Start Guide - Admin Panel

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Set Environment Variables
Create or update `.env` file in the backend directory:
```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=blood_donation_system

# JWT Configuration
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Admin User (Optional - for custom admin creation)
ADMIN_EMAIL=admin@bloodconnect.com
ADMIN_PASSWORD=Admin@123
ADMIN_NAME=System Administrator

# Server
PORT=5000
```

### Step 3: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Windows
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### Step 4: Create Admin User
```bash
npm run create-admin
```

You should see:
```
✅ Admin user created successfully!

📧 Email: admin@bloodconnect.com
🔑 Password: Admin@123
👤 User ID: 67abc123def456...

⚠️  IMPORTANT: Please change the password after first login!
```

### Step 5: Start the Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will start at: `http://localhost:5000`

### Step 6: Test the Admin Panel

#### Option A: Using Postman/Thunder Client
1. Import the collection: `BloodConnect_Admin_API.postman_collection.json`
2. Login to get token:
   ```
   POST http://localhost:5000/api/auth/login
   Body: {
     "email": "admin@bloodconnect.com",
     "password": "Admin@123"
   }
   ```
3. Copy the token from response
4. Use token in Authorization header for other requests

#### Option B: Using cURL
```bash
# 1. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@bloodconnect.com","password":"Admin@123"}'

# 2. Save the token from response, then use it:
curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Option C: Using JavaScript/Fetch
```javascript
// Login
const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@bloodconnect.com',
    password: 'Admin@123'
  })
});

const { token } = await loginResponse.json();

// Get dashboard stats
const statsResponse = await fetch('http://localhost:5000/api/admin/dashboard/stats', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const stats = await statsResponse.json();
console.log(stats);
```

## 📋 Common Tasks

### View All Users
```bash
GET /api/admin/users?page=1&limit=10
Authorization: Bearer YOUR_TOKEN
```

### Create a New User
```bash
POST /api/admin/users
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "role": "donor",
  "bloodGroup": "O+"
}
```

### Update Blood Inventory
```bash
PUT /api/admin/inventory/O+
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "units": 10,
  "operation": "add"
}
```

### Create a Blood Camp
```bash
POST /api/admin/camps
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "City Blood Donation Camp",
  "location": "Community Center",
  "date": "2024-12-25",
  "startTime": "09:00",
  "endTime": "17:00",
  "description": "Annual blood donation drive",
  "contactPerson": "Dr. Smith",
  "contactNumber": "9876543210"
}
```

## 🔧 Troubleshooting

### Issue: "Database not initialized"
**Solution:** Make sure MongoDB is running and the connection string in `.env` is correct.

### Issue: "Admin already exists"
**Solution:** 
- If you want to reset the password, run: `npm run create-admin -- --force`
- Or manually delete the admin user from MongoDB and run the script again

### Issue: "Port 5000 already in use"
**Solution:** Change the PORT in `.env` file or kill the process using port 5000:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

### Issue: "Invalid or expired token"
**Solution:** Login again to get a fresh token. Tokens expire after 7 days.

## 📚 API Endpoints Summary

| Category | Endpoint | Method | Description |
|----------|----------|--------|-------------|
| **Auth** | `/api/auth/login` | POST | Login and get token |
| **Dashboard** | `/api/admin/dashboard/stats` | GET | Get dashboard statistics |
| **Users** | `/api/admin/users` | GET | List all users |
| | `/api/admin/users` | POST | Create new user |
| | `/api/admin/users/:id` | GET | Get user details |
| | `/api/admin/users/:id` | PUT | Update user |
| | `/api/admin/users/:id` | DELETE | Delete user |
| **Donors** | `/api/admin/donors` | GET | List all donors |
| | `/api/admin/donors/:id` | PUT | Update donor |
| **Camps** | `/api/admin/camps` | GET | List all camps |
| | `/api/admin/camps` | POST | Create camp |
| | `/api/admin/camps/:id` | PUT | Update camp |
| | `/api/admin/camps/:id` | DELETE | Delete camp |
| **Inventory** | `/api/admin/inventory` | GET | Get blood inventory |
| | `/api/admin/inventory/:bloodGroup` | PUT | Update inventory |
| **Requests** | `/api/admin/requests` | GET | List blood requests |
| | `/api/admin/requests/:id` | PUT | Update request |
| | `/api/admin/requests/:id` | DELETE | Delete request |
| **Donations** | `/api/admin/donations` | GET | List donations |
| | `/api/admin/donations` | POST | Record donation |
| | `/api/admin/donations/:id` | DELETE | Delete donation |
| **Reports** | `/api/admin/reports/donations-summary` | GET | Donation summary |

## 🎯 Next Steps

1. **Change default admin password** after first login
2. **Set strong JWT_SECRET** in production
3. **Enable HTTPS** for production deployment
4. **Set up monitoring** and logging
5. **Configure backup** for MongoDB
6. **Review security settings** before going live

## 📖 Full Documentation

For complete API documentation, see: `ADMIN_PANEL_README.md`

## 🆘 Need Help?

- Check the full documentation in `ADMIN_PANEL_README.md`
- Import Postman collection for easy testing
- Review the code in `backend/api/admin.js`
- Check middleware in `backend/middleware/auth.js`

---

**Happy Coding! 🎉**
