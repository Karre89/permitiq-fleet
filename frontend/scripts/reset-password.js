/**
 * Script to reset password for test user
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function resetPassword() {
  console.log('🔐 Resetting password for test@permitiq.com...\n');

  try {
    // Get all users
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) throw listError;

    // Find the test user
    const testUser = users.users.find(u => u.email === 'test@permitiq.com');

    if (!testUser) {
      console.error('❌ User test@permitiq.com not found');
      process.exit(1);
    }

    console.log(`Found user: ${testUser.email} (${testUser.id})`);

    // Update the user's password
    const { data, error } = await supabase.auth.admin.updateUserById(
      testUser.id,
      { password: 'Password123!' }
    );

    if (error) throw error;

    console.log('✅ Password reset successfully\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:     test@permitiq.com');
    console.log('🔑 Password:  Password123!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('🌐 Login at: http://localhost:3000/login\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.details) console.error('Details:', error.details);
    process.exit(1);
  }
}

resetPassword();
