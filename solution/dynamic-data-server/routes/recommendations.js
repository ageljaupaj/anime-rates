const express = require('express');
const Recommendation = require('../models/Recommendation');

const router = express.Router();

/**
 * @swagger
 * /api/recommendations/{malId}:
 *   get:
 *     summary: Get recommended anime for a given anime
 *     tags: [Recommendations]
 *     parameters:
 *       - in: path
 *         name: malId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of recommendation entries.
 *       500:
 *         description: Server error.
 */
// gets all recommendations linked to a specific anime.
router.get('/:malId', async (req, res) => {
  try {
    const malId = parseInt(req.params.malId, 10);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

    const recommendations = await Recommendation.find({ mal_id: malId }).limit(limit).lean();
    return res.json(recommendations);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching recommendations', error: err.message });
  }
});

module.exports = router;
