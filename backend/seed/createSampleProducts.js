// Adds sample products for the sample farmers. Run createSampleUsers.js first.
//   Add:  node seed/createSampleProducts.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');

// farmer email, farmer phone, then: name, variety, category, unit, price (₹), stock
// Prices are made up for testing, they are not market prices
const SAMPLES = [
  ['rameshpatel@gmail.com', '9000000101', [
    ['Potato', 'Jyoti', 'Vegetables', 'kg', 22, 1500],
    ['Banana', 'G9', 'Fruits', 'dozen', 45, 200],
    ['Wheat', 'Lokwan', 'Grains', 'quintal', 2800, 40],
  ]],
  ['sureshyadav@gmail.com', '9000000102', [
    ['Onion', 'Nashik Red', 'Vegetables', 'kg', 28, 2000],
    ['Grapes', 'Thompson Seedless', 'Fruits', 'kg', 90, 600],
    ['Pomegranate', 'Bhagwa', 'Fruits', 'kg', 120, 400],
  ]],
  ['lakshmireddy@gmail.com', '9000000103', [
    ['Red Chilli', 'Teja', 'Spices', 'kg', 210, 500],
    ['Rice', 'Sona Masoori', 'Grains', 'quintal', 4800, 30],
    ['Black Gram', '', 'Pulses', 'quintal', 7600, 12],
  ]],
  ['harpreetsingh@gmail.com', '9000000104', [
    ['Wheat', 'Sharbati', 'Grains', 'quintal', 3200, 80],
    ['Basmati Rice', '1121', 'Grains', 'quintal', 8500, 25],
    ['Mustard Seed', '', 'Oilseeds', 'quintal', 5800, 18],
  ]],
  ['kavitagowda@gmail.com', '9000000105', [
    ['Tomato', 'Hybrid', 'Vegetables', 'kg', 30, 800],
    ['French Beans', '', 'Vegetables', 'kg', 55, 250],
    ['Marigold', '', 'Other', 'kg', 70, 150],
  ]],
  ['maheshchaudhary@gmail.com', '9000000106', [
    ['Cumin', '', 'Spices', 'kg', 260, 300],
    ['Fennel', '', 'Spices', 'kg', 150, 200],
    ['Castor Seed', '', 'Oilseeds', 'quintal', 6200, 22],
  ]],
  ['anitasharma@gmail.com', '9000000107', [
    ['Soybean', '', 'Oilseeds', 'quintal', 4600, 50],
    ['Garlic', 'Desi', 'Vegetables', 'kg', 130, 350],
    ['Chickpea', 'Kabuli', 'Pulses', 'quintal', 9000, 15],
  ]],
  ['muruganselvam@gmail.com', '9000000108', [
    ['Turmeric', 'Salem', 'Spices', 'kg', 160, 700],
    ['Mango', 'Alphonso', 'Fruits', 'dozen', 600, 90],
    ['Coconut', '', 'Other', 'piece', 25, 1000],
  ]],
];

(async () => {
  try {
    if (process.env.NODE_ENV === 'production') throw new Error('Sample products are not allowed on a live website');
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Database: ${mongoose.connection.name}`);

    let added = 0;
    let skipped = 0;
    for (const [email, phone, rows] of SAMPLES) {
      const farmer = await User.findOne({ email, phone, role: 'farmer', verificationStatus: 'approved', isActive: true });
      if (!farmer) {
        console.log(`No approved sample farmer ${email}, skipping`);
        continue;
      }
      for (const [name, variety, category, unit, price, quantity] of rows) {
        // Safe to run again: the same product is not added twice
        if (await Product.exists({ farmer: farmer._id, name, category })) {
          skipped += 1;
          continue;
        }
        await Product.create({
          farmer: farmer._id,
          name, variety, category, unit, price, quantity,
          lowStockAt: Math.ceil(quantity / 10),
          description: `Sample listing from ${farmer.farm?.name || farmer.name}.`,
          location: { city: farmer.address?.city, state: farmer.address?.state },
        });
        added += 1;
      }
    }
    console.log(`Added: ${added} products, skipped: ${skipped} (already there)`);
  } catch (err) {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();