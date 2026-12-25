// backend/routes/productRoutes.js
const express = require('express');
const {
  listMyProducts, getMyProduct, createProduct, updateProduct, changeStock, deleteProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Every route in this file is farmer only.
// Photos need a bigger limit, so the body is read here, after the login check.
router.use(protect, authorize('farmer'), express.json({ limit: '2mb' }));

router.get('/mine', listMyProducts);
router.get('/mine/:id', getMyProduct);
router.post('/', createProduct);
router.patch('/:id', updateProduct);
router.patch('/:id/stock', changeStock);
router.delete('/:id', deleteProduct);

module.exports = router;