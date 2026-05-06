# FoodSaver

A full-stack web application for connecting food donors with NGOs to reduce food waste and fight hunger. Built with React (frontend) and Node.js/Express (backend), featuring real-time notifications via Socket.io and image uploads via Cloudinary.

## Features

- **User Roles**: Donors can post food donations, NGOs can browse and accept donations.
- **Real-time Updates**: Instant notifications for new donations using WebSockets.
- **Location-based Matching**: Map integration for finding nearby donations.
- **Admin Dashboard**: Manage users, donations, and system oversight.
- **Image Uploads**: Cloudinary integration for donation photos.
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router, Axios, Socket.io-client
- **Backend**: Node.js, Express.js, MongoDB, JWT, Socket.io, Cloudinary
- **Deployment**: (Add your deployment details here)

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Cloudinary account (for image uploads)

## Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/foodsaver.git
   cd foodsaver
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   ```
   - Create a `.env` file in `backend/` with:
     ```
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret
     CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
     CLOUDINARY_API_KEY=your_cloudinary_api_key
     CLOUDINARY_API_SECRET=your_cloudinary_api_secret
     BACKEND_URL=http://localhost:5000
     ```

3. **Frontend Setup**:
   ```bash
   cd ../frontend
   npm install
   ```
   - Create a `.env` file in `frontend/` with:
     ```
     VITE_API_BASE_URL=http://localhost:5000/api
     ```

4. **Start the Application**:
   - Backend: `cd backend && npm start`
   - Frontend: `cd frontend && npm run dev`
   - Access at `http://localhost:5173`

## Usage

- Register as a Donor or NGO.
- Donors: Post donations with details and photos.
- NGOs: Browse available donations on the map and accept them.
- Admins: Manage users and donations via the dashboard.

## API Endpoints

- **Auth**: `/api/auth/register`, `/api/auth/login`
- **Donations**: `/api/donations` (CRUD operations)
- **Admin**: `/api/admin/users`, `/api/admin/donations`
- Full API docs available at `/api/docs` (if Swagger is added).

## Contributing

1. Fork the repo.
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push: `git push origin feature-name`
5. Open a Pull Request.

## License

MIT License. See LICENSE file for details.

## Contact

For questions, reach out to [your email] or open an issue.