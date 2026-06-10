const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Prediction = require('../models/Prediction');

const ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
};

// Leaderboard - Alle User sortiert nach Punkten
router.get('/leaderboard', ensureAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password -__v');
    const leaderboard = [];
    
    for (const user of users) {
      const predictions = await Prediction.find({ user: user._id });
      let totalPoints = 0;
      let correctPredictions = 0;
      let exactPredictions = 0;
      
      for (const pred of predictions) {
        totalPoints += pred.points || 0;
        if (pred.isCorrect) correctPredictions++;
        if (pred.points === 3) exactPredictions++;
      }
      
      leaderboard.push({
        _id: user._id,
        username: user.username,
        displayName: user.displayName,
        profilePicture: user.profilePicture,
        totalPoints,
        correctPredictions,
        exactPredictions,
        totalTips: predictions.length
      });
    }
    
    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints || b.correctPredictions - a.correctPredictions);
    res.render('leaderboard/index', { leaderboard, user: req.user });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Interner Fehler' });
  }
});

module.exports = router;
