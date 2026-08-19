const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    gender: { type: String },
    birthday: { type: String },
    location: { type: String },
    joined: { type: String },
    watching: { type: Number, default: 0 },
    completed: { type: Number, default: 0 },
    on_hold: { type: Number, default: 0 },
    dropped: { type: Number, default: 0 },
    plan_to_watch: { type: Number, default: 0 },
  },
  { collection: 'profiles' }
);

module.exports = mongoose.model('Profile', profileSchema);
