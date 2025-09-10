// Simple authentication test script
// Run this to verify your Supabase authentication setup

const { createClient } = require('@supabase/supabase-js');

// Replace with your actual Supabase credentials
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'your_supabase_url';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your_supabase_anon_key';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testAuthentication() {
  console.log('🧪 Testing Authentication Setup...\n');

  // Test 1: Check Supabase connection
  console.log('1. Testing Supabase connection...');
  try {
    const { data, error } = await supabase.from('users').select('count').limit(1);
    if (error) {
      console.log('❌ Supabase connection failed:', error.message);
      return;
    }
    console.log('✅ Supabase connection successful');
  } catch (error) {
    console.log('❌ Supabase connection failed:', error.message);
    return;
  }

  // Test 2: Test sign up
  console.log('\n2. Testing sign up...');
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  
  try {
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          name: 'Test User',
        },
      },
    });

    if (error) {
      console.log('❌ Sign up failed:', error.message);
    } else {
      console.log('✅ Sign up successful');
      console.log('   User ID:', data.user?.id);
      console.log('   Email confirmed:', !!data.user?.email_confirmed_at);
    }
  } catch (error) {
    console.log('❌ Sign up failed:', error.message);
  }

  // Test 3: Test sign in
  console.log('\n3. Testing sign in...');
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });

    if (error) {
      console.log('❌ Sign in failed:', error.message);
    } else {
      console.log('✅ Sign in successful');
      console.log('   Session created:', !!data.session);
    }
  } catch (error) {
    console.log('❌ Sign in failed:', error.message);
  }

  // Test 4: Test password reset
  console.log('\n4. Testing password reset...');
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(testEmail, {
      redirectTo: 'ancientremedies://auth/reset-password',
    });

    if (error) {
      console.log('❌ Password reset failed:', error.message);
    } else {
      console.log('✅ Password reset email sent');
    }
  } catch (error) {
    console.log('❌ Password reset failed:', error.message);
  }

  // Test 5: Test sign out
  console.log('\n5. Testing sign out...');
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.log('❌ Sign out failed:', error.message);
    } else {
      console.log('✅ Sign out successful');
    }
  } catch (error) {
    console.log('❌ Sign out failed:', error.message);
  }

  console.log('\n🎉 Authentication tests completed!');
  console.log('\n📝 Next steps:');
  console.log('1. Check your email for verification link');
  console.log('2. Verify the user appears in Supabase dashboard');
  console.log('3. Test the authentication flows in your app');
}

// Run the tests
testAuthentication().catch(console.error); 