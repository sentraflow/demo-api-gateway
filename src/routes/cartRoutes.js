const express = require('express');
const router = express.Router();
const { proxyRequest } = require('../utils/proxy');
const config = require('../config');

const CART_SERVICE = config.services.cart;

// Cart endpoints
router.get('/cart/user/:userId', (req, res) => {
  proxyRequest(CART_SERVICE, `/cart/user/${req.params.userId}`, req, res);
});

router.post('/cart/user/:userId', (req, res) => {
  proxyRequest(CART_SERVICE, `/cart/user/${req.params.userId}`, req, res);
});

router.put('/cart/user/:userId/items/:cartItemId', (req, res) => {
  proxyRequest(CART_SERVICE, `/cart/user/${req.params.userId}/items/${req.params.cartItemId}`, req, res);
});

router.delete('/cart/user/:userId/items/:cartItemId', (req, res) => {
  proxyRequest(CART_SERVICE, `/cart/user/${req.params.userId}/items/${req.params.cartItemId}`, req, res);
});

router.delete('/cart/user/:userId', (req, res) => {
  proxyRequest(CART_SERVICE, `/cart/user/${req.params.userId}`, req, res);
});

module.exports = router;
