const mongoose = require('mongoose');

/*
userId
title
message
type
isRead
*/

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['booking', 'payment', 'review', 'general'],
    default: 'general'
  },
  isRead: {
    type: Boolean,
    default: false
  }
},{timestamps: true});

module.exports = mongoose.model('Notification', notificationSchema);