const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validateBody, createBookingSchema } = require('../middleware/validate');
const {
    addBooking,
    getMyBookings,
    getBookingsByUser,
    getAllBookings,
    cancelBooking,
    updateBooking
} = require('../controllers/bookingController');

// User / Admin routes (requireAuth)
router.post('/', requireAuth, validateBody(createBookingSchema), addBooking);
router.get('/my-bookings', requireAuth, getMyBookings);
router.get('/user/:email', requireAuth, getBookingsByUser);
router.put('/:id', requireAuth, updateBooking);
router.delete('/:id', requireAuth, cancelBooking);

// Admin-only view all bookings
router.get('/', requireAuth, requireAdmin, getAllBookings);

module.exports = router;
