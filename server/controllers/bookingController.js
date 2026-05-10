const Booking = require('../models/Booking');
const Service = require('../models/Service');
const ServiceProvider = require('../models/ServiceProvider');
const { uploadFiles } = require('../middleware/uploadMiddleware');

// @desc    Create booking
// @route   POST /api/bookings
// @access  Customer only
const createBooking = async (req, res, next) => {
  try {
    const { serviceId, scheduledDate, scheduledTime, notes, address } = req.body;

    if (!serviceId || !scheduledDate || !scheduledTime || !address) {
      return res.status(400).json({ success: false, message: 'serviceId, scheduledDate, scheduledTime, and address are required.' });
    }

    const service = await Service.findById(serviceId).populate('providerId');
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });

    const provider = await ServiceProvider.findById(service.providerId);
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found.' });
    if (!provider.isApproved) return res.status(400).json({ success: false, message: 'Provider is not approved.' });
    if (!provider.isAvailable) return res.status(400).json({ success: false, message: 'Provider is currently unavailable.' });

    let images = [];
    if (req.files && req.files.length > 0) {
      images = await uploadFiles(req.files, 'bookings');
    }

    const booking = await Booking.create({
      customerId: req.user._id,
      serviceId,
      providerId: provider._id,
      address,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      notes,
      images,
      priceSnapshot: {
        basePrice: service.basePrice,
        priceUnit: service.priceUnit,
      },
    });

    res.status(201).json({ success: true, message: 'Booking created.', data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings (role-based)
// @route   GET /api/bookings
// @access  Private
const getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let filter = {};

    if (req.user.role === 'customer') {
      filter.customerId = req.user._id;
    } else if (req.user.role === 'provider') {
      const provider = await ServiceProvider.findOne({ userId: req.user._id });
      if (!provider) return res.status(404).json({ success: false, message: 'Provider not found.' });
      filter.providerId = provider._id;
    }
    // Admin sees all

    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .populate('customerId', 'name email phone')
      .populate('serviceId', 'title basePrice priceUnit images')
      .populate({
        path: 'providerId',
        select: 'userId profileImage avgRating',
        populate: { path: 'userId', select: 'name phone' },
      })
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customerId', 'name email phone city')
      .populate('serviceId', 'title basePrice priceUnit images categoryId')
      .populate({
        path: 'providerId',
        populate: { path: 'userId', select: 'name email phone' },
      });

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    // Role-based access
    const provider = req.user.role === 'provider'
      ? await ServiceProvider.findOne({ userId: req.user._id })
      : null;

    if (req.user.role === 'customer' && booking.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    if (req.user.role === 'provider' && (!provider || booking.providerId._id.toString() !== provider._id.toString())) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm booking
// @route   PUT /api/bookings/:id/confirm
// @access  Provider only
const confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider || booking.providerId.toString() !== provider._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (booking.status !== 'Requested') {
      return res.status(400).json({ success: false, message: 'Booking can only be confirmed when in Requested status.' });
    }

    booking.status = 'Confirmed';
    await booking.save();

    res.json({ success: true, message: 'Booking confirmed.', data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject booking
// @route   PUT /api/bookings/:id/reject
// @access  Provider only
const rejectBooking = async (req, res, next) => {
  try {
    const { cancelReason } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider || booking.providerId.toString() !== provider._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (['Completed', 'Cancelled'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot reject a completed or already cancelled booking.' });
    }

    booking.status = 'Cancelled';
    booking.cancelledBy = 'provider';
    booking.cancelReason = cancelReason || 'Rejected by provider';
    await booking.save();

    res.json({ success: true, message: 'Booking rejected.', data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Start booking (In-progress)
// @route   PUT /api/bookings/:id/start
// @access  Provider only
const startBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider || booking.providerId.toString() !== provider._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (booking.status !== 'Confirmed') {
      return res.status(400).json({ success: false, message: 'Booking must be Confirmed before starting.' });
    }

    booking.status = 'In-progress';
    await booking.save();

    res.json({ success: true, message: 'Booking started.', data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete booking
// @route   PUT /api/bookings/:id/complete
// @access  Provider only
const completeBooking = async (req, res, next) => {
  try {
    const { workNotes } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider || booking.providerId.toString() !== provider._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (booking.status !== 'In-progress') {
      return res.status(400).json({ success: false, message: 'Booking must be In-progress to complete.' });
    }

    booking.status = 'Completed';
    if (workNotes) booking.workNotes = workNotes;

    // Handle before/after images
    if (req.files) {
      if (req.files.beforeImages && req.files.beforeImages.length > 0) {
        booking.beforeImages = await uploadFiles(req.files.beforeImages, 'bookings/before');
      }
      if (req.files.afterImages && req.files.afterImages.length > 0) {
        booking.afterImages = await uploadFiles(req.files.afterImages, 'bookings/after');
      }
    }

    await booking.save();
    res.json({ success: true, message: 'Booking completed.', data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Customer only
const cancelBooking = async (req, res, next) => {
  try {
    const { cancelReason } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (!['Requested', 'Confirmed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'You can only cancel Requested or Confirmed bookings.' });
    }

    booking.status = 'Cancelled';
    booking.cancelledBy = 'customer';
    booking.cancelReason = cancelReason || 'Cancelled by customer';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled.', data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Reschedule booking
// @route   PUT /api/bookings/:id/reschedule
// @access  Customer only
const rescheduleBooking = async (req, res, next) => {
  try {
    const { scheduledDate, scheduledTime } = req.body;

    if (!scheduledDate || !scheduledTime) {
      return res.status(400).json({ success: false, message: 'New scheduledDate and scheduledTime are required.' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (!['Requested', 'Confirmed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'You can only reschedule Requested or Confirmed bookings.' });
    }

    booking.scheduledDate = new Date(scheduledDate);
    booking.scheduledTime = scheduledTime;
    booking.rescheduledDate = new Date(scheduledDate);
    booking.rescheduledTime = scheduledTime;
    await booking.save();

    res.json({ success: true, message: 'Booking rescheduled.', data: booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking, getBookings, getBooking,
  confirmBooking, rejectBooking, startBooking,
  completeBooking, cancelBooking, rescheduleBooking,
};
