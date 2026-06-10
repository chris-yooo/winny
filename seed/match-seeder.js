const mongoose = require('mongoose');
require('dotenv').config();

const Match = require('../models/Match');

const matches = [
  // Spieltag 1
  {
    matchday: 1,
    round: 'Gruppenphase',
    teamA: { name: 'Deutschland', flag: '🇩🇪' },
    teamB: { name: 'Japan', flag: '🇯🇵' },
    date: new Date('2026-06-12T15:00:00Z'),
    venue: 'MetLife Stadium, New Jersey',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-12T14:00:00Z')
  },
  {
    matchday: 1,
    round: 'Gruppenphase',
    teamA: { name: 'USA', flag: '🇺🇸' },
    teamB: { name: 'Irland', flag: '🇮🇪' },
    date: new Date('2026-06-12T20:00:00Z'),
    venue: 'MetLife Stadium, New Jersey',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-12T19:00:00Z')
  },
  {
    matchday: 1,
    round: 'Gruppenphase',
    teamA: { name: 'Brasilien', flag: '🇧🇷' },
    teamB: { name: 'Kroatien', flag: '🇭🇷' },
    date: new Date('2026-06-13T15:00:00Z'),
    venue: 'AT&T Stadium, Dallas',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-13T14:00:00Z')
  },
  {
    matchday: 1,
    round: 'Gruppenphase',
    teamA: { name: 'Frankreich', flag: '🇫🇷' },
    teamB: { name: 'Australien', flag: '🇦🇺' },
    date: new Date('2026-06-13T20:00:00Z'),
    venue: 'Hard Rock Stadium, Miami',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-13T19:00:00Z')
  },
  {
    matchday: 1,
    round: 'Gruppenphase',
    teamA: { name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    teamB: { name: 'Spanien', flag: '🇪🇸' },
    date: new Date('2026-06-14T15:00:00Z'),
    venue: 'SoFi Stadium, Los Angeles',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-14T14:00:00Z')
  },
  {
    matchday: 1,
    round: 'Gruppenphase',
    teamA: { name: 'Argentinien', flag: '🇦🇷' },
    teamB: { name: 'Mexiko', flag: '🇲🇽' },
    date: new Date('2026-06-14T20:00:00Z'),
    venue: 'Levi\'s Stadium, San Francisco',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-14T19:00:00Z')
  },
  // Spieltag 2
  {
    matchday: 2,
    round: 'Gruppenphase',
    teamA: { name: 'Portugal', flag: '🇵🇹' },
    teamB: { name: 'Schweiz', flag: '🇨🇭' },
    date: new Date('2026-06-19T15:00:00Z'),
    venue: 'Lincoln Financial Field, Philadelphia',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-19T14:00:00Z')
  },
  {
    matchday: 2,
    round: 'Gruppenphase',
    teamA: { name: 'Italien', flag: '🇮🇹' },
    teamB: { name: 'Ukraine', flag: '🇺🇦' },
    date: new Date('2026-06-19T20:00:00Z'),
    venue: 'NRG Stadium, Houston',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-19T19:00:00Z')
  },
  {
    matchday: 2,
    round: 'Gruppenphase',
    teamA: { name: 'Niederlande', flag: '🇳🇱' },
    teamB: { name: 'Dänemark', flag: '🇩🇰' },
    date: new Date('2026-06-20T15:00:00Z'),
    venue: 'Mercedes-Benz Stadium, Atlanta',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-20T14:00:00Z')
  },
  {
    matchday: 2,
    round: 'Gruppenphase',
    teamA: { name: 'Belgien', flag: '🇧🇪' },
    teamB: { name: 'Tschechien', flag: '🇨🇿' },
    date: new Date('2026-06-20T20:00:00Z'),
    venue: 'Soldier Field, Chicago',
    status: 'upcoming',
    predictionDeadline: new Date('2026-06-20T19:00:00Z')
  }
];

async function seedMatches() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/wm-tippen');
    console.log('✅ MongoDB verbunden');

    // Alte Spiele löschen
    await Match.deleteMany({});
    console.log('🗑️  Alte Spiele gelöscht');

    // Neue Spiele einfügen
    const insertedMatches = await Match.insertMany(matches);
    console.log(`✅ ${insertedMatches.length} Spiele erfolgreich eingefügt!`);

    console.log('\n📅 Eingefügte Spiele:');
    insertedMatches.forEach(match => {
      console.log(`  ${match.teamA.flag} ${match.teamA.name} vs ${match.teamB.name} ${match.teamB.flag} - ${new Date(match.date).toLocaleDateString('de-DE')}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Fehler beim Einfügen der Spiele:', error);
    process.exit(1);
  }
}

seedMatches();