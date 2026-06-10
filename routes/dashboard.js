const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');
const Match = require('../models/Match');
const Prediction = require('../models/Prediction');

// Middleware
const ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
};

// Dashboard - Übersicht für eingeloggte User
router.get('/dashboard', ensureAuth, async (req, res) => {
  try {
    const upcomingMatches = await Match.find({ status: 'upcoming' })
      .sort({ date: 1 })
      .limit(6);
    
    const finishedMatches = await Match.find({ status: 'finished' })
      .sort({ date: -1 })
      .limit(5);

    const myPredictions = await Prediction.find({ user: req.user._id });
    const correctCount = myPredictions.filter(p => p.isCorrect).length;

    res.render('dashboard/index', {
      upcomingMatches,
      finishedMatches,
      myPredictions,
      correctCount,
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Interner Fehler' });
  }
});

module.exports = router;
