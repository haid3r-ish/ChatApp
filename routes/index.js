const express = require('express');
    const router = express.Router();
    const { ensureAuth } = require('../middleware/authMiddleware');
    const { getLogin, getChat } = require('../controllers/authController');

    // @desc    Login/Landing page
    // @route   GET /
    router.get('/', getLogin);

    // @desc    Main Chat page
    // @route   GET /chat
    router.get('/chat', ensureAuth, getChat); // <-- THERE IT IS!

    module.exports = router;