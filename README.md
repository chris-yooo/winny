# Weltmeisterschaft Tipp-App ⚽

Eine vollständige Webapp für die Weltmeisterschaft, mit der du Tipps abgeben kannst, Punkte sammelst und mit anderen um die Führung in der Tabelle konkurrierst.

## Features

- 🔐 **Benutzerkonto**: Registrierung, Login und Profilverwaltung (Profilname & Profilbild)
- ⚽ **Tipps abgeben**: Ergebnisse für jedes Spiel vorhersagen
- 🏆 **Live-Tabelle**: Echtzeit-Übersicht aller Spieler und ihrer Punkte
- 📧 **Erinnerungen**: Automatische Benachrichtigungen vor Spielen
- 🎨 **Modernes Design**: Fußball-thematisches UI in Türkis, Lila und Weiß

## Tech Stack

- **Backend**: Node.js, Express.js
- **Datenbank**: MongoDB (Mongoose)
- **Authentifizierung**: Passport.js mit lokaler Strategie
- **Datei-Upload**: Multer
- **E-Mail**: Nodemailer

## Installation

1. **Abhängigkeiten installieren**:
```bash
npm install
```

2. **Umgebungsvariablen konfigurieren**:
```bash
cp .env.example .env
```
Dann die `.env` Datei mit deinen Werten bearbeiten (insbesondere MongoDB URI, Session Secret, E-Mail Daten).

3. **MongoDB starten**:
Stelle sicher, dass MongoDB lokal läuft oder passe die `MONGODB_URI` in der `.env` an.

4. **Spiel-Daten einspielen** (optional):
```bash
npm run seed
```

5. **Server starten**:
```bash
npm run dev
```

Die App ist unter `http://localhost:3000` erreichbar.

## Nutzung

1. **Registrieren**: Erstelle ein neues Benutzerkonto
2. **Profil einrichten**: Lade ein Profilbild hoch und wähle einen Profilnamen
3. **Tipps abgeben**: Gehe zu "Tipps abgeben" und wähle die Ergebnisse für die Spiele
4. **Tabelle ansehen**: Überprüfe die Live-Tabelle und vergleiche dich mit anderen Spielern
5. **Erinnerungen**: Aktiviere E-Mail-Erinnerungen in deinen Einstellungen

## Lizenz

MIT
