/* eslint-disable no-console */
// Seeds the database with an admin user and a couple of sample categories/products.
// Run with: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../config/env');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

const seed = async () => {
  await mongoose.connect(env.MONGODB_URI);
  console.log('Connected to MongoDB for seeding...');

  const adminEmail = 'admin@example.com';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      firstName: 'Store',
      lastName: 'Admin',
      email: adminEmail,
      password: 'ChangeMe123!',
      role: 'admin',
      isEmailVerified: true,
    });
    console.log(`Created admin user: ${adminEmail} / ChangeMe123! (change this password immediately)`);
  } else {
    console.log('Admin user already exists, skipping.');
  }

  let category = await Category.findOne({ name: 'Electronics' });
  if (!category) {
    category = await Category.create({ name: 'Electronics', description: 'Gadgets and devices' });
    console.log('Created sample category: Electronics');
  }

  const existingProduct = await Product.findOne({ name: 'Sample Wireless Headphones' });
  if (!existingProduct) {
    await Product.create({
      name: 'Sample Wireless Headphones',
      description: 'A comfortable pair of over-ear wireless headphones with noise cancellation.',
      shortDescription: 'Wireless over-ear headphones',
      price: 25000,
      category: category._id,
      stock: 50,
      images: [],
      tags: ['audio', 'wireless', 'headphones'],
      isFeatured: true,
    });
    console.log('Created sample product: Sample Wireless Headphones');
  }

  console.log('Seeding complete.');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
