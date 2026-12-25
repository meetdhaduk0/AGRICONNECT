const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String, required: [true, 'Email is required'], unique: true,
      lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    phone: {
      type: String, required: [true, 'Phone number is required'],
      match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: [8, 'Password must be at least 8 characters'], select: false },
    role: { type: String, enum: ['farmer', 'customer', 'retailer', 'admin'], default: 'customer' },
    address: {
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      pincode: { type: String, trim: true, match: [/^\d{6}$/, 'Pincode must be 6 digits'] },
    },
    // Extra details for farmers
    farm: {
      name: { type: String, trim: true, maxlength: [80, 'Farm name is too long'] },
      sizeAcres: { type: Number, min: [0, 'Farm size cannot be negative'], max: [100000, 'Farm size is too large'] },
      mainCrops: { type: String, trim: true, maxlength: [150, 'Main crops is too long'] },
      about: { type: String, trim: true, maxlength: [400, 'About is too long'] },
    },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
   
    // Farmer verification workflow
    verificationStatus: {
      type: String,
      enum: ['not_required', 'pending', 'approved', 'rejected'],
      default: 'not_required',
    },
    reviewedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionReason: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

// Never send the password in JSON
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);