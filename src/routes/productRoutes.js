const express = require('express');
const router = express.Router();
const { proxyRequest } = require('../utils/proxy');
const config = require('../config');

const PRODUCT_SERVICE = config.services.product;

// Product endpoints
router.get('/products', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, '/products', req, res);
});

router.get('/products/available', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, '/products/available', req, res);
});

router.get('/products/search', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, '/products/search', req, res);
});

router.get('/products/category/:category', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, `/products/category/${req.params.category}`, req, res);
});

router.get('/products/:id', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, `/products/${req.params.id}`, req, res);
});

router.post('/products', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, '/products', req, res);
});

router.put('/products/:id', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, `/products/${req.params.id}`, req, res);
});

router.delete('/products/:id', (req, res) => {
  proxyRequest(PRODUCT_SERVICE, `/products/${req.params.id}`, req, res);
});

module.exports = router;
