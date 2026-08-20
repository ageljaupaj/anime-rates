const express = require('express');
const Stat = require('../models/Stat');

const router = express.Router();

/**
 * @swagger
 * /api/stats:
 *   get:
 *     summary: Get a paginated list of all anime statistics
 *     tags: [Stats]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Paginated list of stats.
 *       500:
 *         description: Server error.
 */
// fetches a paginated list of all anime statistics.
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const skip = (page - 1) * limit;

    const [stats, total] = await Promise.all([
      Stat.find().skip(skip).limit(limit).lean(),
      Stat.countDocuments(),
    ]);

    return res.json({
      data: stats,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching stats', error: err.message });
  }
});

/**
 * @swagger
 * /api/stats/{malId}:
 *   get:
 *     summary: Get statistics for a single anime by MAL id
 *     tags: [Stats]
 *     parameters:
 *       - in: path
 *         name: malId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: The stats document.
 *       404:
 *         description: Stats not found for this anime.
 *       500:
 *         description: Server error.
 */
// looks up the statistics for a single anime by its id.
router.get('/:malId', async (req, res) => {
  try {
    const malId = parseInt(req.params.malId, 10);
    const stat = await Stat.findOne({ mal_id: malId }).lean();
    if (!stat) {
      return res.status(404).json({ message: `Stats for anime '${malId}' not found` });
    }
    return res.json(stat);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching stats', error: err.message });
  }
});

module.exports = router;
