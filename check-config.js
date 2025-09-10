#!/usr/bin/env node

/**
 * Configuration Checker
 * Run this to verify your Stripe setup is correct
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Checking Stripe Configuration...\n');

// Check frontend config
const frontendConfigPath = path.join(__dirname, 'frontend', 'constants', 'stripe.ts');
if (fs.existsSync(frontendConfigPath)) {
  const config = fs.readFileSync(frontendConfigPath, 'utf8');
  
  console.log('📱 Frontend Configuration:');
  
  // Check publishable key
  const pubKeyMatch = config.match(/publishableKey: '([^']+)'/);
  const pubKey = pubKeyMatch ? pubKeyMatch[1] : 'not found';
  console.log(`   Publishable Key: ${pubKey}`);
  
  if (pubKey.includes('your_stripe_publishable_key_here')) {
    console.log('   ❌ PROBLEM: Using placeholder key');
  } else if (pubKey.startsWith('pk_test_')) {
    console.log('   ✅ Valid test key');
  } else if (pubKey.startsWith('pk_live_')) {
    console.log('   ⚠️  Live key detected');
  } else {
    console.log('   ❌ Invalid key format');
  }
  
  // Check demo mode
  const demoMatch = config.match(/demoMode: (true|false)/);
  const demoMode = demoMatch ? demoMatch[1] === 'true' : true;
  console.log(`   Demo Mode: ${demoMode}`);
  
  if (demoMode) {
    console.log('   ❌ PROBLEM: Demo mode is enabled');
  } else {
    console.log('   ✅ Demo mode disabled');
  }
  
  // Check price ID
  const priceMatch = config.match(/premium_monthly: '([^']+)'/);
  const priceId = priceMatch ? priceMatch[1] : 'not found';
  console.log(`   Price ID: ${priceId}`);
  
  if (priceId.includes('price_premium_monthly')) {
    console.log('   ❌ PROBLEM: Using placeholder price ID');
  } else if (priceId.startsWith('price_')) {
    console.log('   ✅ Valid price ID');
  } else {
    console.log('   ❌ Invalid price ID format');
  }
} else {
  console.log('❌ Frontend config file not found');
}

console.log('\n🖥️  Backend Configuration:');

// Check backend .env
const backendEnvPath = path.join(__dirname, 'backend', '.env');
if (fs.existsSync(backendEnvPath)) {
  const envContent = fs.readFileSync(backendEnvPath, 'utf8');
  
  // Check secret key
  const secretMatch = envContent.match(/STRIPE_SECRET_KEY=(.+)/);
  const secretKey = secretMatch ? secretMatch[1].trim() : 'not found';
  console.log(`   Secret Key: ${secretKey.substring(0, 20)}...`);
  
  if (secretKey.includes('your_secret_key_here')) {
    console.log('   ❌ PROBLEM: Using placeholder secret key');
  } else if (secretKey.startsWith('sk_test_')) {
    console.log('   ✅ Valid test secret key');
  } else if (secretKey.startsWith('sk_live_')) {
    console.log('   ⚠️  Live secret key detected');
  } else {
    console.log('   ❌ Invalid secret key format');
  }
  
  // Check port
  const portMatch = envContent.match(/PORT=(.+)/);
  const port = portMatch ? portMatch[1].trim() : '3001';
  console.log(`   Port: ${port}`);
  
} else {
  console.log('   ❌ Backend .env file not found');
  console.log('   📝 Create backend/.env with your Stripe keys');
}

console.log('\n🎯 Quick Fix Steps:');
console.log('1. Get your keys from: https://dashboard.stripe.com/apikeys');
console.log('2. Create a product: https://dashboard.stripe.com/products');
console.log('3. Run: node configure-stripe.js');
console.log('4. Or manually update the config files');

console.log('\n🧪 Test Commands:');
console.log('cd backend && npm run test:stripe  # Test backend');
console.log('cd backend && npm run dev         # Start backend');
console.log('cd frontend && npm start          # Start frontend');
