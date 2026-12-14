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
const supabaseKey = env['SUPABASE_SERVICE_ROLE_KEY']; // Needed to insert bypassing RLS
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    // Delete all non-group matches first to start clean?
    // Let's just list the matches > ID 377
    const { data, error } = await supabase.from('matches').select('*').gt('id', 377).order('id');
    console.log(data);
}
main();
