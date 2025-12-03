const passport = require("passport")
const User = require("./../models/User")

// @desc    Show Login Page
exports.getLogin = (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect('/chat');
  }
  res.render('login', { layout: false }); // No main layout for login page
};

// @desc    Show Main Chat Page
exports.getChat = (req, res) => {
  // Render the chat app, passing in the user object
  // Handlebars will inject this into the page
  let user = req.user.toObject()
  user.avatar = user.avatar?.split("=")[0] ?? null;
  res.render('chat', {
    user
  });
};

// apis controller

exports.signup = async (req,res)=>{
  try{
    const { email, password, name } = req.body;

    // --- Basic Validation ---
    if (!email || !password || !name) {
        return res.status(400).json({ message: 'Please fill in all fields.' });
    }
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
        return res.status(400).json({ message: 'Email already in use.' });
    }

    // --- Create New User ---
    const newUser = new User({
        name: name,
        email: email,
        password: password
        // Add any other fields you require, e.g., googleId: null
    });

    await newUser.save();

    // --- 2. SIGNUP: Manually create a session ---
    req.login(newUser, (err) => {
      if (err) {
        return next(err);
      }
      return res.redirect('/chat');
    });
  } catch(err){
    console.error(err);
    return next(err);
  }
}

exports.login = passport.authenticate('local', {
  successRedirect: '/chat',
  failureRedirect: '/',
});