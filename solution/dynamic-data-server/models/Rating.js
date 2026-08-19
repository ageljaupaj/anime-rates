const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    anime_id: { type: Number, required: true },
    status: { type: Number },
    score: { type: Number, default: 0 },
    is_rewatching: { type: Number, default: 0 },
    num_watched_episodes: { type: Number, default: 0 },
  },
  { collection: 'ratings' }
);

ratingSchema.index({ username: 1 });
ratingSchema.index({ anime_id: 1 });

module.exports = mongoose.model('Rating', ratingSchema);
