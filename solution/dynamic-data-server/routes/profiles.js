const express = require('express');
const Profile = require('../models/Profile');

const router = express.Router();

/**
 * @swagger
 * /api/profiles:
 *   get:
 *     summary: Get a paginated list of all user profiles
 *     tags: [Profiles]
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
 *         description: Paginated list of profiles.
 *       500:
 *         description: Server error.
 */
// fetches a paginated list of all user profiles.
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const skip = (page - 1) * limit;

    const [profiles, total] = await Promise.all([
      Profile.find().skip(skip).limit(limit).lean(),
      Profile.countDocuments(),
    ]);

    return res.json({
      data: profiles,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching profiles', error: err.message });
  }
});

/**
 * @swagger
 * /api/profiles/search:
 *   get:
 *     summary: Search profiles by username substring
 *     tags: [Profiles]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of matching profiles.
 *       400:
 *         description: Missing search query.
 *       500:
 *         description: Server error.
 */
// searches for user profiles by matching part of their username.
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ message: "Query parameter 'q' is required" });
    }
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

    const profiles = await Profile.find({ username: { $regex: q, $options: 'i' } })
      .limit(limit)
      .lean();

    return res.json(profiles);
  } catch (err) {
    return res.status(500).json({ message: 'Error searching profiles', error: err.message });
  }
});

/**
 * @swagger
 * /api/profiles/{username}:
 *   get:
 *     summary: Get a single profile by username
 *     tags: [Profiles]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: The profile.
 *       404:
 *         description: Profile not found.
 *       500:
 *         description: Server error.
 */
// looks up a single user profile by their exact username.
router.get('/:username', async (req, res) => {
  try {
    const profile = await Profile.findOne({ username: req.params.username }).lean();
    if (!profile) {
      return res.status(404).json({ message: `Profile '${req.params.username}' not found` });
    }
    return res.json(profile);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching profile', error: err.message });
  }
});

module.exports = router;
