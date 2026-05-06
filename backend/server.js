const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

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

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health Check ──────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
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
