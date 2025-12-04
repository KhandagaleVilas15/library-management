# Quick Start Guide

## Fastest Way to Run

### 1. Install Dependencies
```bash
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### 2. Setup Environment
Create `.env` file in root:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/library-management
JWT_SECRET=your-secret-key-here
```

### 3. Start MongoDB
```bash
# Windows
net start MongoDB

# Mac/Linux
mongod
```

### 4. Run Application
```bash
npm run dev:all
```

### 5. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### 6. Create Admin User
Register via frontend or use API:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@test.com","password":"admin123","role":"admin"}'
```

That's it! 🎉

For detailed instructions, see [SETUP.md](./SETUP.md)

