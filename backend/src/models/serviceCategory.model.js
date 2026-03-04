const mongoose = require('mongoose');



/*
name
icon
description

*/
const serviceCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  icon: {
    type: String
  },
  description: {
    type: String
  }

},{timestamps: true});



module.exports = mongoose.model('ServiceCategory', serviceCategorySchema);
