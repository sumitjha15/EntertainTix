# Entertainment Ticketing Platform

A full-stack entertainment ticketing platform where users can discover, book, and manage tickets for movies, live concerts, sports events, theatre shows, and other entertainment events.

## Features

### User Features
- **Authentication**: Register, login, password recovery with JWT-based sessions
- **Location-based**: Geolocation detection and city selection for personalized content
- **Event Discovery**: Browse by category, search, and filter events
- **Seat Selection**: Interactive seat map with real-time availability updates via WebSocket
- **Booking System**: Lock seats, apply promo codes, and complete payments
- **Order Management**: View bookings, download tickets as PDF, cancel bookings
- **Notifications**: Configurable email/SMS/push notification preferences

### Admin Features
- **Dashboard**: Real-time statistics, revenue tracking, recent activity
- **Event Management**: Create, edit, duplicate, cancel events with seat configuration
- **Venue Management**: Manage venues across multiple cities
- **Booking Management**: View all bookings, process cancellations/refunds
- **Promo Codes**: Create and manage promotional offers
- **User Management**: View users, enable/disable accounts
- **Reports**: Sales analytics, popular events, revenue charts

## Tech Stack

### Backend
- Node.js with Express.js
- SQLite with Sequelize ORM
- JWT for authentication
- Socket.io for real-time updates
- Node-cron for scheduled tasks
- PDFKit for ticket generation
- QRCode for booking verification

### Frontend
- React 18 with Vite
- React Router v6
- Tailwind CSS
- Axios for API calls
- Socket.io-client
- React Hot Toast for notifications

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd /testbed
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

### Database Setup

Seed the database with sample data:
```bash
cd backend
npm run seed
```

This creates:
- Admin user: `admin@tickets.com` / `admin123`
- Test user: `user@example.com` / `password123`
- Sample cities, venues, events, and promo codes

### Running the Application

1. Start the backend server:
```bash
cd backend
npm start
```
Server runs on http://localhost:5000

2. In a new terminal, start the frontend:
```bash
cd frontend
npm run dev
```
Frontend runs on http://localhost:3000

## Project Structure

```
/testbed
├── backend/
│   ├── src/
│   │   ├── config/         # Database and JWT configuration
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth and validation middleware
│   │   ├── models/         # Sequelize models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Email, PDF, scheduler services
│   │   ├── socket/         # WebSocket handlers
│   │   ├── utils/          # Helper functions
│   │   └── index.js        # Main server file
│   ├── database/           # SQLite database file
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context providers
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API and socket services
│   │   ├── utils/          # Helper functions
│   │   ├── App.jsx         # Main app with routes
│   │   └── main.jsx        # Entry point
│   └── package.json
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password

### Events
- `GET /api/events` - List events with filters
- `GET /api/events/:id` - Get event details
- `GET /api/events/featured` - Featured events
- `GET /api/events/trending` - Trending events
- `GET /api/events/search` - Search events
- `GET /api/events/category/:category` - Events by category
- `GET /api/events/show/:showId/seats` - Get seats for a show

### Bookings
- `POST /api/bookings/lock-seats` - Lock selected seats
- `POST /api/bookings/unlock-seats` - Release seat locks
- `POST /api/bookings/validate-promo` - Validate promo code
- `GET /api/bookings/offers` - Available offers
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - User's bookings
- `GET /api/bookings/:id` - Booking details
- `POST /api/bookings/:id/cancel` - Cancel booking
- `GET /api/bookings/:id/download` - Download ticket PDF

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET/POST /api/admin/events` - Event management
- `GET/POST /api/admin/venues` - Venue management
- `GET/POST /api/admin/promo-codes` - Promo code management
- `GET /api/admin/bookings` - All bookings
- `GET /api/admin/users` - User management
- `GET /api/admin/reports/*` - Analytics reports

## Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
SEAT_LOCK_DURATION_MINUTES=5
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Key Features Implementation

### Seat Locking
- Seats are locked for 5 minutes when selected
- Automatic release via cron job if payment not completed
- Real-time updates via WebSocket to other users

### Payment Simulation
- Simulated payment processing (90% success rate)
- Support for multiple payment methods
- Transaction ID generation

### Ticket Generation
- PDF tickets with QR codes
- Booking details and terms
- Downloadable from booking history

### Promo Codes
- Percentage or flat discounts
- Minimum purchase requirements
- Usage limits (total and per-user)
- Category/event specific offers

## Demo Credentials

**Admin:**
- Email: admin@tickets.com
- Password: admin123

**User:**
- Email: user@example.com
- Password: password123

## License

MIT License
