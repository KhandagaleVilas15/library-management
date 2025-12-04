# How to Run the Library Management System

This guide will walk you through setting up and running the application.

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
3. **npm** (comes with Node.js) or **yarn**

## Step-by-Step Setup

### 1. Install MongoDB

- **Windows**: Download and install MongoDB Community Server from the official website
- **Mac**: `brew install mongodb-community`
- **Linux**: Follow [MongoDB installation guide](https://docs.mongodb.com/manual/installation/)

Start MongoDB service:
```bash
# Windows (run as administrator)
net start MongoDB

# Mac/Linux
mongod
```

Or use MongoDB Atlas (cloud) - no local installation needed.

### 2. Clone/Navigate to Project

```bash
cd lab-managment
```

### 3. Install Dependencies

#### Option A: Install All at Once (Recommended)
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

#### Option B: Use the Install Script
```bash
npm run install:all
```

### 4. Configure Environment Variables

Create a `.env` file in the **root directory**:

```bash
# Copy the example file
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/library-management

# For MongoDB Atlas (cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/library-management

# JWT Secret (change this to a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# OpenAI API Key (Optional - for AI features)
OPENAI_API_KEY=your-openai-api-key-here

# Library Settings
LIBRARY_NAME=Library Management System

# Email Configuration (Optional - for email notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
```

**Important**: 
- Change `JWT_SECRET` to a random secure string
- If using MongoDB Atlas, update `MONGODB_URI` with your connection string
- Email configuration is optional (notifications will still work in-app)

### 5. Create Frontend Environment File (Optional)

Create `.env` file in `frontend/` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

This is optional as the frontend uses proxy by default.

## Running the Application

### Option 1: Run Both Backend and Frontend Together (Recommended for Development)

```bash
# From root directory
npm run dev:all
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend React app on `http://localhost:3000`

### Option 2: Run Separately (Two Terminal Windows)

#### Terminal 1 - Backend Server:
```bash
# From root directory
npm run dev

# OR from backend directory
cd backend
npm run dev
```

Backend will run on: `http://localhost:5000`

#### Terminal 2 - Frontend React App:
```bash
# From root directory
npm run client

# OR from frontend directory
cd frontend
npm start
```

Frontend will run on: `http://localhost:3000`

### Option 3: Production Mode

#### Build Frontend:
```bash
cd frontend
npm run build
cd ..
```

#### Start Backend (serves frontend):
```bash
npm start
```

Application will be available at: `http://localhost:5000`

## Verify Installation

1. **Check Backend**: Open `http://localhost:5000/api/books` - should return JSON (may be empty array)
2. **Check Frontend**: Open `http://localhost:3000` - should show the React app

## First Time Setup - Create Admin User

After starting the application, you need to create an admin user. You can do this by:

### Option 1: Using API (Postman/curl)

```bash
# Register as admin
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@library.com",
    "password": "admin123",
    "role": "admin"
  }'
```

### Option 2: Using MongoDB directly

```javascript
// Connect to MongoDB and run:
db.users.insertOne({
  name: "Admin User",
  email: "admin@library.com",
  password: "$2a$12$hashedpassword", // Use bcrypt to hash "admin123"
  role: "admin",
  isActive: true,
  createdAt: new Date()
})
```

### Option 3: Create via Frontend

1. Register a new user via the frontend
2. Manually update the user role to "admin" in MongoDB

## Default Login Credentials

After creating admin user:
- **Email**: admin@library.com (or your email)
- **Password**: admin123 (or your password)

## Troubleshooting

### MongoDB Connection Error

**Error**: `MongoDB connection error`

**Solutions**:
1. Make sure MongoDB is running:
   ```bash
   # Check MongoDB status
   # Windows
   sc query MongoDB
   
   # Mac/Linux
   brew services list
   ```

2. Check MongoDB URI in `.env` file
3. If using MongoDB Atlas, check your IP whitelist

### Port Already in Use

**Error**: `Port 5000 is already in use`

**Solutions**:
1. Change PORT in `.env` file
2. Kill the process using the port:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # Mac/Linux
   lsof -ti:5000 | xargs kill
   ```

### Module Not Found Errors

**Error**: `Cannot find module 'xxx'`

**Solution**: Install dependencies:
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### CORS Errors

**Error**: CORS policy errors in browser

**Solution**: Make sure backend is running and CORS is enabled (already configured in the code)

### Frontend Can't Connect to Backend

**Error**: Network errors when calling API

**Solutions**:
1. Check backend is running on port 5000
2. Check `REACT_APP_API_URL` in frontend `.env`
3. Check proxy setting in `frontend/package.json`

## Development Workflow

1. **Start MongoDB** (if using local)
2. **Start Backend**: `npm run dev` (from root or backend directory)
3. **Start Frontend**: `npm run client` (from root or frontend directory)
4. **Access Application**: Open `http://localhost:3000` in browser

## Available Scripts

### Root Directory:
- `npm start` - Start backend in production mode
- `npm run dev` - Start backend in development mode (with nodemon)
- `npm run client` - Start frontend React app
- `npm run dev:all` - Start both backend and frontend together
- `npm run build` - Build frontend for production
- `npm run install:all` - Install all dependencies

### Backend Directory:
- `npm start` - Start server
- `npm run dev` - Start server with nodemon (auto-restart)

### Frontend Directory:
- `npm start` - Start React development server
- `npm run build` - Build for production
- `npm test` - Run tests

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure `.env` file
3. ✅ Start MongoDB
4. ✅ Run the application
5. ✅ Create admin user
6. ✅ Login and explore the system!

## Need Help?

- Check the main [README.md](./README.md) for more information
- Check [backend/README.md](./backend/README.md) for API documentation
- Review error messages in terminal/console

