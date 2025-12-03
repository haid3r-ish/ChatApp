const express = require('express');
const passport = require('passport');
const router = express.Router();
const {login,signup} = require("./../controllers/authController")

// @desc    Auth with Google
// @route   GET /auth/google
router.get('/google', (req,res,next)=>{console.log("appear");next()},passport.authenticate('google', { scope: ['profile', 'email'] }));

// @desc    Google auth callback
// @route   GET /auth/google/callback
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    // Successful authentication, redirect to chat.
    res.redirect('/chat');
  }
);

router.post("/login",login)
router.post("/signup",signup)



// @desc    Logout user
// @route   GET /auth/logout
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) { return next(err); }
    res.redirect('/');
  });
});

module.exports = router;