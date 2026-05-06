const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  getAllUsers,
  verifyNgo,
  deleteUser,
  getAllDonations,
  deleteDonation,
  getAnalytics,
} = require('../controllers/adminController');

// All admin routes require authentication and admin role
router.use(verifyToken, requireRole('admin'));

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/verify', verifyNgo);
router.delete('/users/:id', deleteUser);

// Donation management
router.get('/donations', getAllDonations);
router.delete('/donations/:id', deleteDonation);

// Analytics
router.get('/analytics', getAnalytics);

module.exports = router;
