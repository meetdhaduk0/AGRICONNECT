require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const approved = await User.updateMany(
      { role: 'farmer', isVerified: true, verificationStatus: { $exists: false } },
      { $set: { verificationStatus: 'approved' } }
    );
    const pending = await User.updateMany(
      { role: 'farmer', isVerified: false, verificationStatus: { $exists: false } },
      { $set: { verificationStatus: 'pending' } }
    );

    console.log(`Marked approved: ${approved.modifiedCount}, marked pending: ${pending.modifiedCount}`);
  } catch (err) {
    console.error(err.message);
  } finally {
    await mongoose.disconnect();
  }
})();