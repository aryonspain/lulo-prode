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
  const { data: matches, error } = await supabase
    .from('matches')
    .select('*')
    .order('id', { ascending: false })
    .limit(10);

  if (error) {
    console.error(error);
  } else {
    console.log(matches);
  }
}
run();
