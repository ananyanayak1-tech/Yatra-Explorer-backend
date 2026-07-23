const express = require('express');
const router = express.Router();
const {
    addBooking,
    getBookingsByUser,
    cancelBooking
} = require('../controllers/bookingController');

router.post('/', addBooking);
router.get('/user/:email', getBookingsByUser);
router.delete('/:id', cancelBooking);

module.exports = router;
