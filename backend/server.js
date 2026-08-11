const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./src/config');
const routes = require('./src/routes');
const { errorHandler, AppError } = require('./src/middleware/error.middleware');
const { HTTP_STATUS } = require('./src/constants');

const app = express();

// 1. GLOBAL MIDDLEWARES

// Security headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: config.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Parse JSON request bodies
app.use(express.json());

// Rate Limiter
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// 2. MOUNT ROUTES
app.use('/api', routes);

// Simple Health Check
app.get('/health', (req, res) => {
  res.status(HTTP_STATUS.OK).json({ status: 'OK', timestamp: new Date() });
});

// 3. 404 HANDLER
app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, HTTP_STATUS.NOT_FOUND));
});

// 4. GLOBAL ERROR HANDLER
app.use(errorHandler);

// START SERVER
const PORT = config.PORT;
const server = app.listen(PORT, () => {
  console.log(`Server running in ${config.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
