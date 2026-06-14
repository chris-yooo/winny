require('dotenv').config();
const express = require('express');
const layouts = require('express-ejs-layouts');
const flash = require('connect-flash');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const path = require('path');
const connectDB = require('./config/database');
const User = require('./models/User');
const { startReminderScheduler } = require('./services/reminderScheduler');
const { sendWelcomeEmail } = require('./services/emailService');

const app = express();
const PORT = process.env.PORT || 3000;

// == DB Connect ==
connectDB();

// == Middleware ==
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layout');
app.use(layouts);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// == Session ==
app.use(session({
  secret: process.env.SESSION_SECRET || 'wm-tipp-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// == Flash Messages ==
app.use(flash());
app.use((req, res, next) => {
  res.locals.messages = req.flash();
  res.locals.user = req.user || null;
  next();
});

// == Flash Messages ==
app.use(flash());

// == Passport ==
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(
  async (username, password, done) => {
    try {
      const user = await User.findOne({ username });
      if (!user) return done(null, false, { message: 'Benutzer nicht gefunden' });
      
      const isMatch = await user.comparePassword(password);
      if (!isMatch) return done(null, false, { message: 'Falsches Passwort' });
      
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// == Auth Middleware ==
const ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
};

// == Routes ==
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const predictionRoutes = require('./routes/predictions');
const leaderboardRoutes = require('./routes/leaderboard');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/admin');

app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', predictionRoutes);
app.use('/', leaderboardRoutes);
app.use('/', profileRoutes);
app.use('/admin', adminRoutes);

// Set isAdmin globally for all authenticated users (for now, everyone is admin)
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  res.locals.isAdmin = !!req.isAuthenticated(); // Everyone with login can access admin features
  
  if (!res.locals.user && req.isAuthenticated()) {
    res.locals.user = req.user;
  }
  
  next();
});

// == Home Page ==
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect('/dashboard');
  }
  res.render('home', { user: req.user, layout: 'layout' });
});

// == Error Handler ==
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { message: 'Interner Serverfehler' });
});

// == Start Server ==
app.listen(PORT, () => {
  console.log(`\n🏆 WM Tipp 2026 läuft auf http://localhost:${PORT}`);
  console.log('📧 Login: /login | Registrieren: /register');
  console.log('📊 Dashboard: /dashboard | Tabelle: /leaderboard');
  console.log('✍️ Tipps: /tipps | Profil: /profil\n');
  
  startReminderScheduler();
});

module.exports = app;
