const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const Prediction = require('../models/Prediction');
const User = require('../models/User');

// Admin: Spiel hinzufügen Seite
router.get('/spiel-hinzufuegen', (req, res) => {
  res.render('admin/add-match', { user: req.user });
});

// Admin: Alle Spiele mit Ergebnis-Eingabe
router.get('/spiele-ubersicht', async (req, res) => {
  try {
    const matches = await Match.find().sort({ date: 1 });
    
    // Für jedes Spiel die echten Tipps laden
    for (const match of matches) {
      match.userPredictions = await Prediction.find({ match: match._id })
        .populate('user', 'displayName username')
        .lean();
    }

    res.render('admin/matches-overview', { 
      title: 'Spiele Übersicht - Ergebnisse eingeben',
      matches,
      user: req.user 
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Interner Fehler' });
  }
});

// Admin: Alle Spiele anzeigen (API für AJAX)
router.get('/matches', async (req, res) => {
  const matches = await Match.find().sort({ date: 1 });
  res.json(matches);
});

// Admin: Spiel erstellen
router.post('/matches', async (req, res) => {
  try {
    const match = await Match.create(req.body);
    res.json({ success: true, match });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Spiel-Ergebnis speichern (korrigierter Pfad)
router.post('/matches/:id/result', async (req, res) => {
  try {
    const { scoreA, scoreB } = req.body;
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      {
        scoreA,
        scoreB,
        status: 'finished'
      },
      { new: true }
    );

    // Punkte berechnen für alle Vorhersagen
    const predictions = await Prediction.find({ match: match._id });
    let totalPoints = 0;

    for (const pred of predictions) {
      let points = 0;
      if (pred.scoreA === scoreA && pred.scoreB === scoreB) {
        points = 3; // Exakte Vorhersage
        pred.isCorrect = true;
      } else if (
        (pred.scoreA > pred.scoreB && scoreA > scoreB) ||
        (pred.scoreA < pred.scoreB && scoreA < scoreB) ||
        (pred.scoreA === pred.scoreB && scoreA === scoreB)
      ) {
        points = 1; // Richtige Richtung
        pred.isCorrect = true;
      }
      pred.points = points;
      await pred.save();
      totalPoints += points;
    }

    // User Punkte aktualisieren
    const userIds = [...new Set(predictions.map(p => p.user.toString()))];
    for (const userId of userIds) {
      const userPredictions = await Prediction.find({ user: userId });
      const correct = userPredictions.filter(p => p.isCorrect).length;
      const exact = userPredictions.filter(p => p.points === 3).length;
      const total = userPredictions.reduce((sum, p) => sum + p.points, 0);

      await User.findByIdAndUpdate(userId, {
        totalPoints: total,
        correctPredictions: correct,
        exactPredictions: exact
      });
    }

    res.json({ success: true, match, totalPoints });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
