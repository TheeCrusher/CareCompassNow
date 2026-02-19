require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const listingsRoutes = require('./routes/listings');
const messagesRoutes = require('./routes/messages');
const reviewsRoutes = require('./routes/reviews');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Adds security-related HTTP headers automatically (e.g. prevents clickjacking)
app.use(helmet());

// Allows the React dev server (port 5173) to call this API (port 3001)
// without the browser blocking it as a cross-origin request
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Parses incoming JSON request bodies so we can read req.body
app.use(express.json());

// Health check — hit this with: curl http://localhost:3001/api/health
// Useful for confirming the server is alive
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Feature routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/reviews', reviewsRoutes);

// Global error handler — must come LAST.
// Any route that calls next(err) ends up here.
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
