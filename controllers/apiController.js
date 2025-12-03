const User = require('../models/User');
const Message = require('../models/Message');
const mongoose = require('mongoose');

// @desc    Get all users except the logged-in one
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select('-googleId');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Search for users by display name
exports.searchUsers = async (req, res) => {
  try {
    const searchTerm = req.query.q || '';
    const users = await User.find({
      displayName: { $regex: searchTerm, $options: 'i' },
      _id: { $ne: req.user.id }
    }).select('-googleId');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get message history with a friend
exports.getMessages = async (req, res) => {
  try {
    const friendId = req.params.friendId;
    const myId = req.user.id;

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: friendId },
        { sender: friendId, receiver: myId }
      ]
    })
    .populate('sender', 'displayName avatar') // Populate sender info
    .sort({ createdAt: 1 }); // Sort by time

    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Handle file upload
exports.uploadFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  // Return the path to the file
  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({ url: fileUrl });
};

// @desc    Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    console.log("user",req.user)
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: {name} },
      { new: true, runValidators: true }
    ).select('-googleId');
    console.log("profile return",updatedUser)
    res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};