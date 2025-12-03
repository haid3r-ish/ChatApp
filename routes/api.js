const express = require('express');
const router = express.Router();
const { ensureAuth } = require('../middleware/authMiddleware');
const {
  getUsers,
  searchUsers,
  getMessages,
  uploadFile,
  updateProfile
} = require('../controllers/apiController');

// --- File Upload (Multer) ---
const multer = require('multer');
const path = require('path');

// Set up storage for Multer
const storage = multer.diskStorage({
  destination: './public/uploads/',
  filename: function(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage: storage });

// --- API Routes (all are protected) ---

// Get all users (for chat list)
router.get('/users', ensureAuth, getUsers);

// Search for users
router.get('/search', ensureAuth, searchUsers);

// Get message history with a specific friend
router.get('/messages/:friendId', ensureAuth, getMessages);

// Handle file uploads (gallery, voice)
router.post('/upload', ensureAuth, upload.single('file'), uploadFile);

// Update user profile (name, avatar)
router.put('/profile', ensureAuth, updateProfile);

module.exports = router;