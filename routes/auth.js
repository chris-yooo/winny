const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');

// Login page
router.get('/login', (req, res) => {
  res.render('auth/login', { layout: false, error: null });
});

// Login submit
router.post('/login',
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
  })
);

// Register page
router.get('/register', (req, res) => {
  res.render('auth/register', { layout: false, error: null });
});

// Register submit
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.render('auth/register', { error: 'Passwörter stimmen nicht überein' });
    }

    if (await User.findOne({ $or: [{ username }, { email }] })) {
      return res.render('auth/register', { error: 'Benutzername oder E-Mail bereits vergeben' });
    }

    const user = await User.create({ username, email, password });
    req.login(user, (err) => {
      if (err) return next(err);
      res.redirect('/dashboard');
    });
  } catch (err) {
    next(err);
  }
});

// Logout
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy();
    res.redirect('/');
  });
});

module.exports = router;
