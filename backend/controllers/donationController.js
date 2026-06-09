const Donation = require('../models/Donation');
const cloudinary = require('../config/cloudinary');
const { uploadToCloudinary } = require('../middleware/upload');

/**
 * POST /api/donations
 * Donor: Create a new food donation
 */
const createDonation = async (req, res) => {
  try {
    const {
      foodType,
      quantity,
      description,
      lat,
      lng,
      address,
      preparedAt,
      expiresAt,
      contactName,
      contactPhone,
    } = req.body;

    if (!foodType || !quantity || !lat || !lng || !preparedAt || !expiresAt || !contactName || !contactPhone) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    let imageUrl = '';
    let publicId = '';

    if (req.file) {
      if (req.file.filename) {
        imageUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/uploads/${req.file.filename}`;
        publicId = `local_${req.file.filename}`; // Mock publicId
      } else {
        const result = await uploadToCloudinary(req.file.buffer);
        imageUrl = result.secure_url;
        publicId = result.public_id;
      }
    }

    const donation = await Donation.create({
      donor: req.user._id,
      foodType,
      quantity: Number(quantity),
      description,
      location: { lat: Number(lat), lng: Number(lng), address },
      preparedAt: new Date(preparedAt),
      expiresAt: new Date(expiresAt),
      contactName,
      contactPhone,
      imageUrl,
      publicId,
    });

    await donation.populate('donor', 'name email phone');

    // Notify all NGOs in real-time
    const io = req.app.get('io');
    if (io) io.to('ngo_room').emit('new_donation', donation);

    res.status(201).json(donation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/donations/my
 * Donor: Get own donations
 */
const getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .sort({ createdAt: -1 })
      .populate('acceptedBy', 'name organization phone email');
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/donations/:id/cancel
 * Donor: Cancel a donation
 */
const cancelDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    if (donation.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own donations' });
    }

    if (!['posted', 'accepted'].includes(donation.status)) {
      return res.status(400).json({ message: `Cannot cancel a donation with status: ${donation.status}` });
    }

    // Delete Cloudinary image
    if (donation.publicId && !donation.publicId.startsWith('local_')) {
      await cloudinary.uploader.destroy(donation.publicId);
    }

    donation.status = 'cancelled';
    donation.imageUrl = '';
    donation.publicId = '';
    await donation.save();

    res.json(donation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/donations
 * NGO/Admin: Get all active donations with optional filters
 */
const getAllDonations = async (req, res) => {
  try {
    const filter = { status: { $in: ['posted', 'accepted', 'pickedUp'] } };

    const { foodType, minQuantity, page, limit } = req.query;
    if (foodType && ['veg', 'non-veg'].includes(foodType)) filter.foodType = foodType;
    if (minQuantity) filter.quantity = { $gte: Number(minQuantity) };

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12; // Default limit 12 to fit grid layouts well
    const skipNum = (pageNum - 1) * limitNum;

    const total = await Donation.countDocuments(filter);
    const donations = await Donation.find(filter)
      .sort({ createdAt: -1 })
      .skip(skipNum)
      .limit(limitNum)
      .populate('donor', 'name email phone')
      .populate('acceptedBy', 'name organization phone');

    res.setHeader('X-Total-Count', total.toString());
    res.setHeader('X-Total-Pages', Math.ceil(total / limitNum).toString());
    res.setHeader('X-Current-Page', pageNum.toString());
    res.setHeader('X-Limit', limitNum.toString());
    res.setHeader('Access-Control-Expose-Headers', 'X-Total-Count, X-Total-Pages, X-Current-Page, X-Limit');

    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/donations/:id/accept
 * NGO: Accept a donation
 */
const acceptDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id).populate('donor', 'name email');
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    if (donation.status !== 'posted') {
      return res.status(400).json({ message: `Donation is already ${donation.status}` });
    }

    if (req.user.role === 'ngo' && !req.user.isVerified) {
      return res.status(403).json({ message: 'Your NGO account is pending admin verification' });
    }

    donation.status = 'accepted';
    donation.acceptedBy = req.user._id;
    await donation.save();
    await donation.populate('acceptedBy', 'name organization phone email');

    // Notify donor
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${donation.donor._id}`).emit('donation_update', {
        donationId: donation._id,
        status: 'accepted',
        ngoName: req.user.name,
        ngoOrganization: req.user.organization,
        message: `${req.user.name} from ${req.user.organization || 'an NGO'} has accepted your donation!`,
      });
    }

    res.json(donation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/donations/:id/pickup
 * NGO: Mark donation as picked up
 */
const pickupDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    if (donation.acceptedBy?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the accepting NGO can update this' });
    }
    if (donation.status !== 'accepted') {
      return res.status(400).json({ message: 'Donation must be accepted before pickup' });
    }

    donation.status = 'pickedUp';
    await donation.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`user_${donation.donor}`).emit('donation_update', {
        donationId: donation._id,
        status: 'pickedUp',
        message: 'Your food has been picked up by the NGO!',
      });
    }

    res.json(donation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/donations/:id/complete
 * NGO: Mark donation as completed
 */
const completeDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    if (donation.acceptedBy?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the accepting NGO can update this' });
    }
    if (donation.status !== 'pickedUp') {
      return res.status(400).json({ message: 'Donation must be picked up before completion' });
    }

    donation.status = 'completed';
    await donation.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`user_${donation.donor}`).emit('donation_update', {
        donationId: donation._id,
        status: 'completed',
        message: 'Your food donation has been delivered successfully! Thank you! 🙏',
      });
    }

    res.json(donation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/donations/ngo/history
 * NGO: Get history of accepted/completed pickups
 */
const getNgoHistory = async (req, res) => {
  try {
    const donations = await Donation.find({
      acceptedBy: req.user._id,
      status: { $in: ['accepted', 'pickedUp', 'completed'] },
    })
      .sort({ updatedAt: -1 })
      .populate('donor', 'name email phone');

    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createDonation,
  getMyDonations,
  cancelDonation,
  getAllDonations,
  acceptDonation,
  pickupDonation,
  completeDonation,
  getNgoHistory,
};
