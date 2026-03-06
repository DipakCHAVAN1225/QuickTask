// /api/bookings

// APIs

// POST   /api/bookings/create
// GET    /api/bookings/user
// GET    /api/bookings/provider
// GET    /api/bookings/:id
// PUT    /api/bookings/cancel/:id
// PUT    /api/bookings/accept/:id
// PUT    /api/bookings/reject/:id
// PUT    /api/bookings/complete/:id

const mongoose = require('mongoose');
const Booking = require('../models/booking.model');

async function createBooking(req, res) {
  try {
    const userId = req.user.id;
    // Accept both frontend and model field names
    const { 
      serviceId, 
      providerId, 
      date, 
      serviceType,
      scheduledTime,
      location,
      description,
      amount,
      totalAmount 
    } = req.body;
    
    // Map frontend fields to model fields
    const booking = new Booking({
      userId: userId,
      providerId: providerId,
      serviceId: serviceId || null, // May be null for now
      bookingDate: date || (scheduledTime ? new Date(scheduledTime) : new Date()),
      bookingTime: scheduledTime ? new Date(scheduledTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '',
      serviceAddress: location || '',
      city: '',
      pincode: '',
      totalAmount: totalAmount || amount || 0,
      status: 'pending',
      paymentStatus: 'pending'
    });
    
    await booking.save();
    
    // Create payment record
    const Payment = require('../models/payment.model');
    const payment = new Payment({
      booking: booking._id,
      user: userId,
      amount: booking.totalAmount,
      status: 'pending'
    });
    await payment.save();
    
    return res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

async function getUserBookings(req, res) {
  try {
    const userId = req.user.id;
    const bookings = await Booking.find({ userId: userId })
      .populate('serviceId')
      .populate('providerId', 'name profileImage');
    return res.status(200).json({
      success: true,
      message: 'Bookings retrieved successfully',
      data: bookings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

async function getProviderBookings(req, res) {
  try {
    const providerId = req.user.id;
    const bookings = await Booking.find({ providerId: providerId })
      .populate('serviceId')
      .populate('userId', 'name profileImage email');
    return res.status(200).json({
      success: true,
      message: 'Bookings retrieved successfully',
      data: bookings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

async function getBookingById(req, res) {
  try {
    const bookingId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }
    const booking = await Booking.findById(bookingId)
      .populate('serviceId')
      .populate('providerId', 'name profileImage')
      .populate('userId', 'name email profileImage');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Booking retrieved successfully',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

async function cancelBooking(req, res) {
  try {
    const bookingId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }
    booking.status = 'cancelled';
    await booking.save();
    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

async function acceptBooking(req, res) {
  try {
    const bookingId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    if (booking.providerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }
    booking.status = 'accepted';
    await booking.save();
    return res.status(200).json({
      success: true,
      message: 'Booking accepted successfully',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

async function rejectBooking(req, res) {
  try {
    const bookingId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    if (booking.providerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }
    booking.status = 'rejected';
    await booking.save();
    return res.status(200).json({
      success: true,
      message: 'Booking rejected successfully',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

async function completeBooking(req, res) {
  try {
    const bookingId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    if (booking.providerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }
    booking.status = 'completed';
    await booking.save();
    return res.status(200).json({
      success: true,
      message: 'Booking completed successfully',
      data: booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}

module.exports = {
  createBooking,
  getUserBookings,
  getProviderBookings,
  getBookingById,
  cancelBooking,
  acceptBooking,
  rejectBooking,
  completeBooking
};