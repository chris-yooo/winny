const express = require('express');
const router = express.Router();
const passport = require('passport');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');

const ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
};

// Storage für Profilbilder
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/'),
  filename: (req, file, cb) => cb(null, `profile-${req.user._id}-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Profilseite
router.get('/profil', ensureAuth, async (req, res) => {
  const user = await User.findById(req.user._id);
  res.render('profile/index', { user, success: null, error: null });
});

// Profil aktualisieren
router.post('/profil', ensureAuth, async (req, res) => {
  try {
    const { displayName, reminderEnabled, reminderEmail } = req.body;
    await User.findByIdAndUpdate(req.user._id, {
      displayName,
      reminderEnabled,
      reminderEmail
    });
    res.redirect('/profil');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Interner Fehler' });
  }
});

// Profilbild hochladen
router.post('/profil/bild', ensureAuth, upload.single('profilePicture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Kein Bild hochgeladen' });
    }
    await User.findByIdAndUpdate(req.user._id, {
      profilePicture: `/uploads/${req.file.filename}`
    });
    res.json({ success: true, url: `/uploads/${req.file.filename}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

module.exports = router;
