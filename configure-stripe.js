#!/usr/bin/env node

/**
 * Stripe Configuration Helper
 * This script helps you configure your Stripe keys in the project
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function configureStripe() {
  console.log('🔧 Stripe Configuration Helper\n');
  console.log('This will help you configure your Stripe keys for testing.\n');

  // Get Stripe keys
  const publishableKey = await question('Enter your Stripe Publishable Key (pk_test_...): ');
  const secretKey = await question('Enter your Stripe Secret Key (sk_test_...): ');
  const priceId = await question('Enter your Price ID (price_...): ');

  // Validate keys
  if (!publishableKey.startsWith('pk_test_')) {
    console.log('❌ Publishable key should start with pk_test_');
    process.exit(1);
  }

  if (!secretKey.startsWith('sk_test_')) {
    console.log('❌ Secret key should start with sk_test_');
    process.exit(1);
  }

  if (!priceId.startsWith('price_')) {
    console.log('❌ Price ID should start with price_');
    process.exit(1);
  }

  console.log('\n📝 Updating configuration files...\n');

  // Update backend .env
  const backendEnvPath = path.join(__dirname, 'backend', '.env');
  let backendEnvContent = '';
  
  if (fs.existsSync(backendEnvPath)) {
    backendEnvContent = fs.readFileSync(backendEnvPath, 'utf8');
  }

  // Update or add Stripe keys
  const envLines = backendEnvContent.split('\n');
  const updatedEnvLines = [];
  let foundStripeSecret = false;
  let foundStripePublishable = false;

  for (const line of envLines) {
    if (line.startsWith('STRIPE_SECRET_KEY=')) {
      updatedEnvLines.push(`STRIPE_SECRET_KEY=${secretKey}`);
      foundStripeSecret = true;
    } else if (line.startsWith('STRIPE_PUBLISHABLE_KEY=')) {
      updatedEnvLines.push(`STRIPE_PUBLISHABLE_KEY=${publishableKey}`);
      foundStripePublishable = true;
    } else {
      updatedEnvLines.push(line);
    }
  }

  if (!foundStripeSecret) {
    updatedEnvLines.push(`STRIPE_SECRET_KEY=${secretKey}`);
  }
  if (!foundStripePublishable) {
    updatedEnvLines.push(`STRIPE_PUBLISHABLE_KEY=${publishableKey}`);
  }

  // Add other required env vars if not present
  const requiredVars = [
    'PORT=3001',
    'NODE_ENV=development',
    'ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081,http://localhost:8082'
  ];

  for (const varLine of requiredVars) {
    const varName = varLine.split('=')[0];
    if (!updatedEnvLines.some(line => line.startsWith(varName + '='))) {
      updatedEnvLines.push(varLine);
    }
  }

  fs.writeFileSync(backendEnvPath, updatedEnvLines.join('\n'));
  console.log('✅ Updated backend/.env');

  // Update frontend stripe config
  const frontendConfigPath = path.join(__dirname, 'frontend', 'constants', 'stripe.ts');
  let frontendConfig = fs.readFileSync(frontendConfigPath, 'utf8');

  // Replace the keys
  frontendConfig = frontendConfig.replace(
    /publishableKey: '[^']*'/,
    `publishableKey: '${publishableKey}'`
  );

  frontendConfig = frontendConfig.replace(
    /demoMode: true/,
    'demoMode: false'
  );

  frontendConfig = frontendConfig.replace(
    /premium_monthly: '[^']*'/,
    `premium_monthly: '${priceId}'`
  );

  fs.writeFileSync(frontendConfigPath, frontendConfig);
  console.log('✅ Updated frontend/constants/stripe.ts');

  console.log('\n🎉 Configuration complete!\n');
  console.log('Next steps:');
  console.log('1. cd backend && npm run test:stripe');
  console.log('2. cd backend && npm run dev');
  console.log('3. cd frontend && npm start');
  console.log('4. Test payment flow in the app');

  rl.close();
}

configureStripe().catch(console.error);
