const mongoose = require('mongoose');

/*
title
description
categoryId
providerId
price
duration
location
isActive
*/
const serviceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServiceCategory',
    required: true
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    required: true
  },
  location: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
  
  
},{timestamps: true});

module.exports = mongoose.model('Service', serviceSchema);