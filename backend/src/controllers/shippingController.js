const { successResponse, errorResponse } = require('../utils/response');

/**
 * Calculate shipping rates for a given address and cart
 */
const calculateShipping = async (req, res) => {
  try {
    const { cartId, address } = req.body;
    
    console.log('📦 Calculating shipping rates for cart:', cartId);
    console.log('📍 Shipping address:', address);
    
    // Validate required fields
    if (!cartId || !address) {
      return res.status(400).json(errorResponse('Cart ID and address are required', 400));
    }
    
    // Validate address fields
    const requiredFields = ['street', 'city', 'state', 'zipCode', 'country'];
    const missingFields = requiredFields.filter(field => !address[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json(errorResponse(
        `Missing required address fields: ${missingFields.join(', ')}`, 
        400
      ));
    }
    
    // Calculate shipping rates based on location and cart value
    const shippingRates = calculateShippingRates(address, cartId);
    
    console.log(`✅ Calculated ${shippingRates.length} shipping rates`);
    
    res.json(successResponse(shippingRates, 'Shipping rates calculated successfully'));
    
  } catch (error) {
    console.error('❌ Error calculating shipping:', error);
    res.status(500).json(errorResponse(
      'Failed to calculate shipping rates',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * Calculate shipping rates based on address and cart
 */
function calculateShippingRates(address, cartId) {
  const rates = [];
  
  // Base rates
  const baseRates = [
    {
      id: 'standard',
      title: 'Standard Shipping',
      price: 5.99,
      deliveryTime: '5-7 business days',
      description: 'Standard ground shipping'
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
  
  // Adjust rates based on location
  const { state, country } = address;
  
  // Free shipping for orders over $50 (standard only)
  // This would typically come from cart total calculation
  const freeShippingThreshold = 50;
  
  baseRates.forEach(rate => {
    let adjustedRate = { ...rate };
    
    // Apply location-based adjustments
    if (country !== 'US') {
      // International shipping
      adjustedRate.price += 10;
      adjustedRate.deliveryTime = adjustedRate.deliveryTime.replace(/(\d+)-(\d+)/, (match, p1, p2) => {
        return `${parseInt(p1) + 3}-${parseInt(p2) + 5}`;
      });
      adjustedRate.title += ' (International)';
    } else if (['AK', 'HI'].includes(state)) {
      // Alaska and Hawaii
      adjustedRate.price += 5;
      adjustedRate.deliveryTime = adjustedRate.deliveryTime.replace(/(\d+)-(\d+)/, (match, p1, p2) => {
        return `${parseInt(p1) + 1}-${parseInt(p2) + 2}`;
      });
    }
    
    // Free standard shipping promotion
    if (rate.id === 'standard') {
      adjustedRate.originalPrice = adjustedRate.price;
      adjustedRate.price = 0;
      adjustedRate.title += ' (FREE)';
      adjustedRate.description += ' - Free shipping promotion';
    }
    
    rates.push(adjustedRate);
  });
  
  return rates;
}

/**
 * Get available shipping zones
 */
const getShippingZones = async (req, res) => {
  try {
    const zones = [
      {
        id: 'domestic',
        name: 'Domestic (US)',
        countries: ['US'],
        description: 'Standard shipping within the United States'
      },
      {
        id: 'international',
        name: 'International',
        countries: ['CA', 'MX', 'GB', 'AU', 'DE', 'FR', 'IT', 'ES'],
        description: 'International shipping to select countries'
      }
    ];
    
    res.json(successResponse(zones, 'Shipping zones retrieved successfully'));
    
  } catch (error) {
    console.error('❌ Error getting shipping zones:', error);
    res.status(500).json(errorResponse(
      'Failed to get shipping zones',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

/**
 * Validate shipping address
 */
const validateAddress = async (req, res) => {
  try {
    const { address } = req.body;
    
    if (!address) {
      return res.status(400).json(errorResponse('Address is required', 400));
    }
    
    // Basic address validation
    const requiredFields = ['street', 'city', 'state', 'zipCode', 'country'];
    const missingFields = requiredFields.filter(field => !address[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json(errorResponse(
        `Missing required fields: ${missingFields.join(', ')}`,
        400
      ));
    }
    
    // Validate ZIP code format for US addresses
    if (address.country === 'US') {
      const zipRegex = /^\d{5}(-\d{4})?$/;
      if (!zipRegex.test(address.zipCode)) {
        return res.status(400).json(errorResponse(
          'Invalid ZIP code format. Use 12345 or 12345-6789 format.',
          400
        ));
      }
    }
    
    const validationResult = {
      isValid: true,
      normalizedAddress: {
        ...address,
        street: address.street.trim(),
        city: address.city.trim(),
        state: address.state.toUpperCase(),
        zipCode: address.zipCode.trim(),
        country: address.country.toUpperCase()
      },
      suggestions: []
    };
    
    res.json(successResponse(validationResult, 'Address validated successfully'));
    
  } catch (error) {
    console.error('❌ Error validating address:', error);
    res.status(500).json(errorResponse(
      'Failed to validate address',
      500,
      process.env.NODE_ENV === 'development' ? error.message : undefined
    ));
  }
};

module.exports = {
  calculateShipping,
  getShippingZones,
  validateAddress
};
