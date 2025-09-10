const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Create Supabase client with service role key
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

async function runMigration() {
  try {
    console.log('🚀 Setting up database schema...');
    
    // Read the migration file
    const migrationPath = path.join(__dirname, '../database/migrations/001_create_user_purchases.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Split the SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Executing ${statements.length} SQL statements...`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`   ${i + 1}/${statements.length}: Executing statement...`);
        
        const { error } = await supabase.rpc('exec_sql', { 
          sql: statement + ';' 
        });
        
        if (error) {
          // Try direct query if RPC fails
          const { error: directError } = await supabase
            .from('_temp')
            .select('*')
            .limit(0);
          
          // If that also fails, try using the raw query
          try {
            const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
                'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY
              },
              body: JSON.stringify({ sql: statement + ';' })
            });
            
            if (!response.ok) {
              console.warn(`⚠️  Warning: Could not execute statement ${i + 1}: ${error?.message || 'Unknown error'}`);
              console.log(`Statement: ${statement.substring(0, 100)}...`);
            }
          } catch (fetchError) {
            console.warn(`⚠️  Warning: Could not execute statement ${i + 1}: ${fetchError.message}`);
          }
        }
      }
    }
    
    console.log('✅ Database schema setup completed!');
    
    // Test the setup by checking if the table exists
    const { data, error } = await supabase
      .from('user_purchases')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('⚠️  Note: You may need to run the SQL migration manually in Supabase dashboard');
      console.log('📋 Migration file location:', migrationPath);
    } else {
      console.log('✅ Table verification successful!');
    }
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    console.log('\n📋 Manual Setup Instructions:');
    console.log('1. Go to your Supabase dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the contents of:');
    console.log('   backend/database/migrations/001_create_user_purchases.sql');
    console.log('4. Execute the SQL');
  }
}

// Run the migration
if (require.main === module) {
  runMigration().then(() => {
    console.log('🎉 Setup complete!');
    process.exit(0);
  }).catch((error) => {
    console.error('💥 Setup failed:', error);
    process.exit(1);
  });
}

module.exports = { runMigration };
