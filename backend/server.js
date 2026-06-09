const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const startExpiryJob = require('./jobs/expiryJob');
const socketHandler = require('./socket/socketHandler');
const User = require('./models/User');

// Load environment variables first
dotenv.config();

// Connect to MongoDB and seed default admin
const seedAdmin = async () => {
  await connectDB();
  const existing = await User.findOne({ role: 'admin' });
  if (!existing) {
    await User.create({
      name: 'Super Admin',
      email: 'admin@foodsaver.com',
      password: 'Admin@1234',
      role: 'admin',
      isVerified: true,
    });
    console.log('🔑 Default admin created — Email: admin@foodsaver.com | Password: Admin@1234');
  }
};
seedAdmin();

const app = express();
const server = http.createServer(app);

// Configure Socket.io with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Make io accessible in route handlers via req.app.get('io')
app.set('io', io);

// ── Middleware ────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply rate limiting to all API requests
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api', apiLimiter);

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health Check ──────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── API Documentation (Interactive UI) ─────────────────────────────
app.get('/api/docs', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>FoodSaver API Documentation</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
      <style>
        :root {
          --bg-main: #0B0F19;
          --bg-card: rgba(17, 24, 39, 0.7);
          --text-primary: #F3F4F6;
          --text-secondary: #9CA3AF;
          --accent-primary: #6366F1;
          --accent-secondary: #EC4899;
          --border: rgba(255, 255, 255, 0.08);
          --get-color: #10B981;
          --post-color: #3B82F6;
          --put-color: #F59E0B;
          --delete-color: #EF4444;
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: 'Outfit', sans-serif;
          background: radial-gradient(circle at 50% 0%, #1e1b4b 0%, var(--bg-main) 70%);
          color: var(--text-primary);
          line-height: 1.6;
          padding-bottom: 5rem;
          min-height: 100vh;
        }

        header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 2.5rem 10%;
          border-bottom: 1px solid var(--border);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(11, 15, 25, 0.8);
        }

        .logo {
          font-size: 1.8rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .health-badge {
          background: rgba(16, 185, 129, 0.15);
          color: var(--get-color);
          border: 1px solid rgba(16, 185, 129, 0.3);
          padding: 0.4rem 1rem;
          border-radius: 9999px;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .container {
          max-width: 1200px;
          margin: 3rem auto;
          padding: 0 1.5rem;
        }

        .intro {
          margin-bottom: 4rem;
          text-align: center;
        }

        .intro h1 {
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 1rem;
          letter-spacing: -0.05em;
        }

        .intro p {
          color: var(--text-secondary);
          font-size: 1.2rem;
          max-width: 700px;
          margin: 0 auto;
        }

        .section-title {
          font-size: 1.8rem;
          font-weight: 600;
          margin: 3rem 0 1.5rem;
          border-left: 4px solid var(--accent-primary);
          padding-left: 0.8rem;
          color: #fff;
        }

        .grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
        }

        .endpoint-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          backdrop-filter: blur(8px);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .endpoint-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 0 15px rgba(99, 102, 241, 0.15);
          border-color: rgba(99, 102, 241, 0.3);
        }

        .endpoint-header {
          display: flex;
          align-items: center;
          padding: 1.25rem 1.5rem;
          background: rgba(255, 255, 255, 0.02);
          border-bottom: 1px solid var(--border);
          cursor: pointer;
        }

        .method {
          font-size: 0.85rem;
          font-weight: 700;
          padding: 0.3rem 0.8rem;
          border-radius: 6px;
          text-transform: uppercase;
          margin-right: 1.25rem;
          min-width: 75px;
          text-align: center;
        }

        .method.GET { background: rgba(16, 185, 129, 0.1); color: var(--get-color); border: 1px solid rgba(16, 185, 129, 0.3); }
        .method.POST { background: rgba(59, 130, 246, 0.1); color: var(--post-color); border: 1px solid rgba(59, 130, 246, 0.3); }
        .method.PUT { background: rgba(245, 158, 11, 0.1); color: var(--put-color); border: 1px solid rgba(245, 158, 11, 0.3); }
        .method.DELETE { background: rgba(239, 68, 68, 0.1); color: var(--delete-color); border: 1px solid rgba(239, 68, 68, 0.3); }

        .path {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 500;
          color: #fff;
          font-size: 1.05rem;
          flex-grow: 1;
        }

        .desc {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        .endpoint-details {
          padding: 1.5rem;
          background: rgba(0, 0, 0, 0.15);
        }

        .details-title {
          font-size: 0.9rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
          margin-bottom: 0.75rem;
        }

        pre {
          background: rgba(0, 0, 0, 0.4);
          padding: 1rem;
          border-radius: 8px;
          border: 1px solid var(--border);
          overflow-x: auto;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          color: #A5F3FC;
          margin-bottom: 1.5rem;
        }

        .auth-note {
          background: rgba(99, 102, 241, 0.08);
          border: 1px solid rgba(99, 102, 241, 0.2);
          color: #C7D2FE;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.9rem;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .parameter-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 1.5rem;
        }

        .parameter-table th, .parameter-table td {
          padding: 0.75rem 1rem;
          text-align: left;
          border-bottom: 1px solid var(--border);
          font-size: 0.9rem;
        }

        .parameter-table th {
          color: #fff;
          font-weight: 600;
          background: rgba(255, 255, 255, 0.02);
        }

        .param-name {
          font-family: 'JetBrains Mono', monospace;
          color: var(--accent-secondary);
          font-weight: 500;
        }

        .param-type {
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-style: italic;
        }

        .param-req {
          color: var(--delete-color);
          font-weight: 600;
          font-size: 0.8rem;
        }
      </style>
    </head>
    <body>
      <header>
        <div class="logo">FoodSaver API</div>
        <div class="health-badge">● Systems Operational</div>
      </header>

      <div class="container">
        <div class="intro">
          <h1>FoodSaver REST API Documentation</h1>
          <p>Complete backend specification, endpoint parameters, authentication mechanisms, and expected request/response models.</p>
        </div>

        <!-- AUTH ENDPOINTS -->
        <h2 class="section-title">Authentication Endpoints</h2>
        <div class="grid">
          <div class="endpoint-card">
            <div class="endpoint-header">
              <span class="method POST">POST</span>
              <span class="path">/api/auth/register</span>
              <span class="desc">Register a new Donor or NGO user</span>
            </div>
            <div class="endpoint-details">
              <div class="details-title">Request Body (JSON)</div>
              <pre>{
  "name": "John NGO",
  "email": "john@ngo.org",
  "password": "Password123",
  "role": "ngo", // "donor" or "ngo"
  "phone": "9876543210",
  "organization": "Helping Hands" // Required for NGOs only
}</pre>
              <div class="details-title">Response (201 Created)</div>
              <pre>{
  "token": "JWT_TOKEN_HERE",
  "user": {
    "_id": "user_id_here",
    "name": "John NGO",
    "email": "john@ngo.org",
    "role": "ngo",
    "isVerified": false
  }
}</pre>
            </div>
          </div>

          <div class="endpoint-card">
            <div class="endpoint-header">
              <span class="method POST">POST</span>
              <span class="path">/api/auth/login</span>
              <span class="desc">Authenticate user and retrieve token</span>
            </div>
            <div class="endpoint-details">
              <div class="details-title">Request Body (JSON)</div>
              <pre>{
  "email": "john@ngo.org",
  "password": "Password123"
}</pre>
              <div class="details-title">Response (200 OK)</div>
              <pre>{
  "token": "JWT_TOKEN_HERE",
  "user": {
    "_id": "user_id_here",
    "name": "John NGO",
    "role": "ngo"
  }
}</pre>
            </div>
          </div>
        </div>

        <!-- DONATION ENDPOINTS -->
        <h2 class="section-title">Donation Endpoints</h2>
        <div class="grid">
          <div class="endpoint-card">
            <div class="endpoint-header">
              <span class="method POST">POST</span>
              <span class="path">/api/donations</span>
              <span class="desc">Create a new surplus food donation (Donor only)</span>
            </div>
            <div class="endpoint-details">
              <div class="auth-note">🔑 Authorization header required: <code>Bearer [token]</code></div>
              <div class="details-title">Request Body (Multipart Form)</div>
              <table class="parameter-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Required</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="param-name">foodType</td>
                    <td class="param-type">String</td>
                    <td class="param-req">Yes</td>
                    <td>Either "veg" or "non-veg"</td>
                  </tr>
                  <tr>
                    <td class="param-name">quantity</td>
                    <td class="param-type">Number</td>
                    <td class="param-req">Yes</td>
                    <td>Number of people it serves</td>
                  </tr>
                  <tr>
                    <td class="param-name">description</td>
                    <td class="param-type">String</td>
                    <td class="param-req">No</td>
                    <td>Food items description</td>
                  </tr>
                  <tr>
                    <td class="param-name">lat</td>
                    <td class="param-type">Number</td>
                    <td class="param-req">Yes</td>
                    <td>Latitude of pickup location</td>
                  </tr>
                  <tr>
                    <td class="param-name">lng</td>
                    <td class="param-type">Number</td>
                    <td class="param-req">Yes</td>
                    <td>Longitude of pickup location</td>
                  </tr>
                  <tr>
                    <td class="param-name">address</td>
                    <td class="param-type">String</td>
                    <td class="param-req">Yes</td>
                    <td>Textual representation of address</td>
                  </tr>
                  <tr>
                    <td class="param-name">image</td>
                    <td class="param-type">File</td>
                    <td class="param-req">No</td>
                    <td>Optional JPEG/PNG image upload</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="endpoint-card">
            <div class="endpoint-header">
              <span class="method GET">GET</span>
              <span class="path">/api/donations</span>
              <span class="desc">Retrieve active available donations (NGO/Admin only)</span>
            </div>
            <div class="endpoint-details">
              <div class="auth-note">🔑 Authorization header required: <code>Bearer [token]</code></div>
              <div class="details-title">Query Parameters</div>
              <table class="parameter-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="param-name">foodType</td>
                    <td class="param-type">String</td>
                    <td>Filter by "veg" or "non-veg"</td>
                  </tr>
                  <tr>
                    <td class="param-name">minQuantity</td>
                    <td class="param-type">Number</td>
                    <td>Filter by minimum number of portions</td>
                  </tr>
                  <tr>
                    <td class="param-name">page</td>
                    <td class="param-type">Number</td>
                    <td>Pagination page number (defaults to 1)</td>
                  </tr>
                  <tr>
                    <td class="param-name">limit</td>
                    <td class="param-type">Number</td>
                    <td>Pagination items per page (defaults to 10)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- ADMIN ENDPOINTS -->
        <h2 class="section-title">Admin Management Endpoints</h2>
        <div class="grid">
          <div class="endpoint-card">
            <div class="endpoint-header">
              <span class="method GET">GET</span>
              <span class="path">/api/admin/stats</span>
              <span class="desc">Fetch dashboard stats overview (Admin only)</span>
            </div>
            <div class="endpoint-details">
              <div class="auth-note">🔑 Authorization header required: <code>Bearer [token]</code></div>
              <div class="details-title">Response (200 OK)</div>
              <pre>{
  "totalDonations": 142,
  "completedDonations": 98,
  "totalUsers": 54,
  "unverifiedNgos": 3
}</pre>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);
});

// ── API Routes ────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/donations', require('./routes/donations'));
app.use('/api/admin', require('./routes/admin'));

// ── 404 Handler ───────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ── Global Error Handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Unhandled Error:', err.message);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

// ── Socket.io Handler ─────────────────────────────────────────────
socketHandler(io);

// ── Start Cron Jobs ───────────────────────────────────────────────
startExpiryJob();

// ── Start Server ──────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Socket.io active`);
  console.log(`🌍 CORS origin: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});
