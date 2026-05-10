const ServiceProvider = require('../models/ServiceProvider');
const Service = require('../models/Service');
const Review = require('../models/Review');
const { uploadFile, uploadFiles } = require('../middleware/uploadMiddleware');

// @desc    Get all approved providers (with filters)
// @route   GET /api/providers
// @access  Public
const getProviders = async (req, res, next) => {
  try {
    const { city, category, page = 1, limit = 12 } = req.query;
    const filter = { isApproved: true };

    if (city) filter.city = { $regex: city, $options: 'i' };
    if (category) filter.categories = category;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await ServiceProvider.countDocuments(filter);
    const providers = await ServiceProvider.find(filter)
      .populate('userId', 'name email city phone')
      .populate('categories', 'name icon')
      .skip(skip)
      .limit(Number(limit))
      .sort({ avgRating: -1 });

    res.json({
      success: true,
      data: providers,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single provider public profile
// @route   GET /api/providers/:id
// @access  Public
const getProvider = async (req, res, next) => {
  try {
    const provider = await ServiceProvider.findById(req.params.id)
      .populate('userId', 'name email city phone createdAt')
      .populate('categories', 'name icon description');

    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found.' });

    // Fetch their services
    const services = await Service.find({ providerId: provider._id })
      .populate('categoryId', 'name icon');

    // Fetch their reviews
    const reviews = await Review.find({ providerId: provider._id, isHidden: false })
      .populate('customerId', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: { ...provider.toObject(), services, reviews },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update provider profile
// @route   PUT /api/providers/profile
// @access  Provider only
const updateProfile = async (req, res, next) => {
  try {
    const { bio, city, area, experience, categories } = req.body;
    const provider = await ServiceProvider.findOne({ userId: req.user._id });

    if (!provider) return res.status(404).json({ success: false, message: 'Provider profile not found.' });

    const updateData = {};
    if (bio !== undefined) updateData.bio = bio;
    if (city) updateData.city = city;
    if (area) updateData.area = area;
    if (experience !== undefined) updateData.experience = Number(experience);
    if (categories) updateData.categories = Array.isArray(categories) ? categories : [categories];

    // Handle profile image
    if (req.files && req.files.profileImage && req.files.profileImage[0]) {
      updateData.profileImage = await uploadFile(req.files.profileImage[0], 'providers/profile');
    }

    // Handle portfolio images
    if (req.files && req.files.portfolioImages && req.files.portfolioImages.length > 0) {
      const newImages = await uploadFiles(req.files.portfolioImages, 'providers/portfolio');
      updateData.portfolioImages = [...(provider.portfolioImages || []), ...newImages];
    }

    const updated = await ServiceProvider.findOneAndUpdate(
      { userId: req.user._id },
      updateData,
      { new: true, runValidators: true }
    ).populate('userId', 'name email city phone').populate('categories', 'name icon');

    res.json({ success: true, message: 'Profile updated.', data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle availability
// @route   PUT /api/providers/availability
// @access  Provider only
const toggleAvailability = async (req, res, next) => {
  try {
    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider profile not found.' });

    provider.isAvailable = !provider.isAvailable;
    await provider.save();

    res.json({
      success: true,
      message: `Availability set to ${provider.isAvailable ? 'Available' : 'Unavailable'}.`,
      data: { isAvailable: provider.isAvailable },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProviders, getProvider, updateProfile, toggleAvailability };
