const axios = require('axios');
const config = require('../config');

/**
 * Check health of a single service
 * @param {string} serviceName - Name of the service
 * @param {string} serviceUrl - URL of the service
 * @returns {Promise<object>} Health status object
 */
const checkService = async (serviceName, serviceUrl) => {
  try {
    const response = await axios.get(`${serviceUrl}/health`, {
      timeout: 5000,
      validateStatus: () => true
    });

    return {
      service: serviceName,
      url: serviceUrl,
      status: response.status === 200 ? 'healthy' : 'unhealthy',
      statusCode: response.status,
      responseTime: response.headers['x-response-time'] || 'N/A'
    };
  } catch (error) {
    return {
      service: serviceName,
      url: serviceUrl,
      status: 'down',
      error: error.code || error.message,
      statusCode: null
    };
  }
};

/**
 * Check health of all downstream services
 * @returns {Promise<object>} Overall health status
 */
const checkAllServices = async () => {
  const services = [
    { name: 'User Service', url: config.services.user },
    { name: 'Product Service', url: config.services.product },
    { name: 'Cart Service', url: config.services.cart },
    { name: 'Order Service', url: config.services.order }
  ];

  const checks = await Promise.all(
    services.map(service => checkService(service.name, service.url))
  );

  const allHealthy = checks.every(check => check.status === 'healthy');

  return {
    status: allHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    services: checks
  };
};

module.exports = { checkAllServices };
