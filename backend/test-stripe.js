#!/usr/bin/env node

/**
 * Stripe Integration Test Script
 * Run this to verify your Stripe configuration is working
 */

require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function testStripeIntegration() {
  console.log('🧪 Testing Stripe Integration...\n');

  // Test 1: Verify API Key
  console.log('1. Testing API Key...');
  try {
    const account = await stripe.accounts.retrieve();
    console.log(`✅ Connected to Stripe account: ${account.display_name || account.id}`);
    console.log(`   Country: ${account.country}`);
    console.log(`   Currency: ${account.default_currency?.toUpperCase()}`);
  } catch (error) {
    console.log('❌ API Key test failed:', error.message);
    return;
  }

  // Test 2: List Products
  console.log('\n2. Testing Products...');
  try {
    const products = await stripe.products.list({ limit: 5 });
    console.log(`✅ Found ${products.data.length} products`);
    
    if (products.data.length === 0) {
      console.log('⚠️  No products found. You need to create a product in Stripe Dashboard.');
      console.log('   Go to: https://dashboard.stripe.com/products');
    } else {
      products.data.forEach(product => {
        console.log(`   - ${product.name} (${product.id})`);
      });
    }
  } catch (error) {
    console.log('❌ Products test failed:', error.message);
  }

  // Test 3: List Prices
  console.log('\n3. Testing Prices...');
  try {
    const prices = await stripe.prices.list({ limit: 5 });
    console.log(`✅ Found ${prices.data.length} prices`);
    
    if (prices.data.length === 0) {
      console.log('⚠️  No prices found. You need to create prices for your products.');
    } else {
      prices.data.forEach(price => {
        const amount = price.unit_amount ? `$${(price.unit_amount / 100).toFixed(2)}` : 'Free';
        const interval = price.recurring ? ` / ${price.recurring.interval}` : '';
        console.log(`   - ${price.id}: ${amount}${interval}`);
      });
    }
  } catch (error) {
    console.log('❌ Prices test failed:', error.message);
  }

  // Test 4: Create Test Customer
  console.log('\n4. Testing Customer Creation...');
  try {
    const customer = await stripe.customers.create({
      email: 'test@example.com',
      name: 'Test Customer',
      metadata: {
        source: 'test_script'
      }
    });
    console.log(`✅ Created test customer: ${customer.id}`);
    
    // Clean up - delete the test customer
    await stripe.customers.del(customer.id);
    console.log('✅ Cleaned up test customer');
  } catch (error) {
    console.log('❌ Customer creation test failed:', error.message);
  }

  // Test 5: Test Checkout Session Creation
  console.log('\n5. Testing Checkout Session...');
  try {
    const prices = await stripe.prices.list({ limit: 1 });
    
    if (prices.data.length === 0) {
      console.log('⚠️  Skipping checkout test - no prices available');
    } else {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: prices.data[0].id,
            quantity: 1,
          },
        ],
        mode: prices.data[0].recurring ? 'subscription' : 'payment',
        success_url: 'https://example.com/success',
        cancel_url: 'https://example.com/cancel',
        customer_email: 'test@example.com'
      });
      console.log(`✅ Created checkout session: ${session.id}`);
      console.log(`   URL: ${session.url}`);
    }
  } catch (error) {
    console.log('❌ Checkout session test failed:', error.message);
  }

  console.log('\n🎉 Stripe integration test completed!');
  console.log('\n📋 Next Steps:');
  console.log('1. If you see any ❌ errors, check your Stripe configuration');
  console.log('2. Make sure you have at least one product with a price in your Stripe dashboard');
  console.log('3. Copy the price ID to your frontend configuration');
  console.log('4. Start your backend server: npm run dev');
  console.log('5. Test the payment flow in your app');
}

// Run the test
testStripeIntegration().catch(console.error);
