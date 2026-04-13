const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const AppError = require('./src/utils/appError');

dotenv.config();
connectDB();

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 1000,
  message: { status: 'error', message: 'Too many requests, try again later' }
});
app.use('/api', limiter);

// Body Parser
app.use(express.json({ limit: '10kb' }));

// Logging (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Routes
app.use('/api/v1/auth',    require('./src/routes/authRoutes'));
app.use('/api/v1/users',   require('./src/routes/userRoutes'));
app.use('/api/v1/chefs',   require('./src/routes/chefRoutes'));
app.use('/api/v1/recipes', require('./src/routes/recipeRoutes'));
app.use('/api/v1/reviews', require('./src/routes/reviewRoutes'));
app.use('/api/v1/admin',   require('./src/routes/adminRoutes'));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'RecipeNest API is running',
    timestamp: new Date().toISOString()
  });
});

// Handle undefined routes
app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found on this server`, 404));
});

// Global Error Handler
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status     = err.status     || 'error';

  console.error(`💥 [${err.statusCode}] ${err.message}`);

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    err.message = `${field} already exists. Please use another value.`;
    err.statusCode = 400;
  }

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    err.message = Object.values(err.errors).map(e => e.message).join('. ');
    err.statusCode = 400;
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    err.message = 'Invalid token. Please log in again.';
    err.statusCode = 401;
  }
  if (err.name === 'TokenExpiredError') {
    err.message = 'Your token has expired. Please log in again.';
    err.statusCode = 401;
  }

  res.status(err.statusCode).json({
    status:  err.status,
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle Unhandled Rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down...', err);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...', err);
  process.exit(1);
});
