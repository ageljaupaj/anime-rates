const express = require('express');
const Rating = require('../models/Rating');

const router = express.Router();

/**
 * @swagger
 * /api/ratings/user/{username}:
 *   get:
 *     summary: Get all list entries/ratings for a given user
 *     tags: [Ratings]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of ratings for the user.
 *       404:
 *         description: No ratings found for the user.
 *       500:
 *         description: Server error.
 */
// fetches all ratings submitted by a specific user.
router.get('/user/:username', async (req, res) => {
  try {
    const ratings = await Rating.find({ username: req.params.username }).lean();
    if (!ratings || ratings.length === 0) {
      return res.status(404).json({ message: `No ratings found for user '${req.params.username}'` });
    }
    return res.json(ratings);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching ratings', error: err.message });
  }
});

/**
 * @swagger
 * /api/ratings/anime/{animeId}:
 *   get:
 *     summary: Get all ratings for a given anime
 *     tags: [Ratings]
 *     parameters:
 *       - in: path
 *         name: animeId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: List of ratings for the anime.
 *       500:
 *         description: Server error.
 */
// gets all user ratings for a specific anime.
router.get('/anime/:animeId', async (req, res) => {
  try {
    const animeId = parseInt(req.params.animeId, 10);
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 500);

    const ratings = await Rating.find({ anime_id: animeId }).limit(limit).lean();
    return res.json(ratings);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching ratings', error: err.message });
  }
});

/**
 * @swagger
 * /api/ratings/anime/{animeId}/average:
 *   get:
 *     summary: Get the average user score for a given anime
 *     tags: [Ratings]
 *     parameters:
 *       - in: path
 *         name: animeId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Average score and number of scored entries.
 *       500:
 *         description: Server error.
 */
// calculates the average score for an anime based on all user ratings.
router.get('/anime/:animeId/average', async (req, res) => {
  try {
    const animeId = parseInt(req.params.animeId, 10);

    const result = await Rating.aggregate([
      { $match: { anime_id: animeId, score: { $gt: 0 } } },
      {
        $group: {
          _id: '$anime_id',
          averageScore: { $avg: '$score' },
          numScored: { $sum: 1 },
        },
      },
    ]);

    if (!result.length) {
      return res.json({ anime_id: animeId, averageScore: null, numScored: 0 });
    }

    const { averageScore, numScored } = result[0];
    return res.json({ anime_id: animeId, averageScore, numScored });
  } catch (err) {
    return res.status(500).json({ message: 'Error computing average score', error: err.message });
  }
});

module.exports = router;
