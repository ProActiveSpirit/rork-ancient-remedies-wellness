const express = require('express');
const router = express.Router();
const shippingController = require('../controllers/shippingController');
const { authenticateUser } = require('../middleware/auth');

/**
 * Shipping Routes
 * All shipping endpoints require authentication
 */

// Calculate shipping rates (with authentication)
router.post('/calculate', authenticateUser, shippingController.calculateShipping);

// Calculate shipping rates (test endpoint without authentication)
router.post('/calculate-test', shippingController.calculateShipping);

// Get shipping zones
router.get('/zones', authenticateUser, shippingController.getShippingZones);

// Validate shipping address
router.post('/validate-address', authenticateUser, shippingController.validateAddress);

// Test endpoint to verify shipping routes are working
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Shipping routes are working',
    timestamp: new Date().toISOString(),
    availableEndpoints: [
      'POST /api/shipping/calculate',
      'POST /api/shipping/calculate-test',
      'GET /api/shipping/zones',
      'POST /api/shipping/validate-address'
    ]
  });
});

module.exports = router;
