// backend/models/Product.js
const mongoose = require('mongoose');

// Keep these lists the same as in frontend/src/utils/productOptions.js
const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Oilseeds', 'Other'];
const UNITS = ['kg', 'quintal', 'ton', 'dozen', 'piece'];
const MAX_IMAGES = 4;

const wholeNumber = { validator: Number.isInteger, message: 'Use whole numbers for stock. For smaller amounts, choose a smaller unit such as kg' };

const productSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: {
      type: String, required: [true, 'Product name is required'], trim: true,
      minlength: [2, 'Product name is too short'], maxlength: [60, 'Product name is too long'],
    },
    variety: { type: String, trim: true, maxlength: [60, 'Variety is too long'] },
    category: { type: String, required: [true, 'Choose a category'], enum: { values: CATEGORIES, message: 'Choose a valid category' } },
    description: { type: String, trim: true, maxlength: [600, 'Description is too long'] },
    unit: { type: String, required: [true, 'Choose a unit'], enum: { values: UNITS, message: 'Choose a valid unit' } },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be at least ₹1'], max: [10000000, 'Price is too high'] },

    // Stock
    quantity: { type: Number, required: [true, 'Available stock is required'], min: [0, 'Stock cannot be less than 0'], max: [10000000, 'Stock is too high'], validate: wholeNumber },
    lowStockAt: { type: Number, default: 0, min: [0, 'Low stock level cannot be less than 0'], validate: wholeNumber },

    harvestDate: { type: Date },
    location: {
      city: { type: String, trim: true, maxlength: 60 },
      state: { type: String, trim: true, maxlength: 60 },
    },

    // Photos are made small in the browser and saved here as text (data URLs).
    // The first photo is the main one.
    images: {
      type: [
        {
          type: String,
          maxlength: [300000, 'A photo is too large'],
          match: [/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, 'Photos must be JPG, PNG or WebP'],
        },
      ],
      validate: { validator: (list) => list.length <= MAX_IMAGES, message: `You can add up to ${MAX_IMAGES} photos` },
    },

    // active = buyers can see it, paused = hidden by the farmer
    status: { type: String, enum: ['active', 'paused'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);