const nodemailer = require('nodemailer');

// Email Transporter erstellen
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || ''
  }
});

// Test ob Email konfiguriert ist
const isEmailConfigured = () => {
  return !!(process.env.EMAIL_USER && process.env.EMAIL_PASS);
};

// Email zum Aktivieren von Erinnerungen senden
const sendWelcomeEmail = async (email, username) => {
  if (!isEmailConfigured()) return;

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'WM Tipp <noreply@wm-tippen.de>',
    to: email,
    subject: 'Willkommen bei WM Tipp 2026! ⚽',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #00BFA5, #7B1FA2); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">⚽ WM Tipp 2026</h1>
          <p style="color: white; opacity: 0.9;">Willkommen!</p>
        </div>
        <div style="background: #f9f9f9; padding: 30px;">
          <h2 style="color: #333;">Hallo ${username},</h2>
          <p style="color: #666; line-height: 1.6;">
            Willkommen bei der WM Tipp 2026 App! Du kannst jetzt deine Tipps für die Weltmeisterschaft abgeben,
            Punkte sammeln und mit anderen um die Führung in der Tabelle konkurrieren.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.BASE_URL || 'http://localhost:3000'}/dashboard" 
               style="background: #00BFA5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Zum Dashboard
            </a>
          </div>
          <p style="color: #999; font-size: 12px; text-align: center;">
            Du erhältst diese E-Mail, weil du Erinnerungen für die WM Tipp App aktiviert hast.
          </p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Willkommen-Email gesendet an ${email}`);
  } catch (error) {
    console.error(`❌ Fehler beim Senden der Email an ${email}:`, error.message);
  }
};

// Erinnerung Email vor einem Spiel senden
const sendReminderEmail = async (email, username, match) => {
  if (!isEmailConfigured()) return;

  const matchDate = new Date(match.date);
  const deadlineDate = new Date(match.predictionDeadline);

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'WM Tipp <noreply@wm-tippen.de>',
    to: email,
    subject: `⏰ Erinnerung: Tipp abgeben für ${match.teamA.name} vs ${match.teamB.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #7B1FA2, #4A0072); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">⏰ Tipp-Erinnerung</h1>
          <p style="color: white; opacity: 0.9;">WM Tipp 2026</p>
        </div>
        <div style="background: #f9f9f9; padding: 30px;">
          <h2 style="color: #333;">Hallo ${username},</h2>
          <p style="color: #666; line-height: 1.6;">
            Dein nächstes Spiel steht bevor! Vergiss nicht, deinen Tipp abzugeben:
          </p>
          <div style="background: white; border: 2px solid #00BFA5; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: center;">
            <div style="display: flex; justify-content: space-around; align-items: center; margin: 15px 0;">
              <div>
                <div style="font-size: 40px;">${match.teamA.flag || '🏳️'}</div>
                <p style="font-weight: bold; color: #333;">${match.teamA.name}</p>
              </div>
              <div style="font-size: 24px; color: #00BFA5; font-weight: bold;">VS</div>
              <div>
                <div style="font-size: 40px;">${match.teamB.flag || '🏳️'}</div>
                <p style="font-weight: bold; color: #333;">${match.teamB.name}</p>
              </div>
            </div>
            <p style="color: #666; margin: 10px 0;">
              📅 ${matchDate.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p style="color: #F44336; font-weight: bold;">
              ⏰ Tipp-Deadline: ${deadlineDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.BASE_URL || 'http://localhost:3000'}/tipps" 
               style="background: #00BFA5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Jetzt Tipp abgeben!
            </a>
          </div>
          <p style="color: #999; font-size: 12px; text-align: center;">
            Du erhältst diese E-Mail, weil du Erinnerungen für die WM Tipp App aktiviert hast.
          </p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Erinnerung-Email gesendet an ${email} für ${match.teamA.name} vs ${match.teamB.name}`);
  } catch (error) {
    console.error(`❌ Fehler beim Senden der Erinnerung an ${email}:`, error.message);
  }
};

module.exports = {
  sendWelcomeEmail,
  sendReminderEmail,
  isEmailConfigured
};
