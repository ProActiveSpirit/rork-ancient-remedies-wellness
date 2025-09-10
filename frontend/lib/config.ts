// Environment configuration
export const config = {
  // Supabase Configuration
  supabase: {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  },

  // OAuth Configuration
  oauth: {
    google: {
      clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '',
    },
  },

  // Backend API Configuration
  api: {
    baseUrl: (() => {
      // Force localhost for development/testing
      // const apiUrl = 'http://localhost:3001';
      const apiUrl = process.env.EXPO_PUBLIC_API_URL;
      // Ensure the URL ends with /api
      return apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;
    })(),
    timeout: 30000,
  },

  // Shopify Configuration (for reference only - credentials moved to backend)
  shopify: {
    storeDomain: process.env.EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN || 'ancientremedies.myshopify.com',
    // Note: API tokens removed from frontend for security
    // These are now handled by the backend API
  },

  // App Configuration
  app: {
    scheme: 'ancientremedies',
    name: 'Ancient Remedies',
  },

  // URLs
  urls: {
    redirectTo: 'ancientremedies://auth/callback',
    resetPassword: 'ancientremedies://auth/reset-password',
  },
};

// Validate required environment variables
export const validateConfig = () => {
  const required = [
    'EXPO_PUBLIC_SUPABASE_URL',
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
  ];

  // Check for API URL (either format is acceptable)
  const hasApiUrl = process.env.EXPO_PUBLIC_API_URL || process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!hasApiUrl) {
    required.push('EXPO_PUBLIC_API_URL or EXPO_PUBLIC_API_BASE_URL');
  }

  const missing = required.filter(key => {
    // Special handling for API URL check
    if (key.includes('API_URL')) {
      return !hasApiUrl;
    }
    return !process.env[key];
  });

  if (missing.length > 0) {
    console.warn('Missing required environment variables:', missing);
    console.warn('Please create a .env file with the following variables:');
    missing.forEach(key => {
      if (key.includes('API_URL')) {
        console.warn(`  EXPO_PUBLIC_API_URL=http://your-backend-ip:3001/api`);
      } else {
        console.warn(`  ${key}=your_value_here`);
      }
    });
    console.warn('Note: Shopify API credentials are now handled by the backend for security.');
  }

  // Log current API URL for debugging
  const currentApiUrl = process.env.EXPO_PUBLIC_API_URL || process.env.EXPO_PUBLIC_API_BASE_URL;
  if (currentApiUrl) {
    console.log(`🔗 API Base URL configured: ${currentApiUrl}`);
  }
};

// Call validation on import
validateConfig(); 