import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  const { data, error } = await supabase.from('matches').select('*').order('id', { ascending: false }).limit(20);
  if (error) {
    console.error(error);
  } else {
    console.log(data.map(m => `${m.id}: ${m.team_a} vs ${m.team_b}`).reverse().join('\n'));
  }
}
main();
