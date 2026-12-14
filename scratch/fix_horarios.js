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
    const updates = [
        { id: 402, match_date: '2026-07-04T21:00:00Z' }, // 18:00 Arg
        { id: 403, match_date: '2026-07-04T18:00:00Z' }, // 15:00 Arg
        { id: 404, match_date: '2026-07-05T21:00:00Z' }, // 18:00 Arg
        { id: 405, match_date: '2026-07-05T18:00:00Z' }, // 15:00 Arg
        { id: 406, match_date: '2026-07-06T21:00:00Z' }, // 18:00 Arg
        { id: 407, match_date: '2026-07-06T18:00:00Z' }, // 15:00 Arg
        { id: 408, match_date: '2026-07-07T21:00:00Z' }, // 18:00 Arg
        { id: 409, match_date: '2026-07-07T18:00:00Z' }, // 15:00 Arg
    ];
    for (const u of updates) {
        await supabase.from('matches').update({ match_date: u.match_date }).eq('id', u.id);
    }
    console.log("Horarios actualizados");
}
run();
