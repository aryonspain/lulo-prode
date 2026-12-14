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
  'leonelianke': '64512f7b-9937-4b0b-a304-211531f5b6ba',
  'Rober': '8efdffe7-405c-49c2-92f3-e6a6d867f40e',
  'm.jimena.fernandez': 'eb50e73d-44c8-4bf2-8a89-9c898f9af1ee',
  'jfernandezst': '01a85a2f-4405-4c54-80d3-4d0045c030be',
  'achionetti': 'df9a7bec-7510-4679-a0d1-3dad9f2599c4',
  'Javi D': '68e95d2b-e432-4d36-a962-19ecaea04cdc'
};

const predictions = [
  // A = Canada, B = Marruecos
  { user: 'leonelianke', match: 403, a: 1, b: 2, pen: null }, // Canada 1 - Marruecos 2
  { user: 'Rober', match: 403, a: 1, b: 2, pen: null }, // Canada 1 - Marruecos 2
  { user: 'm.jimena.fernandez', match: 403, a: 1, b: 1, pen: 'b' }, // Canada 1 - Marruecos 1 (pasa marruecos)
  { user: 'jfernandezst', match: 403, a: 2, b: 2, pen: 'b' }, // Canada 2 - Marruecos 2 (pasa marruecos)
  { user: 'achionetti', match: 403, a: 1, b: 2, pen: null }, // Canada 1 - Marruecos 2
  { user: 'Javi D', match: 403, a: 1, b: 2, pen: null }, // Canada 1 - Marruecos 2
  { user: 'Lo.', match: 403, a: 1, b: 2, pen: null }, // Canada 1 - Marruecos 2
];

async function run() {
  for (const p of predictions) {
    const user_id = users[p.user];
    const tenant_id = 'tatetimundial';

    await supabase.from('predictions')
      .update({ pred_a: p.a, pred_b: p.b, pred_penalties_winner: p.pen })
      .eq('user_id', user_id)
      .eq('match_id', p.match)
      .eq('tenant_id', tenant_id);

    console.log(`Restored ${p.user} for match ${p.match}`);
  }
}
run();
