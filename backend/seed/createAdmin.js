require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = process.env.ADMIN_EMAIL.toLowerCase();

    if (await User.findOne({ email })) {
      console.log('Admin already exists:', email);
    } else {
      await User.create({
        name: 'AgriConnect Admin',
        email,
        phone: '9999999999',
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
        isVerified: true,
      });
      console.log('Admin created:', email);
    }
  } catch (err) {
    console.error(err.message);
  } finally {
    await mongoose.disconnect();
  }
})();