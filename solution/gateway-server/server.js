const express = require('express');
const cors = require('cors');
const axios = require('axios');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const PORT = process.env.PORT || 3000;
const STATIC_SERVER_URL = process.env.STATIC_SERVER_URL || 'http://localhost:3002';
const DYNAMIC_SERVER_URL = process.env.DYNAMIC_SERVER_URL || 'http://localhost:3001';

const app = express();

app.use(cors());
app.use(express.json());

// creates a middleware function that forwards incoming requests to another server.
// maps the exact url and method, fires the request using axios, and pipes the response back.
function createProxy(targetBaseUrl) {
  return async (req, res) => {
    const targetUrl = `${targetBaseUrl}${req.baseUrl}${req.url}`;
    try {
      const response = await axios({
        method: req.method,
        url: targetUrl,
        data: req.body,
        params: undefined,
        headers: { 'Content-Type': 'application/json' },
        validateStatus: () => true,
        timeout: 10000,
      });
      res.status(response.status).json(response.data);
    } catch (err) {
      forwardError(err, res, targetBaseUrl);
    }
  };
}

// handles network errors when the target server is down or times out.
// returns a 502 bad gateway status instead of crashing the proxy.
function forwardError(err, res, targetBaseUrl) {
  console.error(`Error proxying to ${targetBaseUrl}:`, err.message);
  
  const upstreamErrors = ['ECONNREFUSED', 'ENOTFOUND', 'ECONNABORTED'];
  if (upstreamErrors.includes(err.code)) {
    return res.status(502).json({ message: `Upstream server unavailable: ${targetBaseUrl}`, error: err.message });
  }
  
  res.status(500).json({ message: 'Gateway error', error: err.message });
}

const staticProxy = createProxy(STATIC_SERVER_URL);
const dynamicProxy = createProxy(DYNAMIC_SERVER_URL);

/**
 * @swagger
 * /api/characters/{path}:
 *   get:
 *     summary: Proxy any /api/characters/* request to the static data server
 *     tags: [Characters]
 *     responses:
 *       200:
 *         description: Response forwarded from the static data server.
 *       502:
 *         description: Static data server unavailable.
 */
app.use('/api/characters', staticProxy);

/**
 * @swagger
 * /api/details/{path}:
 *   get:
 *     summary: Proxy any /api/details/* request to the static data server
 *     tags: [Details]
 *     responses:
 *       200:
 *         description: Response forwarded from the static data server.
 *       502:
 *         description: Static data server unavailable.
 */
app.use('/api/details', staticProxy);

/**
 * @swagger
 * /api/persons/{path}:
 *   get:
 *     summary: Proxy any /api/persons/* request to the static data server
 *     tags: [Persons]
 *     responses:
 *       200:
 *         description: Response forwarded from the static data server.
 *       502:
 *         description: Static data server unavailable.
 */
app.use('/api/persons', staticProxy);

/**
 * @swagger
 * /api/favs/{path}:
 *   get:
 *     summary: Proxy any /api/favs/* request to the dynamic data server
 *     tags: [Favs]
 *     responses:
 *       200:
 *         description: Response forwarded from the dynamic data server.
 *       502:
 *         description: Dynamic data server unavailable.
 */
app.use('/api/favs', dynamicProxy);

/**
 * @swagger
 * /api/profiles/{path}:
 *   get:
 *     summary: Proxy any /api/profiles/* request to the dynamic data server
 *     tags: [Profiles]
 *     responses:
 *       200:
 *         description: Response forwarded from the dynamic data server.
 *       502:
 *         description: Dynamic data server unavailable.
 */
app.use('/api/profiles', dynamicProxy);

/**
 * @swagger
 * /api/ratings/{path}:
 *   get:
 *     summary: Proxy any /api/ratings/* request to the dynamic data server
 *     tags: [Ratings]
 *     responses:
 *       200:
 *         description: Response forwarded from the dynamic data server.
 *       502:
 *         description: Dynamic data server unavailable.
 */
app.use('/api/ratings', dynamicProxy);

/**
 * @swagger
 * /api/recommendations/{path}:
 *   get:
 *     summary: Proxy any /api/recommendations/* request to the dynamic data server
 *     tags: [Recommendations]
 *     responses:
 *       200:
 *         description: Response forwarded from the dynamic data server.
 *       502:
 *         description: Dynamic data server unavailable.
 */
app.use('/api/recommendations', dynamicProxy);

/**
 * @swagger
 * /api/stats/{path}:
 *   get:
 *     summary: Proxy any /api/stats/* request to the dynamic data server
 *     tags: [Stats]
 *     responses:
 *       200:
 *         description: Response forwarded from the dynamic data server.
 *       502:
 *         description: Dynamic data server unavailable.
 */
app.use('/api/stats', dynamicProxy);

// fetches data from an endpoint and normalizes the output into a flat array.
// fails gracefully by returning an empty array if the request times out or breaks.
async function fetchSafely(url) {
  try {
    const response = await axios.get(url, { timeout: 8000 });
    const { data } = response;
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.content)) return data.content;
    if (data && Array.isArray(data.data)) return data.data;
    return data ? [data] : [];
  } catch (err) {
    console.error(`Search sub-request to ${url} failed:`, err.message);
    return [];
  }
}

/**
 * @swagger
 * /api/search:
 *   get:
 *     summary: Aggregated search across the static (anime) and dynamic (profiles) servers
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Combined search results grouped by source.
 *       400:
 *         description: Missing search query.
 */
// global search route. executes four concurrent requests across both backend servers.
// aggregates the results from the static database and dynamic profiles into one giant json object.
app.get('/api/search', async (req, res) => {
  const { q } = req.query;
  if (!q) {
    return res.status(400).json({ message: "Query parameter 'q' is required" });
  }

  const encodedQuery = encodeURIComponent(q);
  const [anime, characters, persons, profiles] = await Promise.all([
    fetchSafely(`${STATIC_SERVER_URL}/api/details/search?title=${encodedQuery}`),
    fetchSafely(`${STATIC_SERVER_URL}/api/characters/search?name=${encodedQuery}`),
    fetchSafely(`${STATIC_SERVER_URL}/api/persons/search?name=${encodedQuery}`),
    fetchSafely(`${DYNAMIC_SERVER_URL}/api/profiles/search?q=${encodedQuery}`),
  ]);

  return res.json({
    query: q,
    results: { anime, characters, persons, profiles },
    counts: {
      anime: anime.length,
      characters: characters.length,
      persons: persons.length,
      profiles: profiles.length,
    },
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     responses:
 *       200:
 *         description: Gateway status.
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', staticServer: STATIC_SERVER_URL, dynamicServer: DYNAMIC_SERVER_URL });
});

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal gateway error' });
});

app.listen(PORT, () => {
  console.log(`Gateway server listening on port ${PORT}`);
  console.log(`Proxying static requests to ${STATIC_SERVER_URL}`);
  console.log(`Proxying dynamic requests to ${DYNAMIC_SERVER_URL}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});

module.exports = app;
