const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const favsRouter = require('./routes/favs');
const profilesRouter = require('./routes/profiles');
const ratingsRouter = require('./routes/ratings');
const recommendationsRouter = require('./routes/recommendations');
const statsRouter = require('./routes/stats');

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/anime_dynamic';

const app = express();

app.use(cors());
app.use(express.json());

// connects to the mongodb database that stores user profiles and ratings.
// tries to connect using the uri and logs an error if the connection fails.
async function connectToDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`Connected to MongoDB at ${MONGO_URI}`);
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
  }
}

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/favs', favsRouter);
app.use('/api/profiles', profilesRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api/stats', statsRouter);

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     responses:
 *       200:
 *         description: Server and database status.
 */
// simple route to check if the server is running.
// returns whether the database is currently connected by checking the mongoose connection state.
app.get('/health', (req, res) => {
  const dbStateNames = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    database: dbStateNames[mongoose.connection.readyState] || 'unknown',
  });
});

// catches requests to routes that don't exist.
// returns a standard 404 not found message.
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// eslint disable next line no unused vars
// global error handler to catch issues before they crash the server.
// intercepts thrown errors from routes and sends back a 500 status code.
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

// starts the application. waits for the database connection to finish
// before opening the port to listen for incoming api requests.
async function startServer() {
  await connectToDatabase();
  app.listen(PORT, () => {
    console.log(`Dynamic data server listening on port ${PORT}`);
    console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
  });
}

startServer();

module.exports = app;
