const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceProvider',
      required: true,
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      area: { type: String, required: true },
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    scheduledTime: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    images: [
      {
        type: String, // Cloudinary URLs - optional customer uploads
      },
    ],
    status: {
      type: String,
      enum: ['Requested', 'Confirmed', 'In-progress', 'Completed', 'Cancelled'],
      default: 'Requested',
    },
    priceSnapshot: {
      basePrice: { type: Number, required: true },
      priceUnit: {
        type: String,
        enum: ['per hour', 'per visit', 'fixed'],
        required: true,
      },
    },
    workNotes: {
      type: String,
      trim: true,
    },
    beforeImages: [
      {
        type: String, // Cloudinary URLs
      },
    ],
    afterImages: [
      {
        type: String, // Cloudinary URLs
      },
    ],
    cancelledBy: {
      type: String,
      enum: ['customer', 'provider', 'admin'],
    },
    cancelReason: {
      type: String,
      trim: true,
    },
    rescheduledDate: {
      type: Date,
    },
    rescheduledTime: {
      type: String,
    },
  },
  { timestamps: true }
);

// Indexes
bookingSchema.index({ customerId: 1, status: 1 });
bookingSchema.index({ providerId: 1, status: 1 });
bookingSchema.index({ scheduledDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
