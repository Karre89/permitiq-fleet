/**
 * Script to check profile status
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function checkProfile() {
  console.log('🔍 Checking profile for test@permitiq.com...\n');

  try {
    // Get the user
    const { data: users } = await supabase.auth.admin.listUsers();
    const testUser = users.users.find(u => u.email === 'test@permitiq.com');

    if (!testUser) {
      console.error('❌ User not found');
      process.exit(1);
    }

    console.log('✅ User found:', testUser.email);
    console.log('   User ID:', testUser.id);
    console.log('   Email confirmed:', testUser.email_confirmed_at ? 'Yes' : 'No');
    console.log();

    // Check profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', testUser.id)
      .single();

    if (profileError) {
      console.error('❌ Profile query error:', profileError.message);
      console.error('   Code:', profileError.code);
      console.error('   Details:', profileError.details);
      console.error('   Hint:', profileError.hint);
      console.log();

      // Try to get table info
      console.log('📋 Checking profiles table structure...');
      const { data: tableData, error: tableError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);

      if (tableError) {
        console.error('❌ Cannot access profiles table:', tableError.message);
      } else {
        console.log('✅ Profiles table is accessible');
        console.log('   Sample columns:', tableData[0] ? Object.keys(tableData[0]) : 'No data');
      }

      process.exit(1);
    }

    if (!profile) {
      console.log('❌ Profile not found for user');
      console.log('   Creating profile now...');

      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert([{
          id: testUser.id,
          email: testUser.email,
          full_name: testUser.user_metadata?.full_name || 'Test User',
          phone: testUser.user_metadata?.phone || '+1-555-123-4567',
          role: 'admin',
          is_active: true,
        }])
        .select()
        .single();

      if (insertError) {
        console.error('❌ Failed to create profile:', insertError.message);
        process.exit(1);
      }

      console.log('✅ Profile created!');
      console.log(JSON.stringify(newProfile, null, 2));
    } else {
      console.log('✅ Profile found:');
      console.log(JSON.stringify(profile, null, 2));
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

checkProfile();
