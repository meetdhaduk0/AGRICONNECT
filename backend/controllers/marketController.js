const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const PAGE_SIZE = 12;

// Makes the typed text safe to use inside a search pattern
const contains = (value) =>
  typeof value === 'string' && value.trim()
    ? new RegExp(value.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    : null;

// GET /api/market?name=&category=&location=&page=
const browseProducts = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 1000);

  // Buyers only see products of farmers who are verified and not disabled
  const farmers = await User.find({ role: 'farmer', verificationStatus: 'approved', isActive: true }).distinct('_id');
  const filter = { farmer: { $in: farmers }, status: 'active', quantity: { $gt: 0 } };
  const and = [];

  const name = contains(req.query.name);
  if (name) and.push({ $or: [{ name }, { variety: name }] });

  const location = contains(req.query.location);
  if (location) and.push({ $or: [{ 'location.city': location }, { 'location.state': location }] });

  if (typeof category === 'string' && category) filter.category = category;
  if (and.length) filter.$and = and;

  const [products, total] = await Promise.all([
    Product.find(filter, { images: { $slice: 1 }, lowStockAt: 0 })
      .populate('farmer', 'name farm.name')
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Product.countDocuments(filter),
  ]);

  res.json({ success: true, products, total, page, pages: Math.ceil(total / PAGE_SIZE) });
});

module.exports = { browseProducts };