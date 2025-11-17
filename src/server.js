const express = require('express');
const helmet = require('helmet');
const config = require('./config');
const corsMiddleware = require('./middleware/cors');
const rateLimiter = require('./middleware/rateLimiter');
const { logger, trackStartTime } = require('./middleware/logger');
const { checkAllServices } = require('./utils/healthCheck');

// Import route handlers
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet());

// CORS middleware
app.use(corsMiddleware);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use(trackStartTime);
app.use(logger);

// Rate limiting middleware
app.use(rateLimiter);

// Health check endpoint
app.get('/health', async (req, res) => {
  const healthStatus = await checkAllServices();
  const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(healthStatus);
});

// API Routes
app.use('/api', userRoutes);
app.use('/api', productRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'API Gateway is running',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      users: '/api/users',
      auth: '/api/auth',
      products: '/api/products',
      cart: '/api/cart',
      orders: '/api/orders'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.url} not found`,
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: config.nodeEnv === 'development' ? err.message : 'An unexpected error occurred',
    timestamp: new Date().toISOString()
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║           API Gateway Server Started                   ║
╠════════════════════════════════════════════════════════╣
║  Port:        ${PORT}                                    ║
║  Environment: ${config.nodeEnv}                        ║
║  CORS Origin: ${config.frontendUrl}  ║
╠════════════════════════════════════════════════════════╣
║  Microservices:                                        ║
║  - User:      ${config.services.user}     ║
║  - Product:   ${config.services.product}     ║
║  - Cart:      ${config.services.cart}     ║
║  - Order:     ${config.services.order}     ║
╚════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

module.exports = app;
