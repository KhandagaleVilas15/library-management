# Library Management System

A comprehensive library management system built with Node.js, Express, React, and MongoDB. Features include user authentication, book management, loan tracking, reservations, fines, AI-powered search, and detailed reporting.

## Features

- **User Authentication & Authorization**
  - Login/Register with email
  - Two-factor authentication (2FA) for admins
  - Social login (Google, Microsoft)
  - Role-based access control (Admin, Librarian, Member, Guest)

- **Book Management**
  - Complete book catalog with search and filters
  - AI-powered natural language search
  - Book details with reviews and ratings
  - ISBN auto-fill using Open Library API
  - Inventory management

- **Loan Management**
  - Issue and return books
  - Renewal system
  - Overdue tracking
  - Automatic fine calculation

- **Reservation System**
  - Book reservations with queue management
  - Automatic notifications when books become available

- **Fines & Payments**
  - Automatic fine calculation
  - Payment tracking
  - Fine waiver system

- **Reports & Analytics**
  - Dashboard with statistics
  - Loan reports
  - Member activity reports
  - Popular books analysis
  - Export to Excel/PDF

- **AI Features**
  - Natural language search
  - Personalized recommendations
  - Smart notifications
  - Chatbot assistant

- **Notifications**
  - Due date reminders
  - Reservation alerts
  - Fine notifications
  - In-app notification center

## Project Structure

```
lab-managment/
├── backend/
│   ├── server/          # Backend API
│   │   ├── config/      # Database configuration
│   │   ├── middleware/  # Auth middleware
│   │   ├── models/      # MongoDB models
│   │   ├── routes/       # API routes
│   │   └── services/    # Business logic services
│   └── package.json     # Backend dependencies
├── frontend/
│   ├── src/             # React frontend
│   │   ├── components/  # Reusable components
│   │   ├── context/     # React context
│   │   ├── pages/       # Page components
│   │   └── services/    # API service layer
│   ├── public/          # Static files
│   └── package.json     # Frontend dependencies
├── package.json         # Root package.json
└── .env.example         # Environment variables template
```

## Quick Start

### Option 1: Docker (Recommended)

The easiest way to run the application:

```bash
# Start all services with Docker
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

For detailed Docker instructions, see [DOCKER.md](./DOCKER.md)

### Option 2: Local Development

For detailed setup instructions, see [SETUP.md](./SETUP.md) or [QUICK_START.md](./QUICK_START.md)

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

### Installation Steps

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Create `.env` file** (copy from `.env.example`)
   ```bash
   # Windows
   copy .env.example .env
   
   # Mac/Linux
   cp .env.example .env
   ```
   
   Edit `.env` and set:
   - `MONGODB_URI` (e.g., `mongodb://localhost:27017/library-management`)
   - `JWT_SECRET` (any random string)

3. **Start MongoDB** (if using local MongoDB)
   ```bash
   # Windows
   net start MongoDB
   
   # Mac/Linux
   mongod
   ```

4. **Run the application**
   ```bash
   npm run dev:all
   ```
   
   This starts:
   - Backend API: http://localhost:5000
   - Frontend App: http://localhost:3000

5. **Create Admin User**
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Admin","email":"admin@test.com","password":"admin123","role":"admin"}'
   ```

6. **Login** at http://localhost:3000 with your admin credentials

### Alternative: Run Separately

```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Frontend  
npm run client
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/2fa/setup` - Setup 2FA
- `POST /api/auth/2fa/verify` - Verify and enable 2FA

### Books
- `GET /api/books` - Get all books (with filters)
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book (Librarian/Admin)
- `PUT /api/books/:id` - Update book (Librarian/Admin)
- `DELETE /api/books/:id` - Delete book (Admin)
- `POST /api/books/:id/reviews` - Add review

### Loans
- `GET /api/loans` - Get all loans
- `POST /api/loans/issue` - Issue book (Librarian/Admin)
- `POST /api/loans/return` - Return book (Librarian/Admin)
- `POST /api/loans/:id/renew` - Renew loan
- `GET /api/loans/my-loans` - Get current user's loans

### Reservations
- `GET /api/reservations` - Get all reservations
- `POST /api/reservations` - Create reservation
- `DELETE /api/reservations/:id` - Cancel reservation
- `GET /api/reservations/my-reservations` - Get user's reservations

### Fines
- `GET /api/fines` - Get all fines
- `POST /api/fines/:id/pay` - Pay fine
- `POST /api/fines/:id/waive` - Waive fine (Admin/Librarian)

### Reports
- `GET /api/reports/dashboard` - Dashboard statistics
- `GET /api/reports/loans` - Loans report
- `GET /api/reports/overdue` - Overdue books report
- `GET /api/reports/member-activity` - Member activity report

### AI Features
- `POST /api/ai/search` - AI-powered search
- `GET /api/ai/recommendations` - Personalized recommendations
- `POST /api/ai/chatbot` - Chatbot assistance

## User Roles

- **Admin**: Full system access, user management, inventory control
- **Librarian**: Book management, issue/return books, manage reservations
- **Member**: Browse books, reserve, view history, renew books
- **Guest**: Limited browsing only

## Technologies Used

- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Frontend**: React, React Router, Axios
- **Authentication**: JWT, Passport.js, Speakeasy (2FA)
- **AI**: OpenAI API (optional)
- **File Upload**: Multer
- **Reports**: PDFKit, ExcelJS

## License

ISC

