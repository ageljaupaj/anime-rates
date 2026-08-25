const express = require('express');
const path = require('path');
const { engine } = require('express-handlebars');
const axios = require('axios');

const PORT = process.env.PORT || 8080;

// converts strings from camelcase to snake_case format.
function toSnakeCase(str) {
  return str.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
}

// recursively goes through an object and converts all its keys to snake_case.
// useful for standardizing data coming from different apis.
function snakeKeys(obj) {
  if (Array.isArray(obj)) return obj.map(snakeKeys);
  if (obj && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [toSnakeCase(k), snakeKeys(v)])
    );
  }
  return obj;
}

const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:3000';

const app = express();

app.engine(
  'handlebars',
  engine({
    helpers: {
      eq: (a, b) => a === b,
      formatScore: (score) => {
        if (!score || Number.isNaN(Number(score))) return 'N/A';
        return Number(score).toFixed(2);
      },
      joinNames: (arr) => {
        if (!Array.isArray(arr)) return '';
        return arr.map((item) => (typeof item === 'string' ? item : item.name)).join(', ');
      },
      // generates an array of numbers from start to end, used for pagination links
      range: (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i),
      add: (a, b) => Number(a) + Number(b),
      subtract: (a, b) => Number(a) - Number(b),
      json: (value) => JSON.stringify(value),
      proxyImg: (url) => {
        if (!url || typeof url !== 'string') return '/img/placeholder.svg';
        return `/img-proxy?url=${encodeURIComponent(url)}`;
      },
    },
  })
);
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

const gateway = axios.create({ baseURL: GATEWAY_URL, timeout: 10000 });

// wrapper to handle errors in async routes so the server doesn't crash if a promise rejects.
function asyncRoute(handler) {
  return (req, res, next) => handler(req, res, next).catch(next);
}

// renders the homepage. fetches the top 12 anime from the gateway and converts keys to snake_case.
app.get(
  '/',
  asyncRoute(async (req, res) => {
    let topAnime = [];
    try {
      const { data } = await gateway.get('/api/details/top-rated', { params: { size: 12 } });
      topAnime = snakeKeys(data.content || data.data || []);
    } catch (err) {
      console.error('Failed to load top anime:', err.message);
    }
    res.render('home', { title: 'Home', topAnime });
  })
);

// anime detail page. fires off three requests at once to get details, stats, and recommendations.
// waits for all to finish, then renders the page. if the details request fails, returns a 404.
app.get(
  '/anime/:id',
  asyncRoute(async (req, res) => {
    const { id } = req.params;
    const [detailsResult, statsResult, recommendationsResult] = await Promise.allSettled([
      gateway.get(`/api/details/${id}`),
      gateway.get(`/api/stats/${id}`),
      gateway.get(`/api/recommendations/${id}`),
    ]);

    if (detailsResult.status !== 'fulfilled') {
      return res.status(404).render('anime', { title: 'Anime not found', notFound: true });
    }

    const anime = snakeKeys(detailsResult.value.data);
    const stats = statsResult.status === 'fulfilled' ? statsResult.value.data : null;
    const recommendations =
      recommendationsResult.status === 'fulfilled' ? recommendationsResult.value.data : [];

    return res.render('anime', { title: anime.title || 'Anime Details', anime, stats, recommendations });
  })
);

app.get(
  '/character/:id',
  asyncRoute(async (req, res) => {
    const { id } = req.params;
    try {
      const { data } = await gateway.get(`/api/characters/${id}`);
      const character = snakeKeys(data);
      res.render('character', { title: character.name || 'Character Details', character });
    } catch (err) {
      res.status(404).render('character', { title: 'Character not found', notFound: true });
    }
  })
);

app.get(
  '/person/:id',
  asyncRoute(async (req, res) => {
    const { id } = req.params;
    try {
      const { data } = await gateway.get(`/api/persons/${id}`);
      const person = snakeKeys(data);
      res.render('person', { title: person.name || 'Person Details', person });
    } catch (err) {
      res.status(404).render('person', { title: 'Person not found', notFound: true });
    }
  })
);

app.get(
  '/profiles/:username',
  asyncRoute(async (req, res) => {
    const { username } = req.params;
    const [profileResult, favsResult] = await Promise.allSettled([
      gateway.get(`/api/profiles/${username}`),
      gateway.get(`/api/favs/user/${username}`),
    ]);

    if (profileResult.status !== 'fulfilled') {
      return res.status(404).render('profiles', { title: 'Profile not found', notFound: true });
    }

    const profile = profileResult.value.data;
    const favorites = favsResult.status === 'fulfilled' ? favsResult.value.data : [];

    return res.render('profiles', { title: `${username}'s Profile`, profile, favorites });
  })
);

// handles the unified search route. grabs results from the gateway for anime, characters, and people.
app.get(
  '/search',
  asyncRoute(async (req, res) => {
    const { q } = req.query;
    if (!q) {
      return res.render('search', { title: 'Search', query: '', results: null });
    }
    try {
      const { data } = await gateway.get('/api/search', { params: { q } });
      const results = {
        anime: snakeKeys(data.results.anime || []),
        characters: snakeKeys(data.results.characters || []),
        persons: snakeKeys(data.results.persons || []),
        profiles: data.results.profiles || [],
      };
      return res.render('search', { title: `Search: ${q}`, query: q, results, counts: data.counts });
    } catch (err) {
      return res.render('search', { title: `Search: ${q}`, query: q, results: null, error: err.message });
    }
  })
);

// server-side image proxy to bypass external cdn hotlink restrictions.
// fetches the image with a fake referer header and sends it back to the client.
app.get(
  '/img-proxy',
  asyncRoute(async (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send('Missing url parameter');
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 8000,
        headers: { Referer: 'https://myanimelist.net/' },
      });
      const contentType = response.headers['content-type'] || 'image/jpeg';
      res.set('Content-Type', contentType);
      res.set('Cache-Control', 'public, max-age=86400');
      res.send(Buffer.from(response.data));
    } catch (err) {
      res.status(502).send('Image fetch failed');
    }
  })
);

app.use((req, res) => {
  res.status(404).render('home', { title: 'Not Found', topAnime: [], notFound: true });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something went wrong rendering this page.');
});

app.listen(PORT, () => {
  console.log(`Frontend server listening on port ${PORT}`);
  console.log(`Talking to gateway at ${GATEWAY_URL}`);
});

module.exports = app;
