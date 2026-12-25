// backend/controllers/productController.js
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

// Only these fields can be sent by the farmer. "farmer" is never taken from the browser.
const FIELDS = [
  'name', 'variety', 'category', 'description', 'unit', 'price', 'quantity',
  'lowStockAt', 'harvestDate', 'location', 'images', 'status',
];
const pick = (body = {}) => {
  const data = {};
  for (const key of FIELDS) {
    if (body[key] === undefined) continue;
    data[key] = body[key] === '' ? undefined : body[key]; // an emptied box clears the value
  }
  return data;
};

const notFound = (res) => {
  res.status(404);
  throw new Error('Product not found');
};

// A farmer can only open his own products
const findOwn = async (req, res) =>
  (await Product.findOne({ _id: req.params.id, farmer: req.user._id })) || notFound(res);

// GET /api/products/mine
const listMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ farmer: req.user._id }, { images: { $slice: 1 } }).sort({ createdAt: -1 });
  res.json({ success: true, products });
});

// GET /api/products/mine/:id   (all photos, for the edit form)
const getMyProduct = asyncHandler(async (req, res) => {
  res.json({ success: true, product: await findOwn(req, res) });
});

// POST /api/products
const createProduct = asyncHandler(async (req, res) => {
  if (req.user.verificationStatus !== 'approved') {
    res.status(403);
    throw new Error('Your account must be verified before you can add products');
  }
  const product = await Product.create({ ...pick(req.body), farmer: req.user._id });
  res.status(201).json({ success: true, message: `${product.name} added`, product });
});

// PATCH /api/products/:id   (send only the fields you want to change)
const updateProduct = asyncHandler(async (req, res) => {
  const product = await findOwn(req, res);
  product.set(pick(req.body));
  await product.save();
  res.json({ success: true, message: `${product.name} updated`, product });
});

// PATCH /api/products/:id/stock   body: { change: 50 } adds, { change: -20 } removes
const changeStock = asyncHandler(async (req, res) => {
  const change = Number(req.body?.change);
  if (!Number.isInteger(change) || change === 0 || Math.abs(change) > 1000000) {
    res.status(400);
    throw new Error('Enter a whole number to add or remove');
  }

  // One database step, so two changes at the same moment cannot make stock negative
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, farmer: req.user._id, quantity: { $gte: -change, $lte: 10000000 - change } },
    { $inc: { quantity: change } },
    { returnDocument: 'after', projection: { images: 0 } }
  );
  if (!product) {
    const current = await findOwn(req, res);
    res.status(400);
    throw new Error(change < 0 ? `Only ${current.quantity} ${current.unit} in stock` : 'Stock is too high');
  }
  res.json({ success: true, message: `${product.name} stock is now ${product.quantity} ${product.unit}`, product });
});

// DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await findOwn(req, res);
  await product.deleteOne();
  res.json({ success: true, message: `${product.name} deleted` });
});

module.exports = { listMyProducts, getMyProduct, createProduct, updateProduct, changeStock, deleteProduct };