const Review = require('../models/Review');
const Booking = require('../models/Booking');
const ServiceProvider = require('../models/ServiceProvider');

const createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;
    if (!bookingId || !rating) return res.status(400).json({ success: false, message: 'bookingId and rating are required.' });

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    if (booking.customerId.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Access denied.' });
    if (booking.status !== 'Completed') return res.status(400).json({ success: false, message: 'Can only review completed bookings.' });

    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) return res.status(400).json({ success: false, message: 'Already reviewed this booking.' });

    const review = await Review.create({ bookingId, customerId: req.user._id, providerId: booking.providerId, rating: Number(rating), comment });
    res.status(201).json({ success: true, message: 'Review submitted.', data: review });
  } catch (error) { next(error); }
};

const getProviderReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const filter = { providerId: req.params.providerId, isHidden: false };
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Review.countDocuments(filter);
    const reviews = await Review.find(filter)
      .populate('customerId', 'name')
      .populate({ path: 'bookingId', select: 'serviceId scheduledDate', populate: { path: 'serviceId', select: 'title' } })
      .skip(skip).limit(Number(limit)).sort({ createdAt: -1 });
    res.json({ success: true, data: reviews, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const moderateReview = async (req, res, next) => {
  try {
    const { isHidden } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });

    review.isHidden = isHidden !== undefined ? isHidden : !review.isHidden;
    review.isModerated = true;
    await review.save();

    const reviews = await Review.find({ providerId: review.providerId, isHidden: false });
    if (reviews.length > 0) {
      const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
      await ServiceProvider.findByIdAndUpdate(review.providerId, { avgRating: Math.round(avg * 10) / 10, totalReviews: reviews.length });
    }
    res.json({ success: true, message: `Review ${review.isHidden ? 'hidden' : 'shown'}.`, data: review });
  } catch (error) { next(error); }
};

module.exports = { createReview, getProviderReviews, moderateReview };
