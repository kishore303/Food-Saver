const cron = require('node-cron');
const Donation = require('../models/Donation');
const cloudinary = require('../config/cloudinary');

/**
 * Auto-expiry job: runs every 5 minutes
 * Finds posted donations past their expiresAt time and marks them expired.
 * Cleans up Cloudinary images for expired donations.
 */
const startExpiryJob = () => {
  console.log('⏰ Expiry cron job registered (every 5 minutes)');

  cron.schedule('*/5 * * * *', async () => {
    try {
      const now = new Date();

      const expiredDonations = await Donation.find({
        status: 'posted',
        expiresAt: { $lt: now },
      });

      if (expiredDonations.length === 0) return;

      console.log(`[CRON] Found ${expiredDonations.length} donation(s) to expire`);

      const updatePromises = expiredDonations.map(async (donation) => {
        try {
          // Delete image from Cloudinary
          if (donation.publicId && !donation.publicId.startsWith('local_')) {
            await cloudinary.uploader.destroy(donation.publicId);
            console.log(`[CRON] Deleted Cloudinary image: ${donation.publicId}`);
          }

          // Update donation record
          donation.status = 'expired';
          donation.imageUrl = '';
          donation.publicId = '';
          await donation.save();

          console.log(`[CRON] Expired donation ID: ${donation._id}`);
        } catch (innerErr) {
          console.error(`[CRON] Error processing donation ${donation._id}:`, innerErr.message);
        }
      });

      await Promise.all(updatePromises);
      console.log(`[CRON] ✅ Expiry job complete. ${expiredDonations.length} donation(s) expired.`);
    } catch (err) {
      console.error('[CRON] ❌ Expiry job failed:', err.message);
    }
  });
};

module.exports = startExpiryJob;
