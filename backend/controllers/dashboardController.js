const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const money = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const amount = (p) => `${p.quantity.toLocaleString('en-IN')} ${p.unit}`;
const place = (...parts) => parts.filter(Boolean).join(', ');

const productItem = (p) => ({
  id: p._id,
  title: p.variety ? `${p.name} (${p.variety})` : p.name,
  subtitle: place(p.farmer?.farm?.name || p.farmer?.name, p.location?.city),
  detail: `${amount(p)} available`,
  price: `${money(p.price)} / ${p.unit}`,
});

const farmerData = async (farmer) => {
  const low = { $expr: { $lte: ['$quantity', '$lowStockAt'] } };
  const [active, lowStock, [value], latest] = await Promise.all([
    Product.countDocuments({ farmer, status: 'active' }),
    Product.countDocuments({ farmer, ...low }),
    Product.aggregate([
      { $match: { farmer } },
      { $group: { _id: null, total: { $sum: { $multiply: ['$price', '$quantity'] } } } },
    ]),
    Product.find({ farmer }, { images: 0 }).sort({ createdAt: -1 }).limit(3),
  ]);

  return {
    stats: [
      { label: 'Active products', value: active },
      { label: 'Low or out of stock', value: lowStock },
      { label: 'Stock value', value: money(value?.total || 0) },
    ],
    items: latest.map((p) => ({
      ...productItem(p),
      subtitle: p.category,
      detail: p.quantity <= p.lowStockAt ? `${amount(p)} left · low` : `${amount(p)} left`,
    })),
  };
};

// Customers and retailers see only what they can find in the market
const buyerData = async (role) => {
  const farmers = await User.find({ role: 'farmer', verificationStatus: 'approved', isActive: true }).distinct('_id');
  const filter = { farmer: { $in: farmers }, status: 'active', quantity: { $gt: 0 } };
  const [total, sellers] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).distinct('farmer'),
  ]);

  let third;
  let list;
  if (role === 'customer') {
    third = { label: 'Categories', value: (await Product.find(filter).distinct('category')).length };
    list = await Product.find(filter, { images: 0 }).sort({ createdAt: -1 }).limit(3);
  } else {
    third = { label: 'States', value: (await Product.find(filter).distinct('location.state')).filter(Boolean).length };
    // Biggest lots by weight, so quintal is converted to kg before sorting
    list = await Product.aggregate([
      { $match: { ...filter, unit: { $in: ['kg', 'quintal'] } } },
      { $addFields: { kg: { $cond: [{ $eq: ['$unit', 'quintal'] }, { $multiply: ['$quantity', 100] }, '$quantity'] } } },
      { $sort: { kg: -1 } },
      { $limit: 3 },
      { $project: { images: 0 } },
    ]);
  }
  await Product.populate(list, { path: 'farmer', select: 'name farm.name' });

  return {
    stats: [{ label: 'Products', value: total }, { label: 'Verified farmers', value: sellers.length }, third],
    items: list.map(productItem),
  };
};

const adminData = async () => {
  const waiting = { role: 'farmer', verificationStatus: 'pending' };
  const [farmers, buyers, products, pending, queue] = await Promise.all([
    User.countDocuments({ role: 'farmer' }),
    User.countDocuments({ role: { $in: ['customer', 'retailer'] } }),
    Product.countDocuments(),
    User.countDocuments(waiting),
    User.find(waiting).sort({ createdAt: 1 }).limit(3),
  ]);

  return {
    pending,
    stats: [
      { label: 'Farmers', value: farmers },
      { label: 'Buyers', value: buyers },
      { label: 'Products', value: products },
    ],
    items: queue.map((u) => ({
      id: u._id,
      title: u.name,
      subtitle: place(u.address?.city, u.address?.state),
      detail: u.farm?.name || 'Waiting for review',
    })),
  };
};

const getDashboard = asyncHandler(async (req, res) => {
  const { _id, role } = req.user;
  let data;
  if (role === 'farmer') data = await farmerData(_id);
  else if (role === 'admin') data = await adminData();
  else data = await buyerData(role);

  res.json({ success: true, role, ...data });
});

module.exports = { getDashboard };