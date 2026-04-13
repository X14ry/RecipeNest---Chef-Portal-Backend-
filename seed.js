require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('./src/models/userModel');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Remove existing admin
    const deleted = await User.deleteMany({ email: 'admin@recipenest.com' });
    console.log(`Removed ${deleted.deletedCount} existing admin(s)`);

    // Create new admin
    const admin = await User.create({
      name:     'RecipeNest Admin',
      email:    'admin@recipenest.com',
      password: 'admin123',
      username: 'admin',
      role:     'admin',
      status:   'active',
    });

    console.log('\n========================================');
    console.log('ADMIN SEED SUCCESSFUL!');
    console.log('========================================');
    console.log(`Email:    ${admin.email}`);
    console.log(`Password: admin123`);
    console.log('========================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
};

seedAdmin();
