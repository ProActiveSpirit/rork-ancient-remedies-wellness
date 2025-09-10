// Simple Stripe test
console.log('🧪 Testing Stripe loading...');

const testStripe = async () => {
  try {
    console.log('Environment check:');
    console.log('- typeof window:', typeof window);
    console.log('- window exists:', typeof window !== 'undefined');
    
    if (typeof window !== 'undefined') {
      console.log('🌐 Web environment detected');
      
      // Try to load Stripe
      const { loadStripe } = await import('@stripe/stripe-js');
      console.log('📦 loadStripe imported:', typeof loadStripe);
      
      const stripe = await loadStripe('pk_test_51RiHI1HDSOYLuDqVOcL8D3fBayicsqv5gLMcvEKYKNwlzjZWsg7W1wwH14I4ypBJYvTD9BKDH3ss0y5XeSFyKY4Q0046SuexsZ');
      console.log('✅ Stripe loaded:', !!stripe);
      console.log('🔧 Stripe object:', stripe);
      
      if (stripe) {
        console.log('🎉 SUCCESS: Stripe is working!');
      } else {
        console.log('❌ FAILED: Stripe is null');
      }
    } else {
      console.log('📱 React Native environment detected');
    }
  } catch (error) {
    console.error('❌ Error testing Stripe:', error);
  }
};

// Run the test
testStripe();
