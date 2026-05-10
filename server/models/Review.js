const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true, // One review per booking
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceProvider',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    isModerated: {
      type: Boolean,
      default: false,
    },
    isHidden: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// After save, update provider's avgRating
reviewSchema.post('save', async function () {
  const ServiceProvider = mongoose.model('ServiceProvider');
  const Review = mongoose.model('Review');
  const reviews = await Review.find({ providerId: this.providerId, isHidden: false });
  if (reviews.length > 0) {
    const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    await ServiceProvider.findByIdAndUpdate(this.providerId, {
      avgRating: Math.round(avg * 10) / 10,
      totalReviews: reviews.length,
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);
