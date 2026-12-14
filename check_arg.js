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
    const { data: matches, error } = await supabase.from('matches').select('*').order('id');
    const problem = matches.filter(m => m.team_a.includes('Argentina') || m.team_b.includes('Argentina') || m.team_a.includes('Cabo Verde') || m.team_b.includes('Cabo Verde'));
    console.log(problem.map(m => `${m.id}: ${m.team_a} vs ${m.team_b} (${m.status})`));
}
main();
