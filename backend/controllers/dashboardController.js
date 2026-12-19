const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const getDashboard = asyncHandler(async (req, res) => {
  const { role, verificationStatus } = req.user; // must be INSIDE this function
  let stats = [];

  if (role === 'farmer') {
    const statusText = { pending: 'Pending', approved: 'Verified', rejected: 'Rejected' };
    stats = [
      { label: 'Products listed', value: 0 },
      { label: 'New orders', value: 0 },
      { label: 'Earnings', value: '₹0' },
      { label: 'Verification', value: statusText[verificationStatus] || 'Pending' },
    ];
  } else if (role === 'customer') {
    stats = [
      { label: 'Orders placed', value: 0 },
      { label: 'Orders on the way', value: 0 },
      { label: 'Items in cart', value: 0 },
    ];
  } else if (role === 'retailer') {
    stats = [
      { label: 'Bulk orders', value: 0 },
      { label: 'Open quotes', value: 0 },
      { label: 'Total spent', value: '₹0' },
    ];
  } else if (role === 'admin') {
    const [total, farmers, customers, retailers, pending] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'farmer' }),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'retailer' }),
      User.countDocuments({ role: 'farmer', verificationStatus: 'pending' }),
    ]);
    stats = [
      { label: 'Total users', value: total },
      { label: 'Farmers', value: farmers },
      { label: 'Customers', value: customers },
      { label: 'Retailers', value: retailers },
      { label: 'Farmers awaiting verification', value: pending },
    ];
  }

  res.json({ success: true, role, stats });
});

module.exports = { getDashboard };