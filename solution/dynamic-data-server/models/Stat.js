const mongoose = require('mongoose');

const scoreFields = {};
for (let i = 1; i <= 10; i += 1) {
  scoreFields[`score_${i}_votes`] = { type: Number, default: 0 };
  scoreFields[`score_${i}_percentage`] = { type: Number, default: 0 };
}

const statSchema = new mongoose.Schema(
  {
    mal_id: { type: Number, required: true, unique: true },
    watching: { type: Number, default: 0 },
    completed: { type: Number, default: 0 },
    on_hold: { type: Number, default: 0 },
    dropped: { type: Number, default: 0 },
    plan_to_watch: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    ...scoreFields,
  },
  { collection: 'stats' }
);

module.exports = mongoose.model('Stat', statSchema);
