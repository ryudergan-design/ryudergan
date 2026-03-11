const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function check() {
  console.log('--- TICKETS ---');
  const { data: tickets, error: tError } = await supabase
    .from('tickets')
    .select('*, organizations(slug)');
  
  if (tError) console.error(tError);
  else console.log(JSON.stringify(tickets, null, 2));

  console.log('\n--- ADMIN PROFILE ---');
  const { data: profiles, error: pError } = await supabase
    .from('user_profiles')
    .select('*, organizations(slug)');
  
  if (pError) console.error(pError);
  else console.log(JSON.stringify(profiles, null, 2));
  
  // Try to find the user by email if possible via auth.admin
  console.log('\n--- AUTH USER ---');
  const { data: { users }, error: uError } = await supabase.auth.admin.listUsers();
  if (uError) console.error(uError);
  else {
    const adminUser = users.find(u => u.email === 'admin@i9chamados.com');
    console.log(JSON.stringify(adminUser, null, 2));
  }
}

check();
