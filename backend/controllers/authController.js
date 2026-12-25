const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

const PUBLIC_ROLES = ['farmer', 'customer', 'retailer']; // admin cannot self-register

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role, city, state, pincode } = req.body;

  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error('Name, email, phone and password are required');
  }
  if (role && !PUBLIC_ROLES.includes(role)) {
    res.status(400);
    throw new Error('Role must be farmer, customer or retailer');
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const finalRole = role || 'customer';
  const user = await User.create({
    name, email, phone, password,
    role: finalRole,
    address: { city, state, pincode },
    isVerified: finalRole !== 'farmer',
    verificationStatus: finalRole === 'farmer' ? 'pending' : 'not_required', // farmers need admin approval
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    token: generateToken(user._id),
    user,
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }
  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been disabled. Contact support.');
  }

  res.json({ success: true, message: 'Login successful', token: generateToken(user._id), user });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// POST /api/auth/resubmit-verification  (rejected farmer asks again)
const resubmitVerification = asyncHandler(async (req, res) => {
  const user = req.user;

  if (user.role !== 'farmer' || user.verificationStatus !== 'rejected') {
    res.status(400);
    throw new Error('Only rejected farmers can request verification again');
  }

  user.verificationStatus = 'pending';
  user.rejectionReason = undefined;
  await user.save();

  res.json({ success: true, message: 'Verification request sent to admin', user });
});

// PATCH /api/auth/profile   body: { name?, phone?, address?, farm? }
// Email, role and verification status can never be changed here
const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  const { name, phone, address, farm } = req.body || {};

  if (name !== undefined && String(name).trim() !== user.name) {
    // The admin approved this name, so a verified farmer cannot change it
    if (user.role === 'farmer' && user.verificationStatus === 'approved') {
      res.status(400);
      throw new Error('Verified farmers cannot change their name. Contact the admin.');
    }
    user.name = name;
  }
  if (phone !== undefined) user.phone = phone;
  if (address) {
    const { city, state, pincode } = address;
    user.address = { city, state, pincode: pincode || undefined };
  }
  if (farm && user.role === 'farmer') {
    const { name: farmName, sizeAcres, mainCrops, about } = farm;
    user.farm = { name: farmName, sizeAcres: sizeAcres === '' ? undefined : sizeAcres, mainCrops, about };
  }

  await user.save();
  res.json({ success: true, message: 'Profile saved', user });
});

module.exports = { register, login, getMe, resubmitVerification, updateProfile };