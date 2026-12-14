import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const envFile = fs.readFileSync('.env.local', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) {
    env[key.trim()] = value.trim();
  }
});

const supabaseUrl = env['SUPABASE_URL'];
const supabaseKey = env['SUPABASE_SERVICE_ROLE_KEY']; 
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    const { data: matches, error } = await supabase.from('matches').select('*').in('id', Array.from({length: 16}, (_, i) => 386 + i)).order('id');
    console.log(matches.map(m => `${m.id}: ${m.team_a} vs ${m.team_b}`));
}
main();
