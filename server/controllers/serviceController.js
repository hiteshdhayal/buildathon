const Service = require('../models/Service');
const ServiceProvider = require('../models/ServiceProvider');
const { uploadFiles } = require('../middleware/uploadMiddleware');

// @desc    Get all services (with filters)
// @route   GET /api/services
// @access  Public
const getServices = async (req, res, next) => {
  try {
    const { categoryId, city, area, page = 1, limit = 12 } = req.query;
    const filter = {};

    if (categoryId) filter.categoryId = categoryId;
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (area) filter.area = { $regex: area, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Service.countDocuments(filter);
    const services = await Service.find(filter)
      .populate('categoryId', 'name icon')
      .populate({
        path: 'providerId',
        select: 'userId bio avgRating totalReviews isApproved isAvailable',
        populate: { path: 'userId', select: 'name city' },
      })
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: services,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
const getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('categoryId', 'name icon description')
      .populate({
        path: 'providerId',
        select: 'userId bio avgRating totalReviews isApproved isAvailable profileImage portfolioImages experience categories city area',
        populate: [
          { path: 'userId', select: 'name city phone' },
          { path: 'categories', select: 'name icon' },
        ],
      });

    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });

    res.json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

// @desc    Create service
// @route   POST /api/services
// @access  Provider only
const createService = async (req, res, next) => {
  try {
    const { title, description, basePrice, priceUnit, categoryId, city, area } = req.body;

    if (!title || !description || !basePrice || !priceUnit || !categoryId) {
      return res.status(400).json({ success: false, message: 'Title, description, basePrice, priceUnit, and categoryId are required.' });
    }

    // Get provider profile
    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider profile not found.' });
    if (!provider.isApproved) {
      return res.status(403).json({ success: false, message: 'Your account is pending admin approval.' });
    }

    let images = [];
    if (req.files && req.files.length > 0) {
      images = await uploadFiles(req.files, 'services');
    }

    const service = await Service.create({
      providerId: provider._id,
      categoryId,
      title,
      description,
      basePrice: Number(basePrice),
      priceUnit,
      city,
      area,
      images,
    });

    res.status(201).json({ success: true, message: 'Service created.', data: service });
  } catch (error) {
    next(error);
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Provider only (own service)
const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });

    // Check ownership
    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider || service.providerId.toString() !== provider._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update your own services.' });
    }

    const { title, description, basePrice, priceUnit, categoryId, city, area } = req.body;
    const updateData = {};

    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (basePrice) updateData.basePrice = Number(basePrice);
    if (priceUnit) updateData.priceUnit = priceUnit;
    if (categoryId) updateData.categoryId = categoryId;
    if (city) updateData.city = city;
    if (area) updateData.area = area;

    if (req.files && req.files.length > 0) {
      updateData.images = await uploadFiles(req.files, 'services');
    }

    const updated = await Service.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('categoryId', 'name icon');

    res.json({ success: true, message: 'Service updated.', data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Provider only (own service)
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });

    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    if (!provider || service.providerId.toString() !== provider._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only delete your own services.' });
    }

    await service.deleteOne();
    res.json({ success: true, message: 'Service deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getServices, getService, createService, updateService, deleteService };
