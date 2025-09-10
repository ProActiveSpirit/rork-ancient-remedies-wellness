const { createClient } = require('@supabase/supabase-js');

// Ensure dotenv is loaded
require('dotenv').config();

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️  Supabase environment variables not set. Supabase client will not be initialized.');
  module.exports = { supabase: null };
} else {
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  module.exports = { supabase };
} 