const cron = require('node-cron');
const Match = require('../models/Match');
const User = require('../models/User');
const { sendReminderEmail } = require('../services/emailService');

// Jeden Tag um 10 Uhr prüfen, ob Spiele in den nächsten 24h stattfinden
const startReminderScheduler = () => {
  cron.schedule('0 10 * * *', async () => {
    console.log('🔔 Prüfe auf anstehende Spiele für Erinnerungen...');

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const upcomingMatches = await Match.find({
      status: 'upcoming',
      predictionDeadline: { $gte: now, $lte: tomorrow }
    });

    if (upcomingMatches.length === 0) return;

    for (const match of upcomingMatches) {
      // Finde User mit aktivierten Erinnerungen
      const usersWithReminders = await User.find({
        reminderEnabled: true,
        reminderEmail: { $ne: '', $not: { $regex: /^$/ } }
      });

      for (const user of usersWithReminders) {
        // Prüfe ob User noch keinen Tipp abgegeben hat
        const hasPrediction = await require('../models/Prediction').findOne({
          user: user._id,
          match: match._id
        });

        if (!hasPrediction) {
          await sendReminderEmail(user.reminderEmail, user.displayName || user.username, match);
        }
      }
    }
  });

  console.log('✅ Erinnerungsscheduler gestartet');
};

module.exports = { startReminderScheduler };
