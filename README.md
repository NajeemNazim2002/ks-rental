# 🚗 KS Rental Service — Full-Stack Website

A complete vehicle rental platform built with **React + Vite** (frontend) and **Node.js + Express + SQLite** (backend).

---

## 📁 Project Structure

```
ks-rental/
├── backend/                  # Node.js + Express API
│   ├── middleware/
│   │   └── auth.js           # JWT auth middleware
│   ├── routes/
│   │   ├── auth.js           # Login / Register
│   │   ├── vehicles.js       # Fleet CRUD
│   │   ├── bookings.js       # Booking management
│   │   └── other.js          # Reviews + Users
│   ├── seed.js               # DB schema + seed data
│   ├── server.js             # Express app entry point
│   └── package.json
│
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js     # All API calls (fetch wrapper)
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global auth state (JWT)
│   │   ├── components/
│   │   │   ├── ui.jsx        # Badge, Stars, Toast, Spinner
│   │   │   └── Modals.jsx    # Booking, Payment, Review modals
│   │   ├── pages/
│   │   │   ├── Landing.jsx   # Public landing page
│   │   │   ├── AuthPage.jsx  # Login + Register
│   │   │   ├── CustomerDash.jsx  # Customer portal
│   │   │   └── AdminDash.jsx # Admin dashboard
│   │   ├── App.jsx           # Root router
│   │   ├── main.jsx          # React entry point
│   │   └── index.css         # Global styles
│   ├── index.html
│   ├── vite.config.js        # Vite + proxy to :5000
│   └── package.json
│
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** v18+ (https://nodejs.org)
- **npm** v9+

### 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Seed the database

```bash
cd backend
node seed.js
# ✅ Database seeded successfully!
```

This creates `backend/ks_rental.db` with sample vehicles, bookings, customers, and reviews.

### 3. Start the backend

```bash
cd backend
npm run dev        # with auto-reload (nodemon)
# or
npm start          # production mode
```

API runs at **http://localhost:5000**

### 4. Start the frontend

```bash
cd frontend
npm run dev
```

App runs at **http://localhost:5173** (Vite proxies `/api` → `:5000`)

---

## 🔑 Demo Login Credentials

| Role     | Email              | Password   |
|----------|--------------------|------------|
| Admin    | admin@ks.com       | admin123   |
| Customer | customer@ks.com    | cust123    |
| Customer | priya@email.com    | pass123    |

---

## 🗃️ API Endpoints

### Auth
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| POST   | /api/auth/login      | Login               |
| POST   | /api/auth/register   | Register            |

### Vehicles (public read, admin write)
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| GET    | /api/vehicles        | List all vehicles   |
| GET    | /api/vehicles/:id    | Get one vehicle     |
| POST   | /api/vehicles        | Add vehicle (admin) |
| PATCH  | /api/vehicles/:id    | Update (admin)      |
| DELETE | /api/vehicles/:id    | Delete (admin)      |

### Bookings (authenticated)
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/bookings               | Get all / own bookings   |
| POST   | /api/bookings               | Create booking           |
| PATCH  | /api/bookings/:id/pay       | Mark as paid             |
| PATCH  | /api/bookings/:id/status    | Update status (admin)    |

### Reviews
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/reviews                | Approved reviews (public)|
| GET    | /api/reviews/all            | All reviews (admin)      |
| POST   | /api/reviews                | Submit review            |
| PATCH  | /api/reviews/:id/approve    | Approve (admin)          |
| DELETE | /api/reviews/:id            | Delete (admin)           |

### Users
| Method | Endpoint          | Description            |
|--------|-------------------|------------------------|
| GET    | /api/users/me     | Own profile            |
| PATCH  | /api/users/me     | Update own profile     |
| GET    | /api/users        | All users (admin)      |
| GET    | /api/users/stats  | Dashboard stats (admin)|

---

## 🌟 Features

### Public Landing Page
- Hero section with parallax background
- Live fleet preview from API
- Customer reviews
- Stats counter

### Customer Portal
- **Browse Vehicles** — filter by cars/bikes, see availability
- **Book a Vehicle** — date picker, location selector, price calculator
- **Pay** — card or PayPal flow (simulated)
- **My Bookings** — view all bookings, pay pending, leave reviews
- **My Profile** — personal stats and account info

### Admin Dashboard
- **Overview** — 6 live stat cards + recent bookings table
- **Fleet Management** — add/update/remove vehicles, change status
- **Booking Management** — activate, complete, cancel bookings
- **Customer List** — full customer directory with spend history
- **Reviews** — approve or delete pending reviews
- **GPS Tracking** — map view of active rentals

---

## 🔧 Environment Variables (optional)

Create `backend/.env`:

```env
PORT=5000
JWT_SECRET=your-secret-key-here
```

---

## 🚀 Production Build

```bash
# Build frontend
cd frontend && npm run build

# Start backend (serves frontend too)
cd backend && npm start
# Visit http://localhost:5000
```

The Express server automatically serves the React build from `frontend/dist` in production.
