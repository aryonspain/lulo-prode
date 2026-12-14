import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const envFile = fs.readFileSync('.env.local', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) env[key.trim()] = value.trim();
});

const supabase = createClient(env['SUPABASE_URL'], env['SUPABASE_SERVICE_ROLE_KEY']);

async function run() {
    const { data: user, error: errUser } = await supabase.from('profiles').select('*').eq('email', 'leonelianke@gmail.com');
    if (errUser || user.length === 0) { console.log('user not found'); return; }
    
    console.log('User:', user[0]);
    const userId = user[0].id;
    
    const { data: rank, error: errRank } = await supabase.from('user_ranking')
        .select('*')
        .eq('user_id', userId)
        .eq('tenant_id', 'tatetimundial');
        
    console.log('Ranking:', rank);
}
run();
