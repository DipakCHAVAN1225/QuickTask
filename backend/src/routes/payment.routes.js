// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');


// /api/payments

// APIs

// POST   /api/payments/create-order
// POST   /api/payments/verify
// GET    /api/payments/booking/:bookingId
// GET    /api/payments/history

const paymentController = require('../controller/payment.controller');

// POST   /api/payments/create-order
router.post('/create-order', paymentController.createOrder);

// POST   /api/payments/verify
router.post('/verify', paymentController.verifyPayment);

// GET    /api/payments/booking/:bookingId
router.get('/booking/:bookingId', paymentController.getPaymentByBooking);

// GET    /api/payments/history
router.get('/history', paymentController.paymentHistory);

module.exports = router;

