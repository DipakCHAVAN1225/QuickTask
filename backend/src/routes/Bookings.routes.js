// ============================================================
// FILE: routes/bookings.js
// ============================================================

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const authMiddleware = require('../middleware/Auth.middleware');


const bookingController = require('../controller/booking.controller');

// POST   /api/bookings/create
router.post('/create', authMiddleware, bookingController.createBooking);

// GET    /api/bookings/user
router.get('/user', authMiddleware, bookingController.getUserBookings);

// GET    /api/bookings/provider
router.get('/provider', authMiddleware, bookingController.getProviderBookings);

// GET    /api/bookings/:id
router.get('/:id', authMiddleware, bookingController.getBookingById);

// PUT    /api/bookings/cancel/:id
router.put('/cancel/:id', authMiddleware, bookingController.cancelBooking);

// PUT    /api/bookings/accept/:id
router.put('/accept/:id', authMiddleware, bookingController.acceptBooking);

// PUT    /api/bookings/reject/:id
router.put('/reject/:id', authMiddleware, bookingController.rejectBooking);

// PUT    /api/bookings/complete/:id
router.put('/complete/:id', authMiddleware, bookingController.completeBooking);

module.exports = router;