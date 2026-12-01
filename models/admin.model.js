const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {

    mobileNumber: {
      type: String,
      required: true,
      unique: true,
      match: /^[6-9]\d{9}$/
    },

    password: {
      type: String,
      required: true
    },
   
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Admin', adminSchema);