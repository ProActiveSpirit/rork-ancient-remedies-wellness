// Debug script to test payment flow
// Run this to check if your configuration is correct

const STRIPE_CONFIG = {
  publishableKey: 'pk_test_your_stripe_publishable_key_here',
  demoMode: false,
  apiBaseUrl: 'http://localhost:3001/api',
  priceIds: {
    premium_monthly: 'price_premium_monthly',
  },
};

console.log('🔍 Debugging Payment Configuration...\n');

console.log('1. Stripe Config:');
console.log('   - Publishable Key:', STRIPE_CONFIG.publishableKey);
console.log('   - Demo Mode:', STRIPE_CONFIG.demoMode);
console.log('   - API Base URL:', STRIPE_CONFIG.apiBaseUrl);
console.log('   - Price ID:', STRIPE_CONFIG.priceIds.premium_monthly);

console.log('\n2. Checking for demo mode conditions:');
const hasPlaceholderKey = STRIPE_CONFIG.publishableKey.includes('your_stripe_publishable_key_here');
console.log('   - Has placeholder key:', hasPlaceholderKey);
console.log('   - Demo mode enabled:', STRIPE_CONFIG.demoMode);
console.log('   - Will use demo mode:', STRIPE_CONFIG.demoMode || hasPlaceholderKey);

console.log('\n3. Expected behavior:');
if (STRIPE_CONFIG.demoMode || hasPlaceholderKey) {
  console.log('   ❌ PROBLEM: App will use demo mode');
  console.log('   ❌ Payment will be simulated, not real');
  console.log('   ❌ No redirect to Stripe checkout');
} else {
  console.log('   ✅ App will use real Stripe');
  console.log('   ✅ Payment will redirect to Stripe checkout');
  console.log('   ✅ Real payment processing');
}

console.log('\n4. To fix:');
console.log('   1. Replace publishableKey with your real Stripe key');
console.log('   2. Replace priceId with your real price ID');
console.log('   3. Make sure backend is running on port 3001');
console.log('   4. Test the payment flow');

console.log('\n5. Test backend connection:');
console.log('   curl http://localhost:3001/health');
console.log('   Should return: {"status":"OK",...}');

console.log('\n6. Test Stripe endpoint:');
console.log('   curl http://localhost:3001/api/stripe/products');
console.log('   Should return your Stripe products');
