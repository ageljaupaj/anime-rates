const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Anime Gateway Server',
      version: '1.0.0',
      description:
        'Thin routing/aggregation layer that forwards requests to the static ' +
        '(Java/Spring) and dynamic (Express/Mongo) anime data servers.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Characters', description: 'Proxied to the static data server' },
      { name: 'Details', description: 'Proxied to the static data server' },
      { name: 'Persons', description: 'Proxied to the static data server' },
      { name: 'Favs', description: 'Proxied to the dynamic data server' },
      { name: 'Profiles', description: 'Proxied to the dynamic data server' },
      { name: 'Ratings', description: 'Proxied to the dynamic data server' },
      { name: 'Recommendations', description: 'Proxied to the dynamic data server' },
      { name: 'Stats', description: 'Proxied to the dynamic data server' },
      { name: 'Search', description: 'Aggregated search across both backend servers' },
    ],
  },
  apis: ['./server.js'],
};

module.exports = swaggerJsdoc(options);
