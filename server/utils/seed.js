require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Category = require('../models/Category');
const ServiceProvider = require('../models/ServiceProvider');
const Service = require('../models/Service');

const categories = [
  { name: 'Plumbing', description: 'Pipes, leaks, faucets, and drainage services', icon: 'https://img.icons8.com/color/96/plumbing.png' },
  { name: 'Electrical', description: 'Wiring, outlets, lighting, and electrical repairs', icon: 'https://img.icons8.com/color/96/lightning-bolt.png' },
  { name: 'Cleaning', description: 'Home, office, and deep cleaning services', icon: 'https://img.icons8.com/color/96/broom.png' },
  { name: 'Carpentry', description: 'Furniture, doors, windows, and woodwork', icon: 'https://img.icons8.com/color/96/hammer.png' },
  { name: 'Painting', description: 'Interior and exterior painting services', icon: 'https://img.icons8.com/color/96/paint-palette.png' },
  { name: 'Landscaping', description: 'Garden maintenance, lawn care, and landscaping', icon: 'https://img.icons8.com/color/96/potted-plant.png' },
  { name: 'AC & HVAC', description: 'Air conditioning installation, repair, and servicing', icon: 'https://img.icons8.com/color/96/air-conditioner.png' },
  { name: 'Appliance Repair', description: 'Washing machines, refrigerators, and appliance fixes', icon: 'https://img.icons8.com/color/96/maintenance.png' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      ServiceProvider.deleteMany({}),
      Service.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Seed categories
    const createdCategories = await Category.insertMany(categories);
    console.log(`Created ${createdCategories.length} categories`);

    // Seed admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@localservices.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '9000000000',
      city: 'Mumbai',
    });
    console.log('Admin created:', admin.email);

    // Seed sample customer
    await User.create({
      name: 'John Customer',
      email: 'customer@test.com',
      password: 'Test@123',
      role: 'customer',
      phone: '9111111111',
      city: 'Mumbai',
    });
    console.log('Customer seeded');

    // Seed sample provider
    const providerUser = await User.create({
      name: 'Rahul Sharma',
      email: 'provider@test.com',
      password: 'Test@123',
      role: 'provider',
      phone: '9222222222',
      city: 'Mumbai',
    });

    const provider = await ServiceProvider.create({
      userId: providerUser._id,
      bio: 'Experienced plumber with 8 years of expertise in residential and commercial plumbing.',
      categories: [createdCategories[0]._id],
      experience: 8,
      city: 'Mumbai',
      area: 'Andheri',
      isApproved: true,
      isAvailable: true,
      avgRating: 4.5,
      totalReviews: 12,
    });

    await Service.create({
      providerId: provider._id,
      categoryId: createdCategories[0]._id,
      title: 'Residential Plumbing Repair',
      description: 'Expert plumbing repair for homes including pipe fixes, faucet installation, and drainage cleaning.',
      basePrice: 500,
      priceUnit: 'per visit',
      city: 'Mumbai',
      area: 'Andheri',
    });

    console.log('Provider and service seeded');
    console.log('\n✅ Seed complete!');
    console.log('Admin: admin@localservices.com / Admin@123');
    console.log('Customer: customer@test.com / Test@123');
    console.log('Provider: provider@test.com / Test@123');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
