const express = require('express');
const router = express.Router();
const passport = require('passport');
const Match = require('../models/Match');
const Prediction = require('../models/Prediction');

const ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
};

// Tipps abgeben - Alle offenen Spiele
router.get('/tipps', ensureAuth, async (req, res) => {
  try {
    const upcomingMatches = await Match.find({ status: 'upcoming' }).sort({ date: 1 });
    const userPredictions = await Prediction.find({ user: req.user._id }).select('match');
    const predictionMatchIds = userPredictions.map(p => p.match.toString());

    res.render('predictions/index', {
      matches: upcomingMatches.filter(m => !predictionMatchIds.includes(m._id.toString())),
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Interner Fehler' });
  }
});

// Tipp speichern (alle Spiele auf einmal)
router.post('/tipps', ensureAuth, async (req, res) => {
  try {
    const predictionsData = req.body; // Array von { matchId, scoreA, scoreB }

    if (!Array.isArray(predictionsData) || predictionsData.length === 0) {
      return res.status(400).render('error', { message: 'Keine Tipps empfangen' });
    }

    const savedPredictions = [];
    
    for (const pred of predictionsData) {
      const { matchId, scoreA, scoreB } = pred;

      // Spiel finden
      const match = await Match.findById(matchId);
      if (!match) continue;

      // Prüfe ob Deadline erreicht
      if (new Date() > match.predictionDeadline) {
        console.log(`Tipp für ${match.teamA.name} vs ${match.teamB.name}: Deadline überschritten`);
        continue;
      }

      // Bestehenden Tipp löschen falls vorhanden
      await Prediction.deleteOne({ user: req.user._id, match: matchId });

      const prediction = await Prediction.create({
        user: req.user._id,
        match: matchId,
        scoreA: parseInt(scoreA),
        scoreB: parseInt(scoreB)
      });
      
      savedPredictions.push(match.teamA.name + ' vs ' + match.teamB.name);
    }

    console.log(`Tipps gespeichert für ${savedPredictions.length} Spiele`);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Interner Fehler' });
  }
});

// Tipp speichern (einzelnes Spiel - für AJAX/individuelle Updates)
router.post('/tipps/:matchId', ensureAuth, async (req, res) => {
  try {
    const { scoreA, scoreB } = req.body;

    await Prediction.findOneAndUpdate(
      { user: req.user._id, match: req.params.matchId },
      { scoreA: parseInt(scoreA), scoreB: parseInt(scoreB) },
      { upsert: true, new: true }
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Tipp bearbeiten
router.put('/tipps/:matchId', ensureAuth, async (req, res) => {
  try {
    const { scoreA, scoreB } = req.body;
    const prediction = await Prediction.findOne({ user: req.user._id, match: req.params.matchId });

    if (!prediction) {
      return res.status(404).render('error', { message: 'Tipp nicht gefunden' });
    }

    prediction.scoreA = parseInt(scoreA);
    prediction.scoreB = parseInt(scoreB);
    prediction.points = 0;
    prediction.isCorrect = false;
    await prediction.save();

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

module.exports = router;
