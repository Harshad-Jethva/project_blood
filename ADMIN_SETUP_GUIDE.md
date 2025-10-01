# Admin Panel Setup Guide - CRUD Operations

## ✅ What's Been Updated

### Backend
1. **Admin API** (`backend/api/admin.js`) - Full CRUD operations for:
   - Dashboard Statistics
   - Users Management
   - Donors Management
   - Camps Management
   - Blood Inventory Management
   - Blood Requests Management
   - Donations Management
   - Reports & Analytics

2. **Authentication Middleware** (`backend/middleware/auth.js`)
   - JWT token verification
   - Admin role checking
   - User authentication

3. **Server Configuration** (`backend/index.js`)
   - Admin routes registered at `/api/admin`

### Frontend
1. **New Admin Dashboard** (`src/pages/admin/AdminDashboardNew.js`)
   - Complete CRUD operations UI
   - Real-time data from backend API
   - Modal forms for Create/Update
   - Delete confirmations
   - Success/Error notifications
   - Responsive design

2. **App Routes** (`src/App.js`)
   - Updated to use new admin dashboard
   - Routes: `/admin/trust-dashboard` and `/admin/dashboard`

3. **Dependencies** (`package.json`)
   - Added `axios` for API calls

## 🚀 Setup Instructions

### Step 1: Install Dependencies

#### Backend
```bash
cd backend
npm install
```

#### Frontend
```bash
cd ..
npm install
```

### Step 2: Create Admin User

```bash
cd backend
node scripts/createAdmin.js
```

**Default Credentials:**
- Email: `admin@bloodconnect.com`
- Password: `Admin@123`

### Step 3: Start Backend Server

```bash
cd backend
npm run dev
```

Server will run on: `http://localhost:5000`

### Step 4: Start Frontend

```bash
cd ..
npm start
```

Frontend will run on: `http://localhost:3000`

### Step 5: Access Admin Panel

1. Navigate to: `http://localhost:3000/admin/trust-login`
2. Login with admin credentials
3. You'll be redirected to: `http://localhost:3000/admin/trust-dashboard`

## 📋 Features & CRUD Operations

### 1. **Dashboard Overview**
- Real-time statistics
- Total donors, camps, donations, blood units
- Recent camps display
- Quick action buttons

### 2. **Camps Management** (Full CRUD)

#### Create Camp
- Click "Add Camp" button
- Fill in the form:
  - Camp Name *
  - Location *
  - Address, City, State, Pincode
  - Date *, Start Time *, End Time *
  - Description *
  - Contact Person, Number, Email
  - Target Donors
- Click "Create"

#### Read Camps
- View all camps in the Camps tab
- See camp details, status, location, dates
- Filter and search functionality

#### Update Camp
- Click edit icon (green pencil) on any camp
- Modify fields in the modal
- Click "Update"

#### Delete Camp
- Click delete icon (red trash) on any camp
- Confirm deletion
- Camp and related registrations will be deleted

### 3. **Donors Management** (Full CRUD)

#### Create Donor
- Click "Add Donor" button
- Fill in the form:
  - Full Name *
  - Email *
  - Password * (only for new donors)
  - Blood Group *
  - Phone, Address, City, State
- Click "Create"

#### Read Donors
- View all donors in table format
- See name, email, blood group, location, status
- Eligibility status displayed

#### Update Donor
- Click edit icon on any donor
- Modify donor information
- Click "Update"

#### Delete Donor
- Click delete icon on any donor
- Confirm deletion
- Donor and related data will be removed

### 4. **Blood Inventory Management** (Update)

#### Update Inventory
- Click "Update Stock" on any blood group card
- Select blood group
- Enter units
- Choose operation:
  - **Set**: Replace current value
  - **Add**: Increase by value
- Click "Update"

#### View Inventory
- See all 8 blood groups (A+, A-, B+, B-, AB+, AB-, O+, O-)
- Current units displayed
- Status indicators:
  - **Critical**: < 10 units (Red)
  - **Low**: 10-19 units (Yellow)
  - **Good**: ≥ 20 units (Green)

## 🔐 API Endpoints Used

### Authentication
- `POST /api/auth/login` - Admin login

### Dashboard
- `GET /api/admin/dashboard/stats` - Get statistics

### Camps
- `GET /api/admin/camps` - List all camps
- `POST /api/admin/camps` - Create camp
- `PUT /api/admin/camps/:id` - Update camp
- `DELETE /api/admin/camps/:id` - Delete camp

### Donors
- `GET /api/admin/donors` - List all donors
- `POST /api/admin/users` - Create donor (as user with role='donor')
- `PUT /api/admin/donors/:id` - Update donor
- `DELETE /api/admin/users/:id` - Delete donor

### Inventory
- `GET /api/admin/inventory` - Get all inventory
- `PUT /api/admin/inventory/:bloodGroup` - Update inventory

## 🎨 UI Features

### Notifications
- **Success messages** (Green) - Appear top-right for 5 seconds
- **Error messages** (Red) - Appear top-right for 5 seconds

### Modals
- Smooth animations (fade in/scale)
- Form validation
- Loading states
- Cancel/Submit buttons

### Tables & Cards
- Responsive design
- Action buttons (View, Edit, Delete)
- Status badges
- Color-coded indicators

### Loading States
- "Loading..." text while fetching data
- Disabled buttons during operations
- "Saving..." / "Updating..." button text

## 🔧 Troubleshooting

### Issue: "Failed to fetch camps/donors/inventory"
**Solution:** 
- Ensure backend server is running on port 5000
- Check MongoDB is running
- Verify admin token is valid (re-login if needed)

### Issue: "Access denied. Admin privileges required"
**Solution:**
- Make sure you're logged in as admin
- Check user role in database is 'admin'
- Token might be expired - login again

### Issue: "Network Error"
**Solution:**
- Backend server not running
- Check API_URL in AdminDashboardNew.js (should be `http://localhost:5000/api`)
- CORS might be blocking - ensure backend has CORS enabled

### Issue: Axios not found
**Solution:**
```bash
npm install axios
```

## 📊 Data Flow

```
User Action (Frontend)
    ↓
AdminDashboardNew Component
    ↓
Axios API Call with JWT Token
    ↓
Backend API (/api/admin/*)
    ↓
Authentication Middleware (verify token)
    ↓
Admin Middleware (check role)
    ↓
Route Handler (CRUD operation)
    ↓
MongoDB Database
    ↓
Response to Frontend
    ↓
Update UI & Show Notification
```

## 🎯 Testing Checklist

- [ ] Login as admin
- [ ] View dashboard statistics
- [ ] Create a new camp
- [ ] Edit existing camp
- [ ] Delete a camp
- [ ] Create a new donor
- [ ] Edit existing donor
- [ ] Delete a donor
- [ ] Update blood inventory (Set operation)
- [ ] Update blood inventory (Add operation)
- [ ] View all tabs (Overview, Camps, Donors, Inventory)
- [ ] Check notifications appear correctly
- [ ] Verify data persists after page refresh

## 📝 Important Notes

1. **Authentication Required**: All admin operations require valid JWT token
2. **Role Check**: User must have role='admin' in database
3. **Data Validation**: Forms validate required fields before submission
4. **Confirmation Dialogs**: Delete operations ask for confirmation
5. **Real-time Updates**: Data refreshes after Create/Update/Delete operations
6. **Error Handling**: All API errors are caught and displayed to user

## 🚀 Next Steps

1. **Install dependencies**: `npm install` in both root and backend
2. **Create admin user**: Run the createAdmin script
3. **Start servers**: Backend (port 5000) and Frontend (port 3000)
4. **Login**: Use admin credentials
5. **Test CRUD operations**: Try creating, editing, and deleting items

## 📞 Support

If you encounter any issues:
1. Check browser console for errors
2. Check backend terminal for API errors
3. Verify MongoDB is running
4. Ensure all dependencies are installed
5. Check that admin user exists with correct role

---

**Status**: ✅ Ready to Use
**Version**: 1.0.0
**Last Updated**: 2025-09-30
