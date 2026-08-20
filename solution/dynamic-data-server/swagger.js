const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Anime Dynamic Data Server',
      version: '1.0.0',
      description:
        'Express + MongoDB API serving user-generated / dynamic anime data: ' +
        'favorites, profiles, ratings, recommendations, and community statistics.',
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Favs', description: 'User favorite anime/characters/people' },
      { name: 'Profiles', description: 'User profile information' },
      { name: 'Ratings', description: 'User anime list entries and scores' },
      { name: 'Recommendations', description: 'Anime-to-anime recommendations' },
      { name: 'Stats', description: 'Aggregate community statistics per anime' },
    ],
  },
  apis: ['./routes/*.js'],
};

module.exports = swaggerJsdoc(options);
