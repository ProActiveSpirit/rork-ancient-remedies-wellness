const express = require('express');
const { body, validationResult } = require('express-validator');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
const router = express.Router();

// Create Supabase client for purchase recording
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Helper function to record purchase in Supabase
async function recordPurchase(purchaseData) {
  try {
    const {
      user_id,
      product_id,
      product_name,
      purchase_price,
      payment_intent_id,
      variant_id,
      currency = 'USD',
      product_type = 'ebook',
      payment_method = 'stripe'
    } = purchaseData;

    console.log('📚 Recording purchase in Supabase:', {
      user_id,
      product_id,
      product_name,
      purchase_price
    });

    // Check if purchase already exists
    const { data: existingPurchase } = await supabase
      .from('user_purchases')
      .select('*')
      .eq('user_id', user_id)
      .eq('product_id', product_id)
      .eq('variant_id', variant_id || null)
      .single();

    if (existingPurchase) {
      console.log('Purchase already exists:', existingPurchase.id);
      return { success: true, purchase: existingPurchase, isNew: false };
    }

    // Insert new purchase
    const { data: purchase, error } = await supabase
      .from('user_purchases')
      .insert({
        user_id,
        product_id,
        product_name,
        product_type,
        variant_id,
        purchase_price,
        currency,
        payment_method,
        payment_intent_id,
        status: 'completed'
      })
      .select()
      .single();

    if (error) {
      console.error('Error recording purchase:', error);
      return { success: false, error: error.message };
    }

    console.log('✅ Purchase recorded successfully:', purchase.id);
    return { success: true, purchase, isNew: true };

  } catch (error) {
    console.error('Error in recordPurchase:', error);
    return { success: false, error: error.message };
  }
}

// Helper function to get user ID from customer email
async function getUserIdFromEmail(email) {
  try {
    // Use Supabase admin API to get user by email
    const { data: { users }, error } = await supabase.auth.admin.listUsers();

    if (error) {
      console.error('Error listing users:', error);
      return null;
    }

    const user = users.find(u => u.email === email);
    if (!user) {
      console.warn('Could not find user for email:', email);
      return null;
    }

    return user.id;
  } catch (error) {
    console.error('Error getting user ID:', error);
    return null;
  }
}

// Middleware to validate request body
const validatePaymentIntent = [
  body('amount').isInt({ min: 50 }).withMessage('Amount must be at least 50 cents'),
  body('currency').isIn(['usd', 'eur', 'gbp']).withMessage('Currency must be usd, eur, or gbp'),
  body('customer_email').isEmail().withMessage('Valid email is required')
];

const validateSubscription = [
  body('priceId').notEmpty().withMessage('Price ID is required'),
  body('customer_email').isEmail().withMessage('Valid email is required'),
  body('payment_method_id').notEmpty().withMessage('Payment method ID is required')
];

// Create payment intent
router.post('/create-payment-intent', validatePaymentIntent, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, currency, customer_email, metadata = {} } = req.body;

    // Create or retrieve customer
    let customer;
    const existingCustomers = await stripe.customers.list({
      email: customer_email,
      limit: 1
    });

    if (existingCustomers.data.length > 0) {
      customer = existingCustomers.data[0];
    } else {
      customer = await stripe.customers.create({
        email: customer_email,
        metadata
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      customer: customer.id,
      metadata: {
        ...metadata,
        customer_email
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.json({
      client_secret: paymentIntent.client_secret,
      customer_id: customer.id
    });
  } catch (error) {
    console.error('Stripe payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// Create subscription
router.post('/create-subscription', validateSubscription, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { priceId, customer_email, payment_method_id, metadata = {} } = req.body;

    // Create or retrieve customer
    let customer;
    const existingCustomers = await stripe.customers.list({
      email: customer_email,
      limit: 1
    });

    if (existingCustomers.data.length > 0) {
      customer = existingCustomers.data[0];
    } else {
      customer = await stripe.customers.create({
        email: customer_email,
        payment_method: payment_method_id,
        metadata
      });
    }

    // Attach payment method to customer
    await stripe.paymentMethods.attach(payment_method_id, {
      customer: customer.id,
    });

    // Set as default payment method
    await stripe.customers.update(customer.id, {
      invoice_settings: {
        default_payment_method: payment_method_id,
      },
    });

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        ...metadata,
        customer_email
      }
    });

    res.json({
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice.payment_intent.client_secret,
      customerId: customer.id
    });
  } catch (error) {
    console.error('Stripe subscription error:', error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
});

// Get customer subscriptions
router.get('/subscriptions/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all'
    });

    res.json({ subscriptions: subscriptions.data });
  } catch (error) {
    console.error('Stripe get subscriptions error:', error);
    res.status(500).json({ error: 'Failed to retrieve subscriptions' });
  }
});

// Cancel subscription
router.post('/cancel-subscription/:subscriptionId', async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true
    });

    res.json({ 
      message: 'Subscription will be cancelled at the end of the current period',
      subscription 
    });
  } catch (error) {
    console.error('Stripe cancel subscription error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Get payment methods for customer
router.get('/payment-methods/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card'
    });

    res.json({ paymentMethods: paymentMethods.data });
  } catch (error) {
    console.error('Stripe get payment methods error:', error);
    res.status(500).json({ error: 'Failed to retrieve payment methods' });
  }
});

// Webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('PaymentIntent was successful!', paymentIntent.id);

      // Record purchase if this is a product purchase
      if (paymentIntent.metadata && paymentIntent.metadata.product_id) {
        try {
          const customer = await stripe.customers.retrieve(paymentIntent.customer);
          const userId = await getUserIdFromEmail(customer.email);

          if (userId) {
            await recordPurchase({
              user_id: userId,
              product_id: paymentIntent.metadata.product_id,
              product_name: paymentIntent.metadata.product_name || 'Unknown Product',
              purchase_price: paymentIntent.amount / 100, // Convert from cents
              payment_intent_id: paymentIntent.id,
              variant_id: paymentIntent.metadata.variant_id,
              currency: paymentIntent.currency.toUpperCase(),
              product_type: paymentIntent.metadata.product_type || 'ebook'
            });
          }
        } catch (error) {
          console.error('Error recording purchase from webhook:', error);
        }
      }
      break;
    
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('Payment failed:', failedPayment.id);
      // Handle failed payment
      break;
    
    case 'customer.subscription.created':
      const subscription = event.data.object;
      console.log('Subscription created:', subscription.id);
      // Handle new subscription
      break;
    
    case 'customer.subscription.updated':
      const updatedSubscription = event.data.object;
      console.log('Subscription updated:', updatedSubscription.id);
      // Handle subscription update
      break;
    
    case 'customer.subscription.deleted':
      const deletedSubscription = event.data.object;
      console.log('Subscription deleted:', deletedSubscription.id);
      // Handle subscription cancellation
      break;
    
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// Create checkout session for subscriptions
router.post('/create-checkout-session', [
  body('priceId').notEmpty().withMessage('Price ID is required'),
  body('customer_email').isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { priceId, customer_email, success_url, cancel_url } = req.body;

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      customer_email: customer_email,
      success_url: success_url || `${req.headers.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancel_url || `${req.headers.origin}/payment-cancelled`,
      metadata: {
        customer_email: customer_email,
        source: 'wellness_app'
      }
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Stripe checkout session error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Create checkout session for one-time product purchases
router.post('/create-product-checkout', [
  body('product_name').notEmpty().withMessage('Product name is required'),
  body('amount').isInt({ min: 50 }).withMessage('Amount must be at least 50 cents'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('customer_email').isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      product_name,
      amount,
      quantity = 1,
      customer_email,
      success_url,
      cancel_url,
      product_id,
      variant_id,
      metadata = {}
    } = req.body;

    console.log('💳 Creating product checkout session:', {
      product_name,
      amount,
      quantity,
      customer_email
    });

    // Create checkout session for one-time payment
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product_name,
              metadata: {
                product_id: product_id || '',
                variant_id: variant_id || ''
              }
            },
            unit_amount: amount, // Amount in cents
          },
          quantity: quantity,
        },
      ],
      mode: 'payment', // One-time payment
      customer_email: customer_email,
      success_url: success_url || `${req.headers.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancel_url || `${req.headers.origin}/payment-cancelled`,
      metadata: {
        customer_email: customer_email,
        source: 'wellness_app',
        type: 'product_purchase',
        product_id: product_id || '',
        variant_id: variant_id || '',
        quantity: quantity.toString(),
        ...metadata
      }
    });

    console.log('✅ Product checkout session created:', {
      sessionId: session.id,
      url: session.url
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Stripe product checkout session error:', error);
    res.status(500).json({ error: 'Failed to create product checkout session' });
  }
});

// Get available products and prices
router.get('/products', async (req, res) => {
  try {
    const products = await stripe.products.list({
      active: true,
      expand: ['data.default_price']
    });

    res.json({ products: products.data });
  } catch (error) {
    console.error('Stripe get products error:', error);
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});

// Post-payment processing endpoint
router.post('/post-payment-processing', [
  body('session_id').notEmpty().withMessage('Session ID is required'),
  body('product_id').notEmpty().withMessage('Product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { session_id, product_id, quantity, variant_id } = req.body;

    console.log('🔄 Processing post-payment actions:', {
      session_id,
      product_id,
      quantity,
      variant_id
    });

    // Verify the Stripe session
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== 'paid') {
      return res.status(400).json({
        success: false,
        error: 'Payment not completed'
      });
    }

    // Record purchase in Supabase
    let purchaseRecorded = false;
    try {
      const userId = await getUserIdFromEmail(session.customer_email);
      if (userId) {
        const purchaseResult = await recordPurchase({
          user_id: userId,
          product_id: product_id,
          product_name: session.metadata?.product_name || `Product ${product_id}`,
          purchase_price: session.amount_total / 100, // Convert from cents
          payment_intent_id: session.payment_intent,
          variant_id: variant_id,
          currency: session.currency?.toUpperCase() || 'USD',
          product_type: 'ebook'
        });

        if (purchaseResult.success) {
          purchaseRecorded = true;
          console.log('✅ Purchase recorded in database');
        } else {
          console.error('❌ Failed to record purchase:', purchaseResult.error);
        }
      } else {
        console.warn('⚠️ Could not find user for email:', session.customer_email);
      }
    } catch (purchaseError) {
      console.error('❌ Error recording purchase:', purchaseError);
    }

    // Skip inventory management for digital products

    // Check if this is a digital product and generate download link
    let downloadUrl = null;
    let fileName = null;

    try {
      const digitalProductInfo = await checkDigitalProduct(product_id);
      if (digitalProductInfo.isDigital) {
        downloadUrl = await generateDownloadLink(product_id, session.customer_email);
        fileName = digitalProductInfo.fileName;
        console.log('✅ Download link generated for digital product');
      }
    } catch (digitalError) {
      console.error('❌ Failed to process digital product:', digitalError);
      // Continue processing even if digital product handling fails
    }

    res.json({
      success: true,
      downloadUrl,
      fileName,
      purchaseRecorded,
      message: 'Post-payment processing completed'
    });

  } catch (error) {
    console.error('❌ Post-payment processing error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process post-payment actions'
    });
  }
});



// Helper function to check if product is digital
async function checkDigitalProduct(productId) {
  // This is a simplified check - you might want to store this info in your database
  // or use Shopify product tags/metafields
  const digitalProductTags = ['digital', 'ebook', 'pdf', 'download'];

  try {
    const shopifyApiUrl = process.env.SHOPIFY_API_URL;
    const shopifyAccessToken = process.env.SHOPIFY_ACCESS_TOKEN;

    const response = await axios.get(`${shopifyApiUrl}/admin/api/2023-10/products/${productId}.json`, {
      headers: {
        'X-Shopify-Access-Token': shopifyAccessToken,
        'Content-Type': 'application/json'
      }
    });

    const product = response.data.product;
    const tags = product.tags.toLowerCase().split(',').map(tag => tag.trim());

    const isDigital = digitalProductTags.some(digitalTag =>
      tags.includes(digitalTag)
    );

    return {
      isDigital,
      fileName: isDigital ? `${product.title}.pdf` : null
    };
  } catch (error) {
    console.error('❌ Failed to check digital product:', error);
    return { isDigital: false, fileName: null };
  }
}

// Helper function to generate download link
async function generateDownloadLink(productId, customerEmail) {
  // This is a simplified implementation
  // In a real app, you'd want to:
  // 1. Store files securely (AWS S3, etc.)
  // 2. Generate time-limited signed URLs
  // 3. Track download attempts
  // 4. Implement proper access control

  const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
  const downloadToken = Buffer.from(`${productId}:${customerEmail}:${Date.now()}`).toString('base64');

  return `${baseUrl}/api/downloads/${downloadToken}`;
}

module.exports = router;