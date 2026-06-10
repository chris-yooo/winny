const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  matchday: {
    type: Number,
    required: true
  },
  round: {
    type: String,
    enum: ['Gruppenphase', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'],
    default: 'Gruppenphase'
  },
  teamA: {
    name: { type: String, required: true },
    flag: { type: String, default: '' }
  },
  teamB: {
    name: { type: String, required: true },
    flag: { type: String, default: '' }
  },
  date: {
    type: Date,
    required: true
  },
  venue: {
    type: String,
    default: ''
  },
  scoreA: {
    type: Number,
    default: null
  },
  scoreB: {
    type: Number,
    default: null
  },
  status: {
    type: String,
    enum: ['upcoming', 'live', 'finished'],
    default: 'upcoming'
  },
  predictionDeadline: {
    type: Date,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);
