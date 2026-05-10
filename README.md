# LocalServ — Local Services Booking Platform

> A production-ready, full-stack MERN application connecting customers with verified local service professionals.

---

## 🚀 Features

### Customer
- Browse and filter services by category, city, and area
- View service details with provider profile and pricing
- Book services with date/time scheduling and optional image upload
- Full booking status tracking with visual timeline
- Reschedule or cancel bookings (when Requested/Confirmed)
- Submit one review per completed booking (1-5 stars + comment)

### Service Provider
- Register and build a profile (bio, categories, portfolio images)
- Toggle availability on/off to pause new bookings
- Accept, reject, start, and complete booking requests
- Upload before/after work photos and add work notes on completion
- Manage service listings (create, edit, delete)

### Admin
- Approve or reject provider accounts
- CRUD management for service categories
- Platform-wide booking oversight with status filters
- Review moderation (show/hide individual reviews)
- Dashboard with real-time platform statistics

---

## 🗄️ Database Schema

```
User ──────────────────────────────────────────────
  _id, name, email, password(hashed), role, phone, city

ServiceProvider ───────────────────────────────────
  userId → User
  bio, profileImage, categories[] → Category
  experience, portfolioImages[], city, area
  isApproved, isAvailable, avgRating, totalReviews

Category ──────────────────────────────────────────
  _id, name, description, icon, isActive

Service ───────────────────────────────────────────
  providerId → ServiceProvider
  categoryId → Category
  title, description, basePrice, priceUnit, city, area, images[]

Booking ───────────────────────────────────────────
  customerId → User
  serviceId → Service
  providerId → ServiceProvider
  address{street, city, area}
  scheduledDate, scheduledTime, notes, images[]
  status: Requested | Confirmed | In-progress | Completed | Cancelled
  priceSnapshot{basePrice, priceUnit}
  workNotes, beforeImages[], afterImages[]
  cancelledBy, cancelReason, rescheduledDate, rescheduledTime

Review ────────────────────────────────────────────
  bookingId → Booking (unique)
  customerId → User
  providerId → ServiceProvider
  rating(1-5), comment, isModerated, isHidden
```

---

## 🛠️ Tech Stack

| Layer       | Technology                                    |
|-------------|-----------------------------------------------|
| Frontend    | React.js (Vite), Tailwind CSS v4, React Router v6 |
| Backend     | Node.js, Express.js, REST API                 |
| Database    | MongoDB with Mongoose ORM                     |
| Auth        | JWT (access + refresh tokens), bcryptjs       |
| File Upload | Cloudinary + Multer (memoryStorage)           |
| Deployment  | Vercel (frontend), Render (backend), MongoDB Atlas |

---

## 📁 Project Structure

```
buildathon/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── api/axios.js       # Axios with auth interceptors
│   │   ├── components/        # Reusable components
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ServiceCard.jsx
│   │   │   ├── StarRating.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── ServicesPage.jsx
│   │   │   ├── ServiceDetailPage.jsx
│   │   │   ├── ProviderProfilePage.jsx
│   │   │   ├── customer/
│   │   │   │   ├── CustomerDashboard.jsx
│   │   │   │   ├── CustomerBookingsPage.jsx
│   │   │   │   ├── BookingDetailPage.jsx
│   │   │   │   └── BookingFormPage.jsx
│   │   │   ├── provider/
│   │   │   │   ├── ProviderDashboard.jsx
│   │   │   │   ├── ProviderBookingsPage.jsx
│   │   │   │   ├── ProviderBookingDetail.jsx
│   │   │   │   ├── ProviderServicesPage.jsx
│   │   │   │   └── ProviderProfileEditPage.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── AdminProvidersPage.jsx
│   │   │       ├── AdminCategoriesPage.jsx
│   │   │       ├── AdminBookingsPage.jsx
│   │   │       └── AdminReviewsPage.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   └── .env
│
└── server/                    # Express backend
    ├── config/
    │   ├── db.js              # MongoDB connection
    │   └── cloudinary.js      # Cloudinary config
    ├── controllers/           # Business logic
    │   ├── authController.js
    │   ├── categoryController.js
    │   ├── serviceController.js
    │   ├── providerController.js
    │   ├── bookingController.js
    │   ├── reviewController.js
    │   └── adminController.js
    ├── middleware/
    │   ├── authMiddleware.js   # JWT verification
    │   ├── roleMiddleware.js   # Role-based access
    │   ├── uploadMiddleware.js # Multer + Cloudinary
    │   └── errorHandler.js    # Centralized error handler
    ├── models/
    │   ├── User.js
    │   ├── ServiceProvider.js
    │   ├── Category.js
    │   ├── Service.js
    │   ├── Booking.js
    │   └── Review.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── categoryRoutes.js
    │   ├── serviceRoutes.js
    │   ├── providerRoutes.js
    │   ├── bookingRoutes.js
    │   ├── reviewRoutes.js
    │   └── adminRoutes.js
    ├── utils/
    │   └── seed.js            # Database seeder
    ├── index.js               # Server entry point
    └── .env
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account

### 1. Clone and navigate
```bash
git clone <your-repo-url>
cd buildathon
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Fill in your MongoDB URI, JWT secrets, and Cloudinary credentials in .env
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
# .env already set to http://localhost:5000/api
npm run dev
```

### 4. Seed the Database
```bash
cd server
npm run seed
```

**Seeded accounts:**
| Role     | Email                       | Password  |
|----------|-----------------------------|-----------|
| Admin    | admin@localservices.com     | Admin@123 |
| Customer | customer@test.com           | Test@123  |
| Provider | provider@test.com           | Test@123  |

---

## 🌍 Deployment

### Backend → Render
1. Create a Render **Web Service** pointing to `/server`
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add all environment variables from `.env.example`

### Frontend → Vercel
1. Import the `/client` directory
2. Set `VITE_API_URL` to your Render backend URL
3. Deploy

### Database → MongoDB Atlas
1. Create a free cluster
2. Add your IP or `0.0.0.0/0` to IP whitelist
3. Copy the connection string to `MONGODB_URI`

---

## 🔐 API Routes Summary

| Method | Endpoint                        | Access           |
|--------|---------------------------------|------------------|
| POST   | /api/auth/register              | Public           |
| POST   | /api/auth/login                 | Public           |
| GET    | /api/auth/me                    | Private          |
| GET    | /api/categories                 | Public           |
| POST   | /api/categories                 | Admin            |
| GET    | /api/services                   | Public           |
| POST   | /api/services                   | Provider         |
| GET    | /api/providers                  | Public           |
| PUT    | /api/providers/profile          | Provider         |
| POST   | /api/bookings                   | Customer         |
| PUT    | /api/bookings/:id/confirm       | Provider         |
| PUT    | /api/bookings/:id/complete      | Provider         |
| PUT    | /api/bookings/:id/cancel        | Customer         |
| POST   | /api/reviews                    | Customer         |
| GET    | /api/admin/dashboard            | Admin            |
| PUT    | /api/admin/providers/:id/approve| Admin            |

---

## 📸 Key Design Decisions

- **JWT Dual-token**: Access token (15min) + refresh token (7d), both stored as httpOnly cookies + localStorage for SPA compatibility
- **Booking Status Machine**: Strict state transitions enforced server-side
- **Provider Approval Gate**: Unapproved providers cannot create services or accept bookings
- **Availability Toggle**: When unavailable, booking creation is blocked at the API level
- **Review Uniqueness**: Enforced via MongoDB unique index on `bookingId` in Review schema
- **Price Snapshot**: `priceSnapshot` field captures pricing at booking time, preventing retroactive changes

---

## 🏗️ Built With

- [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Express.js](https://expressjs.com/)
- [Mongoose](https://mongoosejs.com/)
- [Cloudinary](https://cloudinary.com/)
- [JWT](https://jwt.io/)
