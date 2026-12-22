const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    spiceLevel: {
      type: String,
      default: 'Medium',
    },
    selectedAddOns: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
      },
    ],
    kitchenNotes: {
      type: String,
      default: '',
    },
    itemStatus: {
      type: String,
      enum: ['Pending', 'Preparing', 'Ready', 'Served'],
      default: 'Pending',
    },
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    orderType: {
      type: String,
      enum: ['Dine-In', 'Takeaway', 'Delivery'],
      default: 'Dine-In',
      required: true,
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      default: null,
    },
    customerInfo: {
      name: { type: String, default: '' },
      phone: { type: String, default: '' },
      deliveryAddress: { type: String, default: '' },
    },
    waiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    items: [orderItemSchema],
    orderStatus: {
      type: String,
      enum: ['Pending', 'Preparing', 'Ready', 'Served', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    kitchenTimer: {
      startedAt: { type: Date, default: Date.now },
      readyAt: { type: Date },
      servedAt: { type: Date },
    },
    subtotal: {
      type: Number,
      required: true,
      default: 0,
    },
    discount: {
      type: {
        type: String,
        enum: ['percentage', 'flat'],
        default: 'percentage',
      },
      value: {
        type: Number,
        default: 0,
      },
      amount: {
        type: Number,
        default: 0,
      },
    },
    taxes: {
      cgst: { type: Number, default: 0 },
      sgst: { type: Number, default: 0 },
      totalTax: { type: Number, default: 0 },
    },
    grandTotal: {
      type: Number,
      required: true,
      default: 0,
    },
    payment: {
      method: {
        type: String,
        enum: ['Pending', 'Cash', 'Card', 'UPI', 'Split'],
        default: 'Pending',
      },
      splitDetails: [
        {
          method: { type: String, enum: ['Cash', 'Card', 'UPI'] },
          amount: { type: Number, min: 0 },
        },
      ],
      paidAt: {
        type: Date,
      },
      status: {
        type: String,
        enum: ['Unpaid', 'Paid', 'Refunded'],
        default: 'Unpaid',
      },
    },
    isParked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ orderStatus: 1 });
orderSchema.index({ table: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
