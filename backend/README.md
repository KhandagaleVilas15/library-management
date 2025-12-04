# Library Management System - Backend API

Backend API server for the Library Management System built with Node.js, Express, and MongoDB.

## Structure

```
backend/
├── server/
│   ├── config/          # Configuration files
│   ├── middleware/      # Express middleware
│   ├── models/          # MongoDB Mongoose models
│   ├── routes/          # API route handlers
│   ├── services/        # Business logic services
│   └── index.js         # Server entry point
└── package.json
```

## Features

- RESTful API with Express.js
- MongoDB database with Mongoose ODM
- JWT authentication
- Role-based access control
- File upload support (Multer)
- Email notifications
- AI-powered features
- Comprehensive error handling

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file in the root directory:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/library-management
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-key (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
```

3. Start the server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/2fa/setup` - Setup 2FA
- `POST /api/auth/2fa/verify` - Verify 2FA

### Books
- `GET /api/books` - Get all books (with filters)
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book (Librarian/Admin)
- `PUT /api/books/:id` - Update book (Librarian/Admin)
- `DELETE /api/books/:id` - Delete book (Admin)
- `POST /api/books/:id/reviews` - Add review

### Loans
- `GET /api/loans` - Get all loans
- `POST /api/loans/issue` - Issue book
- `POST /api/loans/return` - Return book
- `POST /api/loans/:id/renew` - Renew loan
- `GET /api/loans/my-loans` - Get user's loans

### Reservations
- `GET /api/reservations` - Get all reservations
- `POST /api/reservations` - Create reservation
- `DELETE /api/reservations/:id` - Cancel reservation

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/history` - Get borrowing history
- `GET /api/users/wishlist` - Get wishlist

### Fines
- `GET /api/fines` - Get all fines
- `POST /api/fines/:id/pay` - Pay fine
- `POST /api/fines/:id/waive` - Waive fine

### Reports
- `GET /api/reports/dashboard` - Dashboard statistics
- `GET /api/reports/loans` - Loans report
- `GET /api/reports/overdue` - Overdue books

### AI Features
- `POST /api/ai/search` - AI-powered search
- `GET /api/ai/recommendations` - Get recommendations
- `POST /api/ai/chatbot` - Chatbot assistance

## Services

### Email Service
Handles sending emails for notifications, reminders, and password resets.

### Notification Service
Manages in-app notifications and automatic reminders for due dates and overdue books.

## Models

- **User**: User accounts with roles and preferences
- **Book**: Book catalog with details and ratings
- **Loan**: Book loans with issue/return tracking
- **Reservation**: Book reservations with queue management
- **Fine**: Fine records and payment tracking
- **Notification**: In-app notifications

## Middleware

- **auth.js**: JWT authentication and role-based authorization
- **rate-limit**: API rate limiting (optional)

## Environment Variables

- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `OPENAI_API_KEY`: OpenAI API key for AI features
- `EMAIL_*`: Email service configuration

