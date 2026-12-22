const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    restaurantName: {
      type: String,
      default: 'Royal Feast RMS',
      required: true,
      trim: true,
    },
    address: {
      type: String,
      default: '42 Culinary Boulevard, Gourmet Quarter',
      trim: true,
    },
    phone: {
      type: String,
      default: '+91 98765 43210',
      trim: true,
    },
    gstin: {
      type: String,
      default: '27AABCU9603R1ZX',
      trim: true,
    },
    cgstRate: {
      type: Number,
      default: 2.5, // 2.5% CGST
      min: 0,
    },
    sgstRate: {
      type: Number,
      default: 2.5, // 2.5% SGST
      min: 0,
    },
    serviceChargeRate: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: '₹',
    },
    receiptFooter: {
      type: String,
      default: 'Thank you for dining with us! Please visit again.',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Settings', settingsSchema);
