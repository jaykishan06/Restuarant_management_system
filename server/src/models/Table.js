const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: String,
      required: [true, 'Table number or identifier is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    section: {
      type: String,
      enum: ['Main Dining', 'Patio', 'Bar', 'Private Dining'],
      default: 'Main Dining',
    },
    capacity: {
      type: Number,
      required: [true, 'Seating capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      default: 4,
    },
    status: {
      type: String,
      enum: ['Available', 'Occupied', 'Reserved', 'Needs Cleaning'],
      default: 'Available',
    },
    currentOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    assignedWaiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    position: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
    },
    isMerged: {
      type: Boolean,
      default: false,
    },
    mergedWith: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Table',
      },
    ],
  },
  {
    timestamps: true,
  }
);

tableSchema.index({ status: 1 });
tableSchema.index({ section: 1 });

module.exports = mongoose.model('Table', tableSchema);
