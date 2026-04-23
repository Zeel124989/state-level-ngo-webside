# 🌿 SevaSetu — NGO Management System

A full-stack MERN application for managing NGO volunteers, events, approvals, and monthly reports across Gujarat.

**GitHub Repository:** [https://github.com/Zeel124989/state-level-ngo-webside.git](https://github.com/Zeel124989/state-level-ngo-webside.git)

---

## 📁 Project Structure

```
ngo-app/
├── backend/                   # Node.js + Express + MongoDB
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   ├── storage.js         # Multer / Cloudinary config
│   │   └── seed.js            # Database seeder
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── userController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + adminOnly
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   └── Report.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── users.js
│   │   └── reports.js
│   ├── uploads/               # Local image storage (auto-created)
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/                  # React 18
    ├── public/index.html
    └── src/
        ├── components/
        │   ├── common/        # Navbar, Footer, EventCard
        │   └── volunteer/     # EventForm
        ├── context/
        │   └── AuthContext.js
        ├── pages/
        │   ├── HomePage.js
        │   ├── LoginPage.js
        │   ├── VolunteerDashboard.js
        │   ├── AdminDashboard.js
        │   ├── EventDetailPage.js
        │   └── NotFoundPage.js
        ├── utils/
        │   ├── api.js         # Axios instance + all API calls
        │   └── constants.js   # Districts, talukas, platforms
        ├── App.js
        ├── index.js
        ├── index.css
        └── package.json
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local install or MongoDB Atlas free tier)
- **npm** v9+

---

### 1. Clone / Extract the project

```bash
cd ngo-app
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ngo_management
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
STORAGE_MODE=local
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**Seed the database** (creates admin + sample volunteers + events):

```bash
npm run seed
```

**Start the backend:**

```bash
npm run dev       # development (nodemon)
# or
npm start         # production
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔐 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ngo.org | admin123 |
| Volunteer | rahul@ngo.org | volunteer123 |
| Volunteer | priya@ngo.org | volunteer123 |

Login with **email OR phone number**.

---

## 📡 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Login with email/phone + password |
| GET | `/api/auth/me` | Private | Get current user |
| PUT | `/api/auth/update-password` | Private | Change password |

### Events
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/events/public` | Public | Homepage events (highlighted, upcoming, gallery) |
| GET | `/api/events` | Admin | All events with filters |
| GET | `/api/events/my-events` | Volunteer | Own events |
| GET | `/api/events/stats` | Admin | Dashboard statistics |
| POST | `/api/events` | Volunteer/Admin | Create event (multipart/form-data) |
| PUT | `/api/events/:id` | Private | Update event |
| PATCH | `/api/events/:id/review` | Admin | Approve / Reject |
| PATCH | `/api/events/:id/highlight` | Admin | Toggle featured |
| DELETE | `/api/events/:id` | Admin | Delete event |

**Event Create/Update fields:**
```
title, description, taluka, district, date,
platforms (JSON array), isUpcoming (boolean string),
media[] (file uploads, max 5)
```

**Review body:**
```json
{ "action": "approve|reject", "rejectionReason": "...", "isHighlighted": true }
```

### Users
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | Admin | All volunteers (search, filter, paginate) |
| POST | `/api/users` | Admin | Create volunteer |
| GET | `/api/users/:id` | Admin | Volunteer + event stats |
| PUT | `/api/users/:id` | Admin | Update volunteer |
| DELETE | `/api/users/:id` | Admin | Delete volunteer |
| GET | `/api/users/profile` | Private | Own profile |
| PUT | `/api/users/profile` | Private | Update own profile |

### Reports
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/reports` | Admin | All reports (last 12 months) |
| POST | `/api/reports/generate` | Admin | Manually generate report |
| GET | `/api/reports/:year/:month` | Admin | Get specific month's report |

---

## 🗄️ Database Schema

### User
```js
{
  name, email, phone, password (hashed),
  role: "admin" | "volunteer",
  volunteerId: "VOL-001",       // auto-generated
  taluka, district,             // Gujarat location
  isActive, lastLogin, avatar
}
```

### Event
```js
{
  title, description,
  location: { taluka, district },
  date,
  postedBy: ObjectId(User),
  status: "pending" | "approved" | "rejected",
  rejectionReason,
  platforms: ["instagram", "facebook", "whatsapp"],
  media: [{ url, publicId, type, filename }],
  isHighlighted, isUpcoming,
  approvedBy: ObjectId(User), approvedAt,
  views, tags
}
```

### Report
```js
{
  month (1-12), year,
  totalEvents, approvedEvents, pendingEvents,
  totalVolunteers,
  topVolunteers: [{ volunteer, name, eventCount, districts }],
  districtBreakdown: [{ district, eventCount }],
  highlightedEvents: [{ event, title, mediaUrl }],
  generatedAt
}
```

---

## ☁️ Cloudinary Setup (Optional)

To use Cloudinary instead of local storage:

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Update `.env`:

```env
STORAGE_MODE=cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🌐 Production Deployment

### Backend (Railway / Render / VPS)

1. Set all environment variables
2. Set `MONGO_URI` to MongoDB Atlas connection string
3. Set `NODE_ENV=production`
4. Set `CLIENT_URL` to your frontend domain

### Frontend (Vercel / Netlify)

1. Set `REACT_APP_API_URL=https://your-backend-domain.com/api`
2. Build: `npm run build`

---

## ✨ Features Summary

| Feature | Status |
|---------|--------|
| Email/Phone login | ✅ |
| JWT authentication | ✅ |
| Role-based access (Admin/Volunteer) | ✅ |
| Volunteer event upload with photos | ✅ |
| Platform selection (Instagram/FB/WhatsApp) | ✅ |
| Admin approve/reject workflow | ✅ |
| Event highlighting/featuring | ✅ |
| Upcoming events toggle | ✅ |
| Auto monthly report generation | ✅ |
| Cron job (1st of each month) | ✅ |
| District/Taluka filter (all 33 Gujarat districts) | ✅ |
| Image upload (local or Cloudinary) | ✅ |
| Volunteer management (CRUD) | ✅ |
| Search events/volunteers | ✅ |
| Charts and analytics | ✅ |
| Responsive design | ✅ |
| Beautiful homepage with gallery | ✅ |

---

## 🛠 Tech Stack

- **Frontend:** React 18, React Router v6, Axios, Recharts, React Dropzone, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose, JWT, Multer, node-cron, bcryptjs
- **Database:** MongoDB
- **Storage:** Local filesystem or Cloudinary
- **Fonts:** Outfit + Playfair Display (Google Fonts)
