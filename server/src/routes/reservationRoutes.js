const express = require('express');
const router = express.Router();
const { verifyJWT } = require('../middlewares/auth');
const {
  getReservations,
  createReservation,
  updateReservationStatus,
} = require('../controllers/reservationController');

router.get('/', verifyJWT, getReservations);
router.post('/', verifyJWT, createReservation);
router.patch('/:id/status', verifyJWT, updateReservationStatus);

module.exports = router;
