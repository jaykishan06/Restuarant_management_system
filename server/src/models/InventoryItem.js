const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Inventory item name is required'],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Dairy', 'Meat', 'Grains', 'Produce', 'Beverage Stock', 'Spices & Condiments', 'Bakery', 'Packaging'],
      default: 'Produce',
    },
    unit: {
      type: String,
      enum: ['kg', 'g', 'ltr', 'ml', 'pcs', 'pack'],
      required: [true, 'Measurement unit is required'],
    },
    currentStock: {
      type: Number,
      required: [true, 'Current stock level is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    minThreshold: {
      type: Number,
      required: [true, 'Minimum threshold is required for low-stock alerts'],
      default: 5,
    },
    costPerUnit: {
      type: Number,
      required: [true, 'Unit cost is required'],
      min: [0, 'Cost per unit must be non-negative'],
      default: 0,
    },
    supplier: {
      type: String,
      trim: true,
      default: 'General Supplier',
    },
    lastRestocked: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

inventoryItemSchema.index({ currentStock: 1 });
inventoryItemSchema.index({ category: 1 });

// Virtual to determine if stock is low
inventoryItemSchema.virtual('isLowStock').get(function () {
  return this.currentStock <= this.minThreshold;
});

inventoryItemSchema.set('toJSON', { virtuals: true });
inventoryItemSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('InventoryItem', inventoryItemSchema);
