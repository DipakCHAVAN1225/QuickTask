const mongoose = require("mongoose");

/*
bookingId
userId
providerId

amount
paymentMethod (card | upi | cash)

paymentStatus (pending | completed | failed)

transactionId

paidAt
*/
const paymentSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'upi', 'cash'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    unique: true
  },
  paidAt: {
    type: Date
  }

},{timestamps: true});

module.exports = mongoose.model('Payment', paymentSchema);


