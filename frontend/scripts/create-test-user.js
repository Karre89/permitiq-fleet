/**
 * Script to create a test user account
 * Run with: node scripts/create-test-user.js
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestUser() {
  console.log('🔐 Creating test user account...\n');

  // Generate unique email with timestamp
  const timestamp = Date.now();

  const testUser = {
    email: `test${timestamp}@permitiq.com`,
    password: 'TestPass123!',
    full_name: 'Test User',
    phone: '+1-555-123-4567',
  };

  try {
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: testUser.email,
      password: testUser.password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        full_name: testUser.full_name,
        phone: testUser.phone,
      },
    });

    if (authError) throw authError;

    console.log('✅ User created in Supabase Auth');
    console.log(`   User ID: ${authData.user.id}`);

    // Create profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          email: testUser.email,
          full_name: testUser.full_name,
          phone: testUser.phone,
          role: 'admin',
          is_active: true,
        },
      ]);

    if (profileError) throw profileError;

    console.log('✅ Profile created in database\n');

    console.log('🎉 Test user created successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:    ', testUser.email);
    console.log('🔑 Password: ', testUser.password);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('🌐 Login at: http://localhost:3000/login\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating user:', error.message);
    process.exit(1);
  }
}

createTestUser();
