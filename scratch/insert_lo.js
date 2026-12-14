import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const envFile = fs.readFileSync('.env.local', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) env[key.trim()] = value.trim();
});

const supabase = createClient(env['SUPABASE_URL'], env['SUPABASE_SERVICE_ROLE_KEY']);

const users = {
  'Lo.': '54081974-949a-4912-9485-ac51b761767d'
};

const predictions = [
  // A = Canada, B = Marruecos
  { user: 'Lo.', match: 403, a: 1, b: 2, pen: null }, // Canada 1 - Marruecos 2
  // A = Paraguay, B = Francia
  { user: 'Lo.', match: 402, a: 1, b: 3, pen: null }, // Paraguay 1 - Francia 3
];

async function run() {
  for (const p of predictions) {
    const user_id = users[p.user];
    const tenant_id = 'tatetimundial';

    // Upsert equivalent logic
    const { data: existing } = await supabase.from('predictions')
      .select('id')
      .eq('user_id', user_id)
      .eq('match_id', p.match)
      .eq('tenant_id', tenant_id)
      .single();

    if (existing) {
      await supabase.from('predictions')
        .update({ pred_a: p.a, pred_b: p.b, pred_penalties_winner: p.pen })
        .eq('id', existing.id);
      console.log(`Updated ${p.user} for match ${p.match}`);
    } else {
      await supabase.from('predictions')
        .insert({
          user_id,
          match_id: p.match,
          tenant_id,
          pred_a: p.a,
          pred_b: p.b,
          pred_penalties_winner: p.pen
        });
      console.log(`Inserted ${p.user} for match ${p.match}`);
    }
  }
}
run();
