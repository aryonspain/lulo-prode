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

const supabaseUrl = env['VITE_SUPABASE_URL'];
const supabaseKey = env['VITE_SUPABASE_ANON_KEY'];
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  const { data, error } = await supabase.from('matches').select('*');
  if (error) console.error(error);
  // Just print the first 2 matches and any unique columns
  if (data && data.length > 0) {
     const keys = Object.keys(data[0]);
     console.log("COLUMNS:", keys);
     console.log("SAMPLES:", JSON.stringify(data.slice(0, 3), null, 2));
     
     const allTeamsA = data.map(m => m.team_a);
     console.log("All team_a:", allTeamsA);
  }
}

main();
