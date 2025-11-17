const express = require('express');
const router = express.Router();
const { proxyRequest } = require('../utils/proxy');
const config = require('../config');

const ORDER_SERVICE = config.services.order;

// Order endpoints
router.get('/orders/user/:userId', (req, res) => {
  proxyRequest(ORDER_SERVICE, `/orders/user/${req.params.userId}`, req, res);
});

router.get('/orders/:orderId/user/:userId', (req, res) => {
  proxyRequest(ORDER_SERVICE, `/orders/${req.params.orderId}/user/${req.params.userId}`, req, res);
});

router.get('/orders', (req, res) => {
  proxyRequest(ORDER_SERVICE, '/orders', req, res);
});

router.post('/orders/user/:userId', (req, res) => {
  proxyRequest(ORDER_SERVICE, `/orders/user/${req.params.userId}`, req, res);
});

router.patch('/orders/:orderId/status', (req, res) => {
  proxyRequest(ORDER_SERVICE, `/orders/${req.params.orderId}/status`, req, res);
});

router.patch('/orders/:orderId/payment-status', (req, res) => {
  proxyRequest(ORDER_SERVICE, `/orders/${req.params.orderId}/payment-status`, req, res);
});

router.delete('/orders/:orderId/user/:userId', (req, res) => {
  proxyRequest(ORDER_SERVICE, `/orders/${req.params.orderId}/user/${req.params.userId}`, req, res);
});

module.exports = router;
