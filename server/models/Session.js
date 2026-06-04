const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true
  },

  language: {
    type: String,
    required: true
  },

  code: {
    type: String,
    required: true
  },

  output: {
    type: String,
    default: ""
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Session", sessionSchema);