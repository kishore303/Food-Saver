const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const {
  createDonation,
  getMyDonations,
  cancelDonation,
  getAllDonations,
  acceptDonation,
  pickupDonation,
  completeDonation,
  getNgoHistory,
} = require('../controllers/donationController');

// ── Donor Routes ──────────────────────────────────────────────────
// POST with optional image upload
router.post(
  '/',
  verifyToken,
  requireRole('donor'),
  upload.single('image'),
  createDonation
);

router.get('/my', verifyToken, requireRole('donor'), getMyDonations);
router.put('/:id/cancel', verifyToken, requireRole('donor'), cancelDonation);

// ── NGO Routes ────────────────────────────────────────────────────
// Must be BEFORE /:id routes to avoid conflict
router.get('/ngo/history', verifyToken, requireRole('ngo'), getNgoHistory);

router.get('/', verifyToken, requireRole('ngo', 'admin'), getAllDonations);
router.put('/:id/accept', verifyToken, requireRole('ngo'), acceptDonation);
router.put('/:id/pickup', verifyToken, requireRole('ngo'), pickupDonation);
router.put('/:id/complete', verifyToken, requireRole('ngo'), completeDonation);

module.exports = router;
