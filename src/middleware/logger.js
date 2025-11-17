const morgan = require('morgan');

// Custom token for response time in milliseconds
morgan.token('response-time-ms', (req, res) => {
  if (!req._startTime) return '-';
  const ms = Date.now() - req._startTime;
  return `${ms}ms`;
});

// Custom format: method path status response-time
const customFormat = ':method :url :status :response-time-ms';

// Middleware to track start time
const trackStartTime = (req, res, next) => {
  req._startTime = Date.now();
  next();
};

// Create morgan logger with custom format
const logger = morgan(customFormat, {
  skip: (req) => req.url === '/health' // Skip health check logs to reduce noise
});

module.exports = {
  logger,
  trackStartTime
};
