const express = require('express');
const Fav = require('../models/Fav');

const router = express.Router();

/**
 * @swagger
 * /api/favs/user/{username}:
 *   get:
 *     summary: Get all favorites for a given user
 *     tags: [Favs]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of favorite entries for the user.
 *       404:
 *         description: No favorites found for the user.
 *       500:
 *         description: Server error.
 */
// fetches all favorites tied to a specific username.
router.get('/user/:username', async (req, res) => {
  try {
    const favs = await Fav.find({ username: req.params.username }).lean();
    if (!favs || favs.length === 0) {
      return res.status(404).json({ message: `No favorites found for user '${req.params.username}'` });
    }
    return res.json(favs);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching favorites', error: err.message });
  }
});

/**
 * @swagger
 * /api/favs/top:
 *   get:
 *     summary: Get the most-favorited anime, ranked by favorite count
 *     tags: [Favs]
 *     parameters:
 *       - in: query
 *         name: fav_type
 *         schema:
 *           type: string
 *           default: anime
 *         description: The type of favorite to rank (anime, character, person).
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of { id, count } sorted by count descending.
 *       500:
 *         description: Server error.
 */
// ranks the most favorited items. uses mongodb aggregation to group and sort them by count.
router.get('/top', async (req, res) => {
  try {
    const favType = req.query.fav_type || 'anime';
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);

    const results = await Fav.aggregate([
      { $match: { fav_type: favType } },
      { $group: { _id: '$id', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
      { $project: { _id: 0, id: '$_id', count: 1 } },
    ]);

    return res.json(results);
  } catch (err) {
    return res.status(500).json({ message: 'Error computing top favorites', error: err.message });
  }
});

module.exports = router;
