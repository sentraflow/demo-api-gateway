const express = require('express');
const router = express.Router();
const { proxyRequest } = require('../utils/proxy');
const config = require('../config');

const USER_SERVICE = config.services.user;

// Authentication endpoints
router.post('/auth/register', (req, res) => {
  proxyRequest(USER_SERVICE, '/auth/register', req, res);
});

router.post('/auth/login', (req, res) => {
  proxyRequest(USER_SERVICE, '/auth/login', req, res);
});

// User management endpoints
router.get('/users/:id', (req, res) => {
  proxyRequest(USER_SERVICE, `/users/${req.params.id}`, req, res);
});

router.get('/users/email/:email', (req, res) => {
  proxyRequest(USER_SERVICE, `/users/email/${req.params.email}`, req, res);
});

router.get('/users', (req, res) => {
  proxyRequest(USER_SERVICE, '/users', req, res);
});

router.put('/users/:id', (req, res) => {
  proxyRequest(USER_SERVICE, `/users/${req.params.id}`, req, res);
});

router.delete('/users/:id', (req, res) => {
  proxyRequest(USER_SERVICE, `/users/${req.params.id}`, req, res);
});

module.exports = router;
