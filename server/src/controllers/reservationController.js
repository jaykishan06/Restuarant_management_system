const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

// @desc    Get all reservations
// @route   GET /api/reservations
const getReservations = async (req, res, next) => {
  try {
    const { status, date } = req.query;
    const query = {};

    if (status && status !== 'All') query.status = status;
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.reservationTime = { $gte: start, $lte: end };
    }

    const reservations = await Reservation.find(query)
      .populate('table', 'tableNumber section capacity')
      .sort({ reservationTime: 1 });

    res.json({ success: true, count: reservations.length, reservations });
  } catch (error) {
    next(error);
  }
};

// @desc    Create reservation
// @route   POST /api/reservations
const createReservation = async (req, res, next) => {
  try {
    const { customerName, customerPhone, partySize, reservationTime, table, specialNotes } = req.body;

    const reservation = new Reservation({
      customerName,
      customerPhone,
      partySize,
      reservationTime,
      table,
      specialNotes,
    });

    await reservation.save();

    // Mark table as Reserved if today's reservation
    await Table.findByIdAndUpdate(table, { status: 'Reserved' });

    const populated = await Reservation.findById(reservation._id).populate('table');

    const io = req.app.get('io');
    if (io) {
      io.emit('table_status_updated', { tableId: table, status: 'Reserved' });
    }

    res.status(201).json({ success: true, reservation: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update reservation status
// @route   PATCH /api/reservations/:id
const updateReservationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    reservation.status = status;
    await reservation.save();

    // If seated, mark table Occupied; if cancelled/no-show, mark Available
    if (status === 'Seated') {
      await Table.findByIdAndUpdate(reservation.table, { status: 'Occupied' });
    } else if (status === 'Cancelled' || status === 'No-Show') {
      await Table.findByIdAndUpdate(reservation.table, { status: 'Available' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('table_status_updated', { tableId: reservation.table });
    }

    res.json({ success: true, reservation });
  } catch (error) {
    next(error);
  }
};

module.exports = { getReservations, createReservation, updateReservationStatus };
