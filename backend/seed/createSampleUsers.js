// backend/seed/createSampleUsers.js
// Adds 10 farmers, 10 customers and 10 retailers for testing.
//   Add:     node seed/createSampleUsers.js
//   Remove:  node seed/createSampleUsers.js --remove
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');

// Every sample account uses this password. For testing only, never on a live website.
const PASSWORD = 'Sample@123';

// name, city, state, pincode, farm name, acres, main crops
const FARMERS = [
  ['Ramesh Patel', 'Anand', 'Gujarat', '388001', 'Patel Farm', 6, 'Potato, Tobacco'],
  ['Suresh Yadav', 'Nashik', 'Maharashtra', '422001', 'Yadav Farm', 4.5, 'Onion, Grapes'],
  ['Lakshmi Reddy', 'Guntur', 'Andhra Pradesh', '522001', 'Reddy Farm', 8, 'Chilli, Cotton'],
  ['Harpreet Singh', 'Ludhiana', 'Punjab', '141001', 'Singh Farm', 15, 'Wheat, Rice'],
  ['Kavita Gowda', 'Kolar', 'Karnataka', '563101', 'Gowda Farm', 3, 'Tomato, Beans'],
  ['Mahesh Chaudhary', 'Mehsana', 'Gujarat', '384001', 'Chaudhary Farm', 7, 'Cumin, Mustard'],
  ['Anita Sharma', 'Indore', 'Madhya Pradesh', '452001', 'Sharma Farm', 10, 'Soybean, Garlic'],
  ['Murugan Selvam', 'Salem', 'Tamil Nadu', '636001', 'Selvam Farm', 5, 'Turmeric, Mango'],
  ['Bhavesh Solanki', 'Rajkot', 'Gujarat', '360001', 'Solanki Farm', 9, 'Groundnut, Cotton'],
  ['Geeta Verma', 'Agra', 'Uttar Pradesh', '282001', 'Verma Farm', 4, 'Potato, Wheat'],
];
// The last farmers stay "pending", so the admin has something to approve or reject
const PENDING_FARMERS = 2;

// name, city, state, pincode
const CUSTOMERS = [
  ['Priya Shah', 'Ahmedabad', 'Gujarat', '380001'],
  ['Rahul Mehta', 'Surat', 'Gujarat', '395003'],
  ['Neha Kulkarni', 'Pune', 'Maharashtra', '411001'],
  ['Arjun Nair', 'Kochi', 'Kerala', '682001'],
  ['Sneha Iyer', 'Chennai', 'Tamil Nadu', '600001'],
  ['Vikram Joshi', 'Jaipur', 'Rajasthan', '302001'],
  ['Pooja Das', 'Kolkata', 'West Bengal', '700001'],
  ['Karan Malhotra', 'New Delhi', 'Delhi', '110001'],
  ['Divya Rao', 'Bengaluru', 'Karnataka', '560001'],
  ['Amit Desai', 'Vadodara', 'Gujarat', '390001'],
];
const RETAILERS = [
  ['Jignesh Modi', 'Ahmedabad', 'Gujarat', '380001'],
  ['Sanjay Gupta', 'New Delhi', 'Delhi', '110001'],
  ['Farhan Khan', 'Mumbai', 'Maharashtra', '400001'],
  ['Meena Agarwal', 'Jaipur', 'Rajasthan', '302001'],
  ['Prakash Shetty', 'Bengaluru', 'Karnataka', '560001'],
  ['Ritu Bansal', 'Ludhiana', 'Punjab', '141001'],
  ['Venkat Raman', 'Chennai', 'Tamil Nadu', '600001'],
  ['Nilesh Thakkar', 'Rajkot', 'Gujarat', '360001'],
  ['Swati Mishra', 'Lucknow', 'Uttar Pradesh', '226001'],
  ['Imran Shaikh', 'Hyderabad', 'Telangana', '500001'],
];

// 'Ramesh Patel' becomes rameshpatel@gmail.com
const emailOf = (name) => `${name.toLowerCase().replace(/[^a-z]/g, '')}@gmail.com`;

// These people, emails and phone numbers are made up
const build = (role, rows, firstPhone) =>
  rows.map(([name, city, state, pincode, farmName, sizeAcres, mainCrops], i) => {
    const user = {
      name, role, password: PASSWORD,
      email: emailOf(name),
      phone: String(firstPhone + i + 1),
      address: { city, state, pincode },
      isVerified: true, // same as the register page; farmers are set below
    };
    if (role === 'farmer') {
      const approved = i < rows.length - PENDING_FARMERS;
      user.farm = { name: farmName, sizeAcres, mainCrops };
      user.isVerified = approved;
      user.verificationStatus = approved ? 'approved' : 'pending';
      if (approved) user.reviewedAt = new Date();
    }
    return user;
  });

const SAMPLE_USERS = [
  ...build('farmer', FARMERS, 9000000100),
  ...build('customer', CUSTOMERS, 9000000200),
  ...build('retailer', RETAILERS, 9000000300),
];

const addUsers = async () => {
  const added = { farmer: 0, customer: 0, retailer: 0 };
  let skipped = 0;
  for (const data of SAMPLE_USERS) {
    if (await User.findOne({ email: data.email })) {
      skipped += 1; // already there, so it is safe to run this file again
    } else {
      await User.create(data); // create() also hashes the password
      added[data.role] += 1;
    }
  }
  console.log(`Added: ${added.farmer} farmers, ${added.customer} customers, ${added.retailer} retailers`);
  if (skipped) console.log(`Skipped: ${skipped} (already in the database)`);
  console.log(`Login with ${emailOf(FARMERS[0][0])}, ${emailOf(CUSTOMERS[0][0])} or ${emailOf(RETAILERS[0][0])}`);
  console.log(`Password for all sample users: ${PASSWORD}`);
};

// Deletes only the sample accounts and the products added by those sample farmers.
// Email and phone must both match, so a real user with the same email is never deleted.
const removeUsers = async () => {
  const users = await User.find({ $or: SAMPLE_USERS.map(({ email, phone }) => ({ email, phone })) });
  const ids = users.map((u) => u._id);
  const products = await Product.deleteMany({ farmer: { $in: ids } });
  const removed = await User.deleteMany({ _id: { $in: ids } });
  console.log(`Removed: ${removed.deletedCount} sample users and ${products.deletedCount} of their products`);
};

(async () => {
  try {
    if (process.env.NODE_ENV === 'production') throw new Error('Sample users are not allowed on a live website');
    await mongoose.connect(process.env.MONGO_URI);
    await (process.argv.includes('--remove') ? removeUsers() : addUsers());
  } catch (err) {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();