# Food Saver

Food Saver is a web app built to help reduce food waste by connecting food donors with NGOs and community organizations. It gives donors a simple way to post surplus food, lets NGOs view and claim available donations, and provides admins with tools to manage the platform.

The project is built as a full-stack application with a React frontend and an Express backend, with real-time updates and map-based donation tracking.

## What the app does

- Lets donors post food donations with details and photos
- Gives NGOs a dashboard to browse and accept available donations
- Supports real-time updates when new donations are posted or statuses change
- Includes role-based views for donors, NGOs, and admins
- Stores donation information and user accounts in MongoDB
- Handles automatic expiry checks for older donations

## Tech stack

### Frontend
- React with Vite
- Tailwind CSS
- React Router
- Axios
- Socket.io client

### Backend
- Node.js and Express
- MongoDB with Mongoose
- JWT authentication
- Socket.io
- Multer and Cloudinary for uploads
- node-cron for background jobs

## Project structure

```text
backend/
  config/
  controllers/
  jobs/
  middleware/
  models/
  routes/
  scripts/
  socket/
  uploads/

frontend/
  public/
  src/
    api/
    components/
    context/
    pages/
    utils/
```

## Getting started

### Prerequisites
- Node.js 18 or newer
- npm

### 1. Clone the repository

```bash
git clone https://github.com/kishore303/Food-Saver.git
cd Food-Saver
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder with values like:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/food_waste_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

If you do not provide a MongoDB URI, the app can fall back to a local in-memory database for testing.

### 3. Set up the frontend

Open a new terminal and run:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder with:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Run the app

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend:

```bash
cd frontend
npm run dev
```

The backend will run on `http://localhost:5000` and the frontend on `http://localhost:5173`.

## API documentation

Once the backend is running, you can view the API docs here:

```text
http://localhost:5000/api/docs
```

Some of the main endpoints include:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/donations`
- `GET /api/donations`
- `PUT /api/donations/:id/accept`
- `PUT /api/donations/:id/pickup`
- `PUT /api/donations/:id/complete`
- `GET /api/admin/stats`

## Real-time updates

The app uses Socket.io to send live notifications. NGOs receive updates when new donations are posted, and donors get updates when their donations change status.

## Testing

You can run the API test script with:

```bash
cd backend
node scripts/test-api.js
```

If the local database resets, you may need to restart the backend before running the test again.

