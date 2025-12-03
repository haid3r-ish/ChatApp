require('dotenv').config();
const express = require('express');
// const https = require('https');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const { engine } = require('express-handlebars');
const path = require('path');
const cors = require('cors');
const fs = require("fs")


// const options = {
//   key: fs.readFileSync('./key.pem', {encoding: "utf8"}),
//   cert: fs.readFileSync('./cert.pem', {encoding: "utf8"}),
//   minVersion: 'TLSv1.2'
// };

// --- Load Configs ---
require('./config/passport')(passport);
const connectDB = require('./config/database');

// --- Connect to Database ---
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- Middleware ---
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cors()); // Allow cross-origin requests

// Serve static files (uploads, css)
app.use(express.static(path.join(__dirname, 'public')));

// View Engine (Handlebars)
app.engine('.hbs', engine({ extname: '.hbs', defaultLayout: 'main' }));
app.set('view engine', '.hbs');
app.set('views', path.join(__dirname, 'views'));

// Sessions (Must be before Passport)
const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24 hours
});

app.use(sessionMiddleware);

// Passport Middleware
app.use(passport.initialize());
app.use(passport.session());

// Make session data available to Socket.IO
const wrap = middleware => (socket, next) => middleware(socket.request, {}, next);
io.use(wrap(sessionMiddleware));
io.use(wrap(passport.initialize()));
io.use(wrap(passport.session()));

// --- Socket.IO Handler ---
require('./socket/socketHandler')(io);

// --- Routes ---
app.use((req, res, next) => {
  next();
});
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/api', require('./routes/api'));

// --- Start Server ---
const PORT = process.env.PORT || 5500;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});