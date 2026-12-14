import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://nicizirdjyesanscxwll.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5pY2l6aXJkanllc2Fuc2N4d2xsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTk0NTI1MCwiZXhwIjoyMDk1NTIxMjUwfQ.zm7mWKODOusnG-W5F1uKBqA7uUNO2QYMeH2XU-Bke8I';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  const email = 'leonelianke@gmail.com';
  
  // 1. Get user id
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single();
    
  if (profileErr) {
    console.error('Error fetching profile:', profileErr);
    return;
  }
  
  const userId = profile.id;
  console.log(`User ID for ${email}: ${userId}`);
  
  // 2. Get match
  const { data: matches, error: matchErr } = await supabase
    .from('matches')
    .select('*')
    .or('and(team_a.ilike.%Inglaterra%,team_b.ilike.%Congo%),and(team_a.ilike.%Congo%,team_b.ilike.%Inglaterra%)');
    
  if (matchErr || matches.length === 0) {
    console.error('Error fetching match or not found:', matchErr);
    return;
  }
  
  const match = matches[0];
  console.log(`Found match: ${match.team_a} vs ${match.team_b} (ID: ${match.id})`);
  
  // 3. Set scores
  let pred_a, pred_b;
  if (match.team_a.includes('Inglaterra')) {
    pred_a = 2;
    pred_b = 1;
  } else {
    pred_a = 1;
    pred_b = 2;
  }
  
  // Get tenant(s) for user
  const { data: userRanking, error: rankErr } = await supabase
    .from('user_ranking')
    .select('tenant_id')
    .eq('user_id', userId);
    
  let tenants = ['lulo'];
  if (userRanking && userRanking.length > 0) {
      tenants = [...new Set(userRanking.map(r => r.tenant_id))];
  }
  
  console.log(`Inserting prediction for tenants:`, tenants);
  
  for (const tenant_id of tenants) {
    const { error: insertErr } = await supabase
      .from('predictions')
      .upsert({
        user_id: userId,
        tenant_id: tenant_id,
        match_id: match.id,
        pred_a: pred_a,
        pred_b: pred_b
      }, { onConflict: 'user_id, match_id, tenant_id' });
      
    if (insertErr) {
      console.error(`Error inserting for tenant ${tenant_id}:`, insertErr);
    } else {
      console.log(`Successfully added prediction: ${match.team_a} ${pred_a} - ${pred_b} ${match.team_b} for tenant ${tenant_id}`);
    }
  }
}

run();
