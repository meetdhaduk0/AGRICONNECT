// frontend/src/utils/productOptions.js
// Keep these lists the same as in backend/models/Product.js
export const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Oilseeds', 'Other'];
export const UNITS = ['kg', 'quintal', 'ton', 'dozen', 'piece'];
export const MAX_IMAGES = 4;

export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

// Which badge to show for a product
export const stockStatus = (p) => {
  if (p.quantity === 0) return 'soldout';
  if (p.status === 'paused') return 'paused';
  if (p.quantity <= p.lowStockAt) return 'low';
  return 'active';
};