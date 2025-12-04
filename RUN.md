# How to Run the Application

## 🚀 Quick Commands

### Install Everything
```bash
npm run install:all
```

### Run Everything (Backend + Frontend)
```bash
npm run dev:all
```

### Run Separately

**Backend only:**
```bash
npm run dev
# OR
cd backend && npm run dev
```

**Frontend only:**
```bash
npm run client
# OR
cd frontend && npm start
```

## 📋 Prerequisites Checklist

- [ ] Node.js installed (v14+)
- [ ] MongoDB installed and running
- [ ] Dependencies installed (`npm run install:all`)
- [ ] `.env` file created and configured
- [ ] MongoDB service started

## 🔧 Setup Steps

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment
Create `.env` in root directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/library-management
JWT_SECRET=your-secret-key
```

### 3. Start MongoDB
```bash
# Windows
net start MongoDB

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 4. Run Application
```bash
npm run dev:all
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Test**: http://localhost:5000/api/books

## 👤 First Admin User

After starting, create admin user:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@library.com",
    "password": "admin123",
    "role": "admin"
  }'
```

Then login at http://localhost:3000

## 🐛 Troubleshooting

### MongoDB Not Running
```bash
# Check if MongoDB is running
# Windows
sc query MongoDB

# Start MongoDB
net start MongoDB
```

### Port Already in Use
Change PORT in `.env` file or kill the process:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill
```

### Module Not Found
```bash
# Reinstall dependencies
npm run install:all
```

## 📚 More Information

- Detailed setup: [SETUP.md](./SETUP.md)
- Quick start: [QUICK_START.md](./QUICK_START.md)
- API docs: [backend/README.md](./backend/README.md)

