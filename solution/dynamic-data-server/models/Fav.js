const mongoose = require('mongoose');

const favSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, index: true },
    fav_type: { type: String, required: true, index: true },
    id: { type: Number, required: true, index: true },
  },
  { collection: 'favs' }
);

favSchema.index({ fav_type: 1, id: 1 });

module.exports = mongoose.model('Fav', favSchema);
