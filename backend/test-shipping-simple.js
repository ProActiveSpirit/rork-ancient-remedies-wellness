const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Simple shipping calculation endpoint (no auth required for testing)
app.post('/api/shipping/calculate', (req, res) => {
  console.log('📦 Shipping calculation request received:', req.body);
  
  try {
    const { cartId, address } = req.body;
    
    // Validate request
    if (!cartId || !address) {
      return res.status(400).json({
        success: false,
        error: 'Cart ID and address are required'
      });
    }
    
    // Return mock shipping rates
    const shippingRates = [
      {
        id: 'standard',
        title: 'Standard Shipping (FREE)',
        price: 0,
        deliveryTime: '5-7 business days',
        description: 'Free standard shipping'
      },
      {
        id: 'express',
        title: 'Express Shipping',
        price: 12.99,
        deliveryTime: '2-3 business days',
        description: 'Expedited shipping'
      },
      {
        id: 'overnight',
        title: 'Overnight Shipping',
        price: 24.99,
        deliveryTime: '1 business day',
        description: 'Next day delivery'
      }
    ];
    
    console.log('✅ Returning shipping rates:', shippingRates);
    
    res.json({
      success: true,
      data: shippingRates,
      message: 'Shipping rates calculated successfully'
    });
    
  } catch (error) {
    console.error('❌ Error calculating shipping:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to calculate shipping rates'
    });
  }
});

// Test endpoint
app.get('/api/shipping/test', (req, res) => {
  res.json({
    success: true,
    message: 'Shipping API is working',
    timestamp: new Date().toISOString(),
    endpoints: [
      'POST /api/shipping/calculate',
      'GET /api/shipping/test'
    ]
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`❌ Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    error: 'Route not found',
    method: req.method,
    path: req.originalUrl,
    availableRoutes: [
      'GET /health',
      'GET /api/shipping/test',
      'POST /api/shipping/calculate'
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
  console.log(`🚀 Simple shipping test server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📦 Shipping test: http://localhost:${PORT}/api/shipping/test`);
  console.log(`🚚 Shipping calculate: http://localhost:${PORT}/api/shipping/calculate`);
  console.log('');
  console.log('Test with curl:');
  console.log(`curl -X POST http://localhost:${PORT}/api/shipping/calculate \\`);
  console.log(`  -H "Content-Type: application/json" \\`);
  console.log(`  -d '{"cartId":"test","address":{"street":"123 Main St","city":"NYC","state":"NY","zipCode":"10001","country":"US"}}'`);
});
