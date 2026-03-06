const mongoose = require('mongoose');
const Review = require('../models/review.model');
const Booking = require('../models/booking.model');
const User = require('../models/user.model');

// ============================================================
// FUNCTION: addReview
// DESC: Add a review for a completed booking
// POST /api/reviews/create
// ============================================================
async function addReview(req, res) {
  try {
    const userId = req.user.id;
    const { bookingId, rating, reviewText } = req.body;

    // Validate required fields
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID is required'
      });
    }

    if (!rating) {
      return res.status(400).json({
        success: false,
        message: 'Rating is required'
      });
    }

    // Validate rating range
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5'
      });
    }

    // Validate reviewText if provided
    if (reviewText && typeof reviewText !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Review text must be a string'
      });
    }

    if (reviewText && reviewText.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Review text must not exceed 200 characters'
      });
    }

    // Validate bookingId format
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID format'
      });
    }

    // Check if booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Verify the user owns the booking
    if (booking.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only review your own bookings'
      });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review completed bookings'
      });
    }

    // Check if booking is already reviewed
    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been reviewed'
      });
    }

    // Create the review
    const review = new Review({
      bookingId,
      userId,
      providerId: booking.providerId,
      rating,
      reviewText: reviewText || ''
    });

    await review.save();

    // Update provider's rating and totalReviews
    await updateProviderRating(booking.providerId);

    return res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: review
    });

  } catch (error) {
    console.error('Error in addReview:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// FUNCTION: getReviewsForProvider
// DESC: Get all reviews for a provider (with pagination)
// GET /api/reviews/provider/:providerId
// ============================================================
async function getReviewsForProvider(req, res) {
  try {
    const { providerId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Validate providerId format
    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid provider ID format'
      });
    }

    // Check if provider exists
    const provider = await User.findById(providerId);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Verify user is either the provider or a user
    if (req.user.role !== 'provider' && req.user.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Pagination
    const pageNum = parseInt(page) > 0 ? parseInt(page) : 1;
    const limitNum = parseInt(limit) > 0 ? parseInt(limit) : 10;
    const skip = (pageNum - 1) * limitNum;

    // Get reviews
    const reviews = await Review.find({ providerId })
      .populate('userId', 'name profileImage')
      .populate('bookingId', 'bookingDate serviceId')
      .sort({ reviewDate: -1 })
      .skip(skip)
      .limit(limitNum);

    // Get total count
    const total = await Review.countDocuments({ providerId });

    return res.status(200).json({
      success: true,
      message: 'Reviews retrieved successfully',
      data: {
        reviews,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum)
        }
      }
    });

  } catch (error) {
    console.error('Error in getReviewsForProvider:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// FUNCTION: getUserReviews
// DESC: Get all reviews by the logged-in user
// GET /api/reviews/user
// ============================================================
async function getUserReviews(req, res) {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    // Pagination
    const pageNum = parseInt(page) > 0 ? parseInt(page) : 1;
    const limitNum = parseInt(limit) > 0 ? parseInt(limit) : 10;
    const skip = (pageNum - 1) * limitNum;

    // Get reviews
    const reviews = await Review.find({ userId })
      .populate('providerId', 'name profileImage rating')
      .populate('bookingId', 'bookingDate serviceId serviceAddress totalAmount')
      .sort({ reviewDate: -1 })
      .skip(skip)
      .limit(limitNum);

    // Get total count
    const total = await Review.countDocuments({ userId });

    return res.status(200).json({
      success: true,
      message: 'Your reviews retrieved successfully',
      data: {
        reviews,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum)
        }
      }
    });

  } catch (error) {
    console.error('Error in getUserReviews:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// FUNCTION: getReviewById
// DESC: Get a specific review by ID
// GET /api/reviews/:id
// ============================================================
async function getReviewById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Validate reviewId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid review ID format'
      });
    }

    // Find review
    const review = await Review.findById(id)
      .populate('userId', 'name profileImage')
      .populate('providerId', 'name profileImage rating')
      .populate('bookingId', 'bookingDate serviceId serviceAddress totalAmount status');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check authorization - only the review owner or the provider can view
    if (review.userId._id.toString() !== userId && 
        review.providerId._id.toString() !== userId &&
        req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this review'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Review retrieved successfully',
      data: review
    });

  } catch (error) {
    console.error('Error in getReviewById:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// FUNCTION: updateReview
// DESC: Update a review (only by the user who created it)
// PUT /api/reviews/:id
// ============================================================
async function updateReview(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { rating, reviewText } = req.body;

    // Validate reviewId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid review ID format'
      });
    }

    // Find existing review
    const existingReview = await Review.findById(id);
    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check authorization - only the review owner can update
    if (existingReview.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own reviews'
      });
    }

    // Validate rating if provided
    if (rating !== undefined) {
      if (typeof rating !== 'number' || rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be a number between 1 and 5'
        });
      }
      existingReview.rating = rating;
    }

    // Validate reviewText if provided
    if (reviewText !== undefined) {
      if (typeof reviewText !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Review text must be a string'
        });
      }
      if (reviewText.length > 200) {
        return res.status(400).json({
          success: false,
          message: 'Review text must not exceed 200 characters'
        });
      }
      existingReview.reviewText = reviewText;
    }

    // Save updated review
    await existingReview.save();

    // Update provider's rating if rating changed
    if (rating !== undefined) {
      await updateProviderRating(existingReview.providerId);
    }

    // Fetch updated review with populated fields
    const updatedReview = await Review.findById(id)
      .populate('userId', 'name profileImage')
      .populate('providerId', 'name profileImage rating');

    return res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      data: updatedReview
    });

  } catch (error) {
    console.error('Error in updateReview:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// FUNCTION: deleteReview
// DESC: Delete a review (only by the user who created it)
// DELETE /api/reviews/:id
// ============================================================
async function deleteReview(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Validate reviewId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid review ID format'
      });
    }

    // Find existing review
    const existingReview = await Review.findById(id);
    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check authorization - only the review owner can delete
    if (existingReview.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own reviews'
      });
    }

    const providerId = existingReview.providerId;

    // Delete the review
    await Review.findByIdAndDelete(id);

    // Update provider's rating
    await updateProviderRating(providerId);

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });

  } catch (error) {
    console.error('Error in deleteReview:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// FUNCTION: getProviderAverageRating
// DESC: Get provider's average rating and stats
// GET /api/reviews/provider/:providerId/stats
// ============================================================
async function getProviderAverageRating(req, res) {
  try {
    const { providerId } = req.params;

    // Validate providerId format
    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid provider ID format'
      });
    }

    // Check if provider exists
    const provider = await User.findById(providerId);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Calculate average rating from reviews
    const ratingStats = await Review.aggregate([
      { $match: { providerId: new mongoose.Types.ObjectId(providerId) } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
          fiveStars: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
          fourStars: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
          threeStars: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
          twoStars: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
          oneStars: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } }
        }
      }
    ]);

    const stats = ratingStats[0] || {
      averageRating: 0,
      totalReviews: 0,
      fiveStars: 0,
      fourStars: 0,
      threeStars: 0,
      twoStars: 0,
      oneStars: 0
    };

    // Round average to 1 decimal place
    stats.averageRating = Math.round(stats.averageRating * 10) / 10;

    return res.status(200).json({
      success: true,
      message: 'Provider rating stats retrieved successfully',
      data: stats
    });

  } catch (error) {
    console.error('Error in getProviderAverageRating:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// FUNCTION: getAllReviews
// DESC: Get all reviews (admin only) with pagination
// GET /api/reviews/admin/all
// ============================================================
async function getAllReviews(req, res) {
  try {
    const { page = 1, limit = 20, providerId, userId } = req.query;

    // Build query
    const query = {};
    if (providerId) {
      if (!mongoose.Types.ObjectId.isValid(providerId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid provider ID format'
        });
      }
      query.providerId = providerId;
    }
    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user ID format'
        });
      }
      query.userId = userId;
    }

    // Pagination
    const pageNum = parseInt(page) > 0 ? parseInt(page) : 1;
    const limitNum = parseInt(limit) > 0 ? parseInt(limit) : 20;
    const skip = (pageNum - 1) * limitNum;

    // Get reviews
    const reviews = await Review.find(query)
      .populate('userId', 'name email profileImage')
      .populate('providerId', 'name email profileImage rating')
      .populate('bookingId', 'bookingDate serviceId')
      .sort({ reviewDate: -1 })
      .skip(skip)
      .limit(limitNum);

    // Get total count
    const total = await Review.countDocuments(query);

    return res.status(200).json({
      success: true,
      message: 'All reviews retrieved successfully',
      data: {
        reviews,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum)
        }
      }
    });

  } catch (error) {
    console.error('Error in getAllReviews:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

// ============================================================
// HELPER FUNCTION: updateProviderRating
// DESC: Update provider's rating and totalReviews based on all reviews
// ============================================================
async function updateProviderRating(providerId) {
  try {
    const result = await Review.aggregate([
      { $match: { providerId: new mongoose.Types.ObjectId(providerId) } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    if (result.length > 0) {
      const { averageRating, totalReviews } = result[0];
      await User.findByIdAndUpdate(providerId, {
        rating: Math.round(averageRating * 10) / 10,
        totalReviews: totalReviews
      });
    } else {
      // No reviews left
      await User.findByIdAndUpdate(providerId, {
        rating: 0,
        totalReviews: 0
      });
    }
  } catch (error) {
    console.error('Error updating provider rating:', error);
  }
}

module.exports = {
  addReview,
  getReviewsForProvider,
  getUserReviews,
  getReviewById,
  updateReview,
  deleteReview,
  getProviderAverageRating,
  getAllReviews
};

