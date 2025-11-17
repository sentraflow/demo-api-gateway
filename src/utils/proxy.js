const axios = require('axios');

/**
 * Proxy a request to a backend service
 * @param {string} serviceUrl - Base URL of the backend service
 * @param {string} path - Path to append to the service URL
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
const proxyRequest = async (serviceUrl, path, req, res) => {
  try {
    // Construct the full target URL
    const targetUrl = `${serviceUrl}${path}`;

    // Prepare headers (forward relevant headers from the original request)
    const headers = {
      'Content-Type': req.headers['content-type'] || 'application/json',
      'Authorization': req.headers['authorization'] || '',
      'X-Forwarded-For': req.ip,
      'X-Forwarded-Proto': req.protocol,
      'X-Forwarded-Host': req.get('host')
    };

    // Remove undefined/empty headers
    Object.keys(headers).forEach(key => {
      if (!headers[key]) delete headers[key];
    });

    // Make the request to the backend service
    const response = await axios({
      method: req.method,
      url: targetUrl,
      data: req.body,
      params: req.query,
      headers: headers,
      timeout: 30000, // 30 second timeout
      validateStatus: () => true // Accept any status code
    });

    // Forward the response headers
    Object.keys(response.headers).forEach(key => {
      // Skip headers that shouldn't be forwarded
      if (!['connection', 'keep-alive', 'transfer-encoding'].includes(key.toLowerCase())) {
        res.setHeader(key, response.headers[key]);
      }
    });

    // Send the response back to the client
    res.status(response.status).json(response.data);

  } catch (error) {
    // Handle errors
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      // Service is down or unreachable
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'The requested service is currently unavailable. Please try again later.',
        service: serviceUrl
      });
    }

    if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
      // Request timeout
      return res.status(504).json({
        error: 'Gateway Timeout',
        message: 'The service took too long to respond.',
        service: serviceUrl
      });
    }

    // Generic server error
    console.error(`Error proxying request to ${serviceUrl}${path}:`, error.message);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An error occurred while processing your request.'
    });
  }
};

module.exports = { proxyRequest };
