// Stripe Configuration
// Replace these with your actual Stripe keys

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL 

export const STRIPE_CONFIG = {
  // Your actual Stripe publishable key
  publishableKey: 'pk_test_51RiHI1HDSOYLuDqVOcL8D3fBayicsqv5gLMcvEKYKNwlzjZWsg7W1wwH14I4ypBJYvTD9BKDH3ss0y5XeSFyKY4Q0046SuexsZ',

  // Demo mode disabled - using real Stripe
  demoMode: false,

  // API Configuration
  apiBaseUrl: process.env.EXPO_PUBLIC_API_URL+ "/api" || 'http://192.168.105.14:3001/api',

  // Merchant Configuration
  merchantIdentifier: 'merchant.com.ancientremedies',

  // Your actual Price IDs from Stripe Dashboard
  priceIds: {
    premium_monthly: 'price_1RlagaHDSOYLuDqVk32OfuZn', // Your $6.95/month price ID
    premium_yearly: 'price_premium_yearly',   // Add yearly price ID if you create one
  },
  
  // Plan configurations
  plans: {
    premium: {
      name: 'PREMIUM',
      monthlyPrice: 695, // $6.95 in cents
      monthlyPriceDisplay: '$6.95 / Monthly',
      yearlyPrice: 6995, // $69.95 in cents
      yearlyPriceDisplay: '$69.95 / Yearly',
    }
  }
};

export default STRIPE_CONFIG;
