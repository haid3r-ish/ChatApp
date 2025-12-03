const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
  },
  email: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  avatar: {
    type: String,
  },
  password: {
    type: String,
    select: false
  }
});

// THE MOST IMPORTANT LINE:
// This line takes the 'schema' and turns it into a 'model'
// that has functions like .findOne(), .create(), etc.
module.exports = mongoose.model('User', userSchema);