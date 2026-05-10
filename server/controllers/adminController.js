const ServiceProvider = require('../models/ServiceProvider');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const User = require('../models/User');

const getPendingProviders = async (req, res, next) => {
  try {
    const providers = await ServiceProvider.find({ isApproved: false })
      .populate('userId', 'name email phone city createdAt')
      .populate('categories', 'name icon')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: providers });
  } catch (error) { next(error); }
};

const approveProvider = async (req, res, next) => {
  try {
    const provider = await ServiceProvider.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found.' });
    res.json({ success: true, message: 'Provider approved.', data: provider });
  } catch (error) { next(error); }
};

const rejectProvider = async (req, res, next) => {
  try {
    const provider = await ServiceProvider.findByIdAndUpdate(req.params.id, { isApproved: false }, { new: true });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found.' });
    res.json({ success: true, message: 'Provider rejected/deactivated.', data: provider });
  } catch (error) { next(error); }
};

const getAllBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .populate('customerId', 'name email')
      .populate('serviceId', 'title basePrice priceUnit')
      .populate({ path: 'providerId', populate: { path: 'userId', select: 'name email' } })
      .skip(skip).limit(Number(limit)).sort({ createdAt: -1 });
    res.json({ success: true, data: bookings, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getAllReviews = async (req, res, next) => {
  try {
    const { isHidden, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (isHidden !== undefined) filter.isHidden = isHidden === 'true';
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Review.countDocuments(filter);
    const reviews = await Review.find(filter)
      .populate('customerId', 'name email')
      .populate({ path: 'providerId', select: 'userId', populate: { path: 'userId', select: 'name' } })
      .populate({ path: 'bookingId', select: 'serviceId', populate: { path: 'serviceId', select: 'title' } })
      .skip(skip).limit(Number(limit)).sort({ createdAt: -1 });
    res.json({ success: true, data: reviews, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const [totalBookings, pendingApprovals, activeProviders, totalCustomers, completedBookings] = await Promise.all([
      Booking.countDocuments(),
      ServiceProvider.countDocuments({ isApproved: false }),
      ServiceProvider.countDocuments({ isApproved: true, isAvailable: true }),
      User.countDocuments({ role: 'customer' }),
      Booking.countDocuments({ status: 'Completed' }),
    ]);
    res.json({ success: true, data: { totalBookings, pendingApprovals, activeProviders, totalCustomers, completedBookings } });
  } catch (error) { next(error); }
};

module.exports = { getPendingProviders, approveProvider, rejectProvider, getAllBookings, getAllReviews, getDashboardStats };
