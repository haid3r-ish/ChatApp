const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  msg: {
    type: {
      type: String,
      enum: ['text', 'image', 'voice'],
      required: true
    },
    message: { // Stores text or a URL to the file in /public/uploads
      type: String,
      required: true
    }
  }
}, { timestamps: true });

// Create indexes for efficient querying
MessageSchema.index({ sender: 1, receiver: 1, createdAt: 1 });
MessageSchema.index({ receiver: 1, sender: 1, createdAt: 1 });

module.exports = mongoose.model('Message', MessageSchema);