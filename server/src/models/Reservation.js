const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    customerPhone: {
      type: String,
      required: [true, 'Contact phone number is required'],
      trim: true,
    },
    partySize: {
      type: Number,
      required: [true, 'Party size is required'],
      min: [1, 'Party size must be at least 1 person'],
    },
    reservationTime: {
      type: Date,
      required: [true, 'Reservation date and time are required'],
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: [true, 'Table assignment is required'],
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Seated', 'Cancelled', 'No-Show'],
      default: 'Confirmed',
    },
    specialNotes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

reservationSchema.index({ reservationTime: 1 });
reservationSchema.index({ table: 1, reservationTime: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
