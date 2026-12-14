import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envFile = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf-8');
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
  const { data, error } = await supabase.from('matches').select('*').in('id', [410, 411, 412, 413]).order('id');
  if (error) {
    console.error(error);
    return;
  }
  
  for (const match of data) {
    console.log(`Match ${match.id}: ${match.team_a} vs ${match.team_b} | status: ${match.status} | score: ${match.score_a}-${match.score_b}`);
  }
}

main();
