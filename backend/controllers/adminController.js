const User = require('../models/User');
const Donation = require('../models/Donation');
const cloudinary = require('../config/cloudinary');

/**
 * GET /api/admin/users
 * Admin: Get all donors and NGOs
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/admin/users/:id/verify
 * Admin: Toggle NGO verification status
 */
const verifyNgo = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'ngo') {
      return res.status(404).json({ message: 'NGO not found' });
    }

    user.isVerified = !user.isVerified;
    await user.save();

    res.json({ message: `NGO ${user.isVerified ? 'verified' : 'unverified'} successfully`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/admin/users/:id
 * Admin: Delete a user
 */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin accounts' });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/admin/donations
 * Admin: Get all donations
 */
const getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .sort({ createdAt: -1 })
      .populate('donor', 'name email phone')
      .populate('acceptedBy', 'name organization');
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/admin/donations/:id
 * Admin: Delete a donation and remove image from Cloudinary
 */
const deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    if (donation.publicId && !donation.publicId.startsWith('local_')) {
      await cloudinary.uploader.destroy(donation.publicId);
    }

    await Donation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Donation deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/admin/analytics
 * Admin: Get platform analytics
 */
const getAnalytics = async (req, res) => {
  try {
    const totalDonations = await Donation.countDocuments();
    const completedDonations = await Donation.countDocuments({ status: 'completed' });
    const expiredDonations = await Donation.countDocuments({ status: 'expired' });
    const activeDonations = await Donation.countDocuments({
      status: { $in: ['posted', 'accepted', 'pickedUp'] },
    });

    const foodSavedAgg = await Donation.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$quantity' } } },
    ]);
    const totalFoodSaved = foodSavedAgg[0]?.total || 0;

    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalNgos = await User.countDocuments({ role: 'ngo' });
    const verifiedNgos = await User.countDocuments({ role: 'ngo', isVerified: true });
    const pendingNgos = await User.countDocuments({ role: 'ngo', isVerified: false });

    // Donations by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const donationsByDay = await Donation.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Status breakdown for pie chart
    const statusBreakdown = await Donation.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Food type breakdown
    const foodTypeBreakdown = await Donation.aggregate([
      { $group: { _id: '$foodType', count: { $sum: 1 } } },
    ]);

    res.json({
      totalDonations,
      completedDonations,
      expiredDonations,
      activeDonations,
      totalFoodSaved,
      totalDonors,
      totalNgos,
      verifiedNgos,
      pendingNgos,
      donationsByDay,
      statusBreakdown,
      foodTypeBreakdown,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllUsers,
  verifyNgo,
  deleteUser,
  getAllDonations,
  deleteDonation,
  getAnalytics,
};
