const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    foodType: {
      type: String,
      enum: ['veg', 'non-veg'],
      required: [true, 'Food type is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity (number of people) is required'],
      min: 1,
    },
    description: {
      type: String,
      trim: true,
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      address: { type: String },
    },
    preparedAt: {
      type: Date,
      required: [true, 'Preparation time is required'],
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiry time is required'],
    },
    status: {
      type: String,
      enum: ['posted', 'accepted', 'pickedUp', 'completed', 'expired', 'cancelled'],
      default: 'posted',
    },
    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Cloudinary image fields
    imageUrl: {
      type: String,
      default: '',
    },
    publicId: {
      type: String,
      default: '',
    },
    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

// Index for geolocation-based queries
donationSchema.index({ 'location.lat': 1, 'location.lng': 1 });
donationSchema.index({ status: 1, expiresAt: 1 });

module.exports = mongoose.model('Donation', donationSchema);
