require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const postRoutes = require('./router/PostRouter.js');
const authRoutes = require('./router/authRouter.js');

const app = express();
const port = Number(process.env.PORT) || 3001;
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const error = new Error('Origin is not allowed by CORS');
    error.status = 403;
    return callback(error);
  },
}));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  res.status(databaseReady ? 200 : 503).json({
    status: databaseReady ? 'ok' : 'starting',
    database: databaseReady ? 'connected' : 'disconnected',
  });
});

app.use('/api/posts', postRoutes);
app.use('/api/auth', authRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status
    || (err.code === 'LIMIT_FILE_SIZE' ? 413 : null)
    || (err.name === 'ValidationError' ? 400 : null)
    || (err.code === 11000 ? 409 : null)
    || 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({ message: status >= 500 ? 'Something went wrong' : err.message });
});

async function start() {
  if (!process.env.DATABASE_URI) throw new Error('DATABASE_URI is required');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');

  await mongoose.connect(process.env.DATABASE_URI);
  app.listen(port, '0.0.0.0', () => {
    console.log(`PostBloging API listening on port ${port}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start PostBloging API:', error.message);
    process.exit(1);
  });
}

module.exports = { app, start };
