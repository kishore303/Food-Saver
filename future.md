### FoodSaver Project Overview

**FoodSaver** is a full-stack web application designed to connect food donors with NGOs to reduce food waste and address hunger. It allows donors to post surplus food donations (with details like type, quantity, location, and photos), and NGOs to browse, accept, and collect them. The app includes real-time notifications, location-based matching via maps, and an admin dashboard for oversight.

#### High-Level Architecture
- **Frontend**: Built with React (using Vite for development), Tailwind CSS for styling, and React Router for navigation. It uses Axios for API calls, Socket.io-client for real-time updates, and Context API for state management (e.g., AuthContext for user sessions, SocketContext for WebSocket connections).
- **Backend**: Node.js with Express.js, MongoDB for data storage, JWT for authentication, Socket.io for real-time features, and Cloudinary for image uploads. It includes middleware for auth, file uploads, and CORS.
- **Database**: MongoDB with two main models:
  - `User`: Stores user info (name, email, role: donor/ngo/admin, verification status, etc.).
  - `Donation`: Stores donation details (food type, quantity, location, images, status: posted/accepted/collected/expired).
- **Real-Time Features**: Uses Socket.io to notify NGOs of new donations instantly.
- **Deployment**: Not specified in code; assumes local development. Add Docker or cloud configs as needed.

#### Key Features and Workflows
1. **User Registration/Login**:
   - Users register as donors or NGOs via `/api/auth/register`.
   - Donors are auto-verified; NGOs start unverified (admin approval needed).
   - JWT tokens for session management.

2. **Donation Posting (Donors)**:
   - Donors create donations via `/api/donations` (POST), including location (lat/lng), expiry time, and optional image upload.
   - Images are uploaded to Cloudinary; local fallback if not configured.
   - Donations are broadcast to NGOs via Socket.io.

3. **Donation Browsing/Acceptance (NGOs)**:
   - NGOs view available donations on a map (using MapView component) or list.
   - Filter by food type, location, etc.
   - Accept donations via `/api/donations/:id/accept` (PUT), updating status and notifying donor.

4. **Admin Management**:
   - Admins verify NGOs, delete users/donations, and view stats via `/api/admin/*` endpoints.
   - Frontend has dedicated pages like ManageUsers, ManageDonations.

5. **Other Features**:
   - Expiry jobs: Background task (via `node-cron`) to mark expired donations.
   - Notifications: Bell icon for real-time alerts.
   - Protected routes: Auth checks for role-based access.

#### Project Structure
- **Root**:
  - `README.md`: Project docs (created recently).
  - `.gitignore`: Ignores node_modules, env files, logs, etc.
  - `package-lock.json`: Root-level lockfile (possibly for monorepo setup).

- **Backend (`/backend`)**:
  - `server.js`: Main entry point; sets up Express, Socket.io, DB connection.
  - `config/`: DB (`db.js`) and Cloudinary (`cloudinary.js`) configs.
  - `controllers/`: `authController.js` (register/login), `donationController.js` (CRUD for donations), `adminController.js` (user/donation management).
  - `middleware/`: `auth.js` (JWT verification), `upload.js` (multer for file handling).
  - `models/`: `User.js`, `Donation.js` (Mongoose schemas).
  - `routes/`: `auth.js`, `donations.js`, `admin.js`.
  - `jobs/`: `expiryJob.js` (cron for expiry checks).
  - `socket/`: `socketHandler.js` (WebSocket logic).
  - `scripts/`: `test-api.js` (E2E test script for API).
  - `uploads/`: Local image storage (fallback).

- **Frontend (`/frontend`)**:
  - `src/`: Main source.
    - `App.jsx`: Root component with routing.
    - `main.jsx`: Entry point.
    - `api/`: `axios.js` (API client setup).
    - `components/`: Reusable UI (e.g., `DonationCard.jsx`, `MapView.jsx`, `Navbar.jsx`, `NotificationBell.jsx`, `ProtectedRoute.jsx`, `Sidebar.jsx`, `StatusBadge.jsx`).
    - `context/`: `AuthContext.jsx` (user auth state), `SocketContext.jsx` (WebSocket state).
    - `pages/`: Role-based pages (e.g., `Landing.jsx`, `Login.jsx`, `Register.jsx`; donor/ngo/admin subfolders with dashboards, history, etc.).
    - `utils/`: `emailjs.js` (for email notifications, if used).
  - `public/`: Static assets.
  - Config files: `vite.config.js`, `tailwind.config.js`, `eslint.config.js`, `postcss.config.js`.

#### Key Dependencies
- **Backend**: express, mongoose, jsonwebtoken, bcryptjs, socket.io, cloudinary, multer, node-cron, cors, dotenv.
- **Frontend**: react, react-dom, react-router-dom, axios, socket.io-client, lucide-react (icons), react-toastify (notifications), tailwindcss, postcss, autoprefixer.

#### Setup and Running
1. Install deps: `npm install` in both backend and frontend.
2. Set up env vars (see README for examples).
3. Start backend: `cd backend && npm start` (runs on port 5000).
4. Start frontend: `cd frontend && npm run dev` (runs on port 5173).
5. Test: Use `node backend/scripts/test-api.js` for API tests.

#### Potential Improvements/Notes
- Add API docs (e.g., Swagger).
- Implement email notifications fully (EmailJS is imported but not used extensively).
- Add tests (currently only basic API script).
- Security: Ensure env vars are secure; add rate limiting.
- Scalability: Consider pagination for large donation lists.

This overview covers the core functionality, structure, and tech. If you need code snippets, diagrams, or changes, provide details!