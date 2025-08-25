const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema({
      employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
      date:Date,
      reason:String,
      status:{ type: String, enum: ['pending', 'granted', 'rejected'], default: 'pending' }

});

module.exports = mongoose.model('Leave',LeaveSchema);