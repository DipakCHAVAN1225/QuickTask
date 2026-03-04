const mongoose = require('mongoose');

/*
providerId

dayOfWeek
startTime
endTime

isAvailable
*/

const providerAvailabilitySchema = new mongoose.Schema({
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Provider',
    required: true
  },
  dayOfWeek: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
  
},{timestamps: true});

module.exports = mongoose.model('ProviderAvailability', providerAvailabilitySchema);