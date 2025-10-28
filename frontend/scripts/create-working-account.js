/**
 * Script to create a fully working test account
 * Handles auth user + profile creation properly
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

async function createAccount() {
  console.log('🔐 Creating test account...\n');

  const testAccount = {
    email: 'test@permitiq.com',
    password: 'Password123!',
    full_name: 'Test User',
    phone: '+1-555-123-4567',
  };

  try {
    // Step 1: Check if user already exists
    const { data: existingUser } = await supabase.auth.admin.listUsers();
    const userExists = existingUser?.users?.find(u => u.email === testAccount.email);

    let userId;

    if (userExists) {
      console.log('ℹ️  User already exists in auth, using existing user');
      userId = userExists.id;
    } else {
      // Step 2: Create auth user
      console.log('Creating auth user...');
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: testAccount.email,
        password: testAccount.password,
        email_confirm: true,
        user_metadata: {
          full_name: testAccount.full_name,
          phone: testAccount.phone,
        },
      });

      if (authError) throw authError;
      userId = authData.user.id;
      console.log('✅ Auth user created');
    }

    // Step 3: Check if profile exists
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (existingProfile) {
      console.log('ℹ️  Profile already exists, updating...');
      // Update existing profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          email: testAccount.email,
          full_name: testAccount.full_name,
          phone: testAccount.phone,
          role: 'admin',
          is_active: true,
        })
        .eq('id', userId);

      if (updateError) throw updateError;
      console.log('✅ Profile updated');
    } else {
      // Create new profile
      console.log('Creating profile...');
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: userId,
            email: testAccount.email,
            full_name: testAccount.full_name,
            phone: testAccount.phone,
            role: 'admin',
            is_active: true,
          },
        ]);

      if (profileError) throw profileError;
      console.log('✅ Profile created');
    }

    console.log('\n🎉 Account ready to use!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:    ', testAccount.email);
    console.log('🔑 Password: ', testAccount.password);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('🌐 Login at: http://localhost:3000/login\n');
    console.log('📝 Important: After login, you MUST set up your company profile');
    console.log('   Go to: http://localhost:3000/dashboard/company\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.details) console.error('Details:', error.details);
    if (error.hint) console.error('Hint:', error.hint);
    process.exit(1);
  }
}

createAccount();
