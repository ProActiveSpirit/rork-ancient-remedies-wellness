const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');

/**
 * Health Check Routes
 * These endpoints don't require authentication
 */

// Basic health check
router.get('/', healthController.healthCheck);

// Detailed health check
router.get('/detailed', healthController.detailedHealthCheck);

module.exports = router;
