// ============================================================
// FILE: routes/review.routes.js
// DESC: Review routes
// ============================================================

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/Auth.middleware');
const reviewController = require('../controller/review.controller');

// ============================================================
// PUBLIC ROUTES
// ============================================================

// GET /api/reviews/provider/:providerId/stats - Get provider rating stats (public)
router.get('/provider/:providerId/stats', reviewController.getProviderAverageRating);

// GET /api/reviews/provider/:providerId - Get reviews for a provider (public)
router.get('/provider/:providerId', reviewController.getReviewsForProvider);

// ============================================================
// PROTECTED ROUTES (Requires Authentication)
// ============================================================

// POST /api/reviews/create - Add a review for a completed booking
router.post('/create', authMiddleware, reviewController.addReview);

// GET /api/reviews/user - Get all reviews by the logged-in user
router.get('/user', authMiddleware, reviewController.getUserReviews);

// GET /api/reviews/:id - Get a specific review by ID
router.get('/:id', authMiddleware, reviewController.getReviewById);

// PUT /api/reviews/:id - Update a review
router.put('/:id', authMiddleware, reviewController.updateReview);

// DELETE /api/reviews/:id - Delete a review
router.delete('/:id', authMiddleware, reviewController.deleteReview);

// ============================================================
// ADMIN ROUTES (Requires Admin Role)
// Note: Add admin middleware check where needed
// ============================================================

// GET /api/reviews/admin/all - Get all reviews (admin with pagination)
router.get('/admin/all', authMiddleware, reviewController.getAllReviews);

module.exports = router;

