const rateLimit = require('express-rate-limit');

/**
 * Rate limiting middleware
 * Protects API endpoints from abuse
 */

const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
    statusCode: 429,
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    console.log(`🚫 Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      error: 'Too many requests from this IP, please try again later.',
      statusCode: 429,
      retryAfter: '15 minutes',
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = rateLimiter;
