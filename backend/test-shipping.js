const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3002; // Use different port to avoid conflicts

// Middleware
app.use(cors());
app.use(express.json());

// Import shipping routes
const shippingRoutes = require('./src/routes/shipping');

// Test route
app.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Test server is running',
    timestamp: new Date().toISOString()
  });
});

// Add shipping routes
app.use('/api/shipping', shippingRoutes);

// 404 handler
app.use('*', (req, res) => {
  console.log(`❌ Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    error: 'Route not found',
    method: req.method,
    path: req.originalUrl,
    availableRoutes: [
      'GET /test',
      'GET /api/shipping/test',
      'POST /api/shipping/calculate',
      'POST /api/shipping/calculate-test'
    ]
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('❌ Server error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: error.message
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Test server running on port ${PORT}`);
  console.log(`📍 Test endpoint: http://localhost:${PORT}/test`);
  console.log(`📦 Shipping test: http://localhost:${PORT}/api/shipping/test`);
  console.log(`🚚 Shipping calculate: http://localhost:${PORT}/api/shipping/calculate-test`);
});
