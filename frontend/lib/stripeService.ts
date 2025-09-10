import axios from 'axios';
import { STRIPE_CONFIG } from '@/constants/stripe';
import { Product, ProductVariant } from '@/types';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';
import Constants from 'expo-constants';
import PurchaseService from '@/services/PurchaseService';

// Helper function to get the correct redirect URLs based on environment
const getRedirectUrls = (path: string, queryParams?: string) => {
  const isDevelopment = __DEV__;
  const appScheme = process.env.EXPO_PUBLIC_APP_SCHEME || 'ancientremedies';

  // For mobile apps, always use deep links
  if (Platform.OS !== 'web') {
    const fullPath = queryParams ? `${path}?${queryParams}` : path;
    const deepLink = `${appScheme}://${fullPath}`;
    console.log(`🔗 Generated deep link: ${deepLink}`);
    return deepLink;
  }

  // For web, use appropriate base URL
  const baseUrl = isDevelopment
    ? (process.env.EXPO_PUBLIC_DEV_BASE_URL || 'http://localhost:8081')
    : (process.env.EXPO_PUBLIC_PROD_BASE_URL || 'https://your-production-domain.com');

  const fullPath = queryParams ? `${path}?${queryParams}` : path;
  const webUrl = `${baseUrl}/${fullPath}`;
  console.log(`🌐 Generated web URL: ${webUrl} (isDev: ${isDevelopment})`);
  return webUrl;
};

// Initialize Stripe
let stripePromise: Promise<any> | null = null;

export const getStripe = async () => {
  if (!stripePromise) {
    console.log('🔧 Initializing Stripe with key:', STRIPE_CONFIG.publishableKey.substring(0, 20) + '...');

    try {
      // Check if we're in a web environment
      if (typeof window !== 'undefined') {
        console.log('🌐 Web environment detected, loading Stripe...');
        const { loadStripe } = await import('@stripe/stripe-js');
        console.log('📦 loadStripe imported successfully');
        stripePromise = loadStripe(STRIPE_CONFIG.publishableKey);
        console.log('🔄 Stripe loading initiated...');
      } else {
        console.log('📱 React Native environment detected');
        stripePromise = Promise.resolve(null);
      }
    } catch (error) {
      console.error('❌ Failed to load Stripe library:', error);
      stripePromise = Promise.resolve(null);
    }
  }
  return stripePromise;
};

export const initializeStripe = async () => {
  try {
    console.log('🔄 Loading Stripe...');
    const stripePromise = await getStripe();
    const stripe = await stripePromise;
    console.log('📦 Stripe loaded:', !!stripe);

    if (!stripe) {
      console.error('❌ Stripe is null - this usually means the publishable key is invalid or we\'re not in a web environment');
      throw new Error('Failed to load Stripe - please check your publishable key');
    }

    console.log('✅ Stripe initialized successfully');
    return stripe;
  } catch (error) {
    console.error('❌ Failed to initialize Stripe:', error);
    throw error;
  }
};

// Create subscription with Stripe
export const createSubscription = async (
  priceId: string,
  customerEmail: string,
  paymentMethodId: string
) => {
  try {
    const response = await axios.post(`${STRIPE_CONFIG.apiBaseUrl}/stripe/create-subscription`, {
      priceId,
      customer_email: customerEmail,
      payment_method_id: paymentMethodId,
      metadata: {
        plan: 'premium',
        source: 'mobile_app'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Failed to create subscription:', error);
    throw error;
  }
};

// Create payment intent for one-time payments
export const createPaymentIntent = async (
  amount: number,
  currency: string = 'usd',
  customerEmail: string
) => {
  try {
    const response = await axios.post(`${STRIPE_CONFIG.apiBaseUrl}/stripe/create-payment-intent`, {
      amount,
      currency,
      customer_email: customerEmail,
      metadata: {
        type: 'premium_subscription',
        source: 'mobile_app'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Failed to create payment intent:', error);
    throw error;
  }
};

// Get available products and prices
export const getStripeProducts = async () => {
  try {
    const response = await axios.get(`${STRIPE_CONFIG.apiBaseUrl}/stripe/products`);
    return response.data.products;
  } catch (error) {
    console.error('Failed to get Stripe products:', error);
    throw error;
  }
};

// Handle payment confirmation
export const confirmPayment = async (
  stripe: any,
  clientSecret: string,
  paymentElement?: any
) => {
  try {
    const { error, paymentIntent } = await stripe.confirmPayment({
      clientSecret,
      confirmParams: {
        return_url: window.location.origin,
      },
      redirect: 'if_required',
    });

    if (error) {
      console.error('Payment confirmation failed:', error);
      throw error;
    }

    return paymentIntent;
  } catch (error) {
    console.error('Payment confirmation error:', error);
    throw error;
  }
};

// Stripe service class for easier management
export class StripeService {
  private static instance: StripeService;
  private initialized = false;

  static getInstance(): StripeService {
    if (!StripeService.instance) {
      StripeService.instance = new StripeService();
    }
    return StripeService.instance;
  }

  async initialize() {
    if (!this.initialized) {
      // Skip Stripe.js initialization - we'll use direct API calls
      console.log('💳 StripeService initialized (API-only mode)');
      this.initialized = true;
    }
  }

  async createSubscriptionPayment(customerEmail: string, priceId: string = STRIPE_CONFIG.priceIds.premium_monthly) {
    await this.initialize();

    try {
      // Create subscription on backend
      const subscriptionData = await createSubscription(priceId, customerEmail, '');
      return subscriptionData;
    } catch (error) {
      console.error('Subscription creation failed:', error);
      throw error;
    }
  }

  async processPayment(amount: number, customerEmail: string) {
    await this.initialize();

    try {
      const stripe = await initializeStripe();
      // Create payment intent
      const { clientSecret } = await createPaymentIntent(amount, 'usd', customerEmail);

      // Confirm payment
      const paymentIntent = await confirmPayment(stripe, clientSecret);

      return paymentIntent;
    } catch (error) {
      console.error('Payment processing failed:', error);
      throw error;
    }
  }

  async redirectToCheckout(priceId: string, customerEmail: string) {
    // Skip Stripe initialization - go directly to checkout session creation

    try {
      console.log('💳 Creating checkout session...');

      // Set correct URLs that redirect back to your app using environment-based configuration
      const successUrl = getRedirectUrls('profile', 'payment=success&session_id={CHECKOUT_SESSION_ID}');
      const cancelUrl = getRedirectUrls('profile', 'payment=cancelled');

      console.log('💳 Subscription checkout URLs:', { successUrl, cancelUrl });

      // Create checkout session
      const response = await axios.post(`${STRIPE_CONFIG.apiBaseUrl}/stripe/create-checkout-session`, {
        priceId,
        customer_email: customerEmail,
        success_url: successUrl,
        cancel_url: cancelUrl,
      });

      console.log('✅ Checkout session created:', response.data);
      const { sessionId, url } = response.data;

      if (url) {
        await this.openCheckoutUrl(url);
      } else {
        throw new Error('No checkout URL received from server');
      }
    } catch (error) {
      console.error('❌ Checkout redirect failed:', error);
      throw error;
    }
  }

  async redirectToProductCheckout(
    productName: string,
    amount: number,
    quantity: number,
    customerEmail: string,
    productId?: string,
    variantId?: string
  ) {
    try {
      console.log('💳 Creating product checkout session...', {
        productName,
        amount,
        quantity,
        customerEmail
      });

      // Set correct URLs that redirect back to your app using environment-based configuration
      const successUrl = getRedirectUrls('product-success', 'session_id={CHECKOUT_SESSION_ID}');
      const cancelUrl = getRedirectUrls('product-cancelled');

      console.log('🛒 Product checkout URLs:', { successUrl, cancelUrl });

      // Create product checkout session
      const response = await axios.post(`${STRIPE_CONFIG.apiBaseUrl}/stripe/create-product-checkout`, {
        product_name: productName,
        amount: Math.round(amount * 100), // Convert to cents
        quantity,
        customer_email: customerEmail,
        success_url: successUrl,
        cancel_url: cancelUrl,
        product_id: productId,
        variant_id: variantId,
        metadata: {
          source: 'product_purchase',
          app: 'ancient_remedies'
        }
      });

      console.log('✅ Product checkout session created:', response.data);
      const { sessionId, url } = response.data;

      if (url) {
        await this.openCheckoutUrl(url);
      } else {
        throw new Error('No checkout URL received from server');
      }
    } catch (error) {
      console.error('❌ Product checkout redirect failed:', error);
      throw error;
    }
  }

  private async openCheckoutUrl(url: string) {
    // Direct URL redirect (works in both web and React Native)
    console.log('🔄 Redirecting to Stripe checkout URL:', url);

    try {
      // Try React Native Linking first (works in both RN and Expo)
      const { Linking } = require('react-native');
      const canOpen = await Linking.canOpenURL(url);
      console.log('📱 Can open URL with Linking:', canOpen);

      if (canOpen) {
        await Linking.openURL(url);
        console.log('✅ Successfully opened URL with React Native Linking');
      } else {
        throw new Error('Cannot open URL with Linking');
      }
    } catch (linkingError) {
      console.log('❌ React Native Linking failed:', linkingError);

      // Fallback to window.location for web
      if (typeof window !== 'undefined') {
        console.log('🌐 Trying web redirect...');
        window.location.href = url;
      } else {
        throw new Error('Cannot redirect to checkout URL');
      }
    }
  }

  /**
   * Handle post-payment processing
   * Called after successful Stripe payment completion
   */
  async handlePostPaymentProcessing(sessionId: string, productId: string, quantity: number, variantId?: string): Promise<{
    success: boolean;
    downloadUrl?: string;
    error?: string;
  }> {
    try {
      console.log('🔄 Starting post-payment processing:', {
        sessionId,
        productId,
        quantity,
        variantId
      });

      // Call backend to handle inventory update and get download link
      const response = await axios.post(`${STRIPE_CONFIG.apiBaseUrl}/stripe/post-payment-processing`, {
        session_id: sessionId,
        product_id: productId,
        quantity,
        variant_id: variantId
      });

      if (response.data.success) {
        console.log('✅ Post-payment processing completed successfully');

        // Record purchase in our purchase tracking system
        try {
          const purchaseService = PurchaseService.getInstance();

          // Get session details to extract purchase information
          const sessionResponse = await axios.get(`${STRIPE_CONFIG.apiBaseUrl}/stripe/session/${sessionId}`);
          const session = sessionResponse.data;

          if (session) {
            await purchaseService.recordPurchase({
              product_id: productId,
              product_name: session.metadata?.product_name || `Product ${productId}`,
              purchase_price: session.amount_total / 100, // Convert from cents
              payment_intent_id: session.payment_intent,
              variant_id: variantId,
              currency: session.currency?.toUpperCase() || 'USD',
              product_type: 'ebook'
            });
            console.log('✅ Purchase recorded in tracking system');
          }
        } catch (purchaseError) {
          console.error('⚠️ Failed to record purchase in tracking system:', purchaseError);
          // Don't fail the entire process if purchase recording fails
        }

        // If it's a digital product, handle download
        if (response.data.downloadUrl) {
          await this.handleDigitalProductDownload(response.data.downloadUrl, response.data.fileName || 'download');
        }

        return {
          success: true,
          downloadUrl: response.data.downloadUrl
        };
      } else {
        console.error('❌ Post-payment processing failed:', response.data.error);
        return {
          success: false,
          error: response.data.error || 'Post-payment processing failed'
        };
      }
    } catch (error: any) {
      console.error('❌ Error in post-payment processing:', error);
      return {
        success: false,
        error: 'Failed to process post-payment actions'
      };
    }
  }

  /**
   * Handle digital product download
   */
  private async handleDigitalProductDownload(downloadUrl: string, fileName: string): Promise<void> {
    try {
      console.log('📥 Starting digital product download:', fileName);

      // Show download confirmation
      Alert.alert(
        'Download Ready',
        `Your digital product "${fileName}" is ready for download. Would you like to download it now?`,
        [
          {
            text: 'Download Now',
            onPress: async () => {
              try {
                // Download the file
                const downloadResult = await FileSystem.downloadAsync(
                  downloadUrl,
                  FileSystem.documentDirectory + fileName
                );

                if (downloadResult.status === 200) {
                  console.log('✅ Download completed:', downloadResult.uri);

                  // Share the downloaded file
                  if (await Sharing.isAvailableAsync()) {
                    await Sharing.shareAsync(downloadResult.uri);
                  } else {
                    Alert.alert('Download Complete', `File saved to: ${downloadResult.uri}`);
                  }
                } else {
                  throw new Error('Download failed');
                }
              } catch (downloadError) {
                console.error('❌ Download error:', downloadError);
                Alert.alert('Download Error', 'Failed to download the file. Please try again.');
              }
            }
          },
          {
            text: 'Download Later',
            style: 'cancel'
          }
        ]
      );
    } catch (error) {
      console.error('❌ Error handling digital product download:', error);
    }
  }

  /**
   * Validate inventory before purchase
   */
  async validateInventory(productId: string, requestedQuantity: number, variantId?: string): Promise<{
    success: boolean;
    availableQuantity?: number;
    error?: string;
  }> {
    try {
      console.log('🔍 Validating inventory:', {
        productId,
        requestedQuantity,
        variantId
      });

      const response = await axios.get(`${STRIPE_CONFIG.apiBaseUrl}/shopify/inventory/validate`, {
        params: {
          product_id: productId,
          requested_quantity: requestedQuantity,
          variant_id: variantId
        }
      });

      if (response.data.success) {
        return {
          success: true,
          availableQuantity: response.data.availableQuantity
        };
      } else {
        return {
          success: false,
          error: response.data.error || 'Inventory validation failed'
        };
      }
    } catch (error: any) {
      console.error('❌ Error validating inventory:', error);
      return {
        success: false,
        error: 'Failed to validate inventory'
      };
    }
  }

  /**
   * Get real-time stock levels for a product
   */
  async getStockLevel(productId: string, variantId?: string): Promise<{
    success: boolean;
    stockLevel?: number;
    error?: string;
  }> {
    try {
      const response = await axios.get(`${STRIPE_CONFIG.apiBaseUrl}/shopify/inventory/stock-level`, {
        params: {
          product_id: productId,
          variant_id: variantId
        }
      });

      if (response.data.success) {
        return {
          success: true,
          stockLevel: response.data.stockLevel
        };
      } else {
        return {
          success: false,
          error: response.data.error || 'Failed to get stock level'
        };
      }
    } catch (error: any) {
      console.error('❌ Error getting stock level:', error);
      return {
        success: false,
        error: 'Failed to get stock level'
      };
    }
  }
}

export default StripeService;
