import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const envFile = fs.readFileSync('.env.local', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) env[key.trim()] = value.trim();
});
const supabase = createClient(env['SUPABASE_URL'], env['SUPABASE_SERVICE_ROLE_KEY']);

async function updateDates() {
    // 8vos dates
    const updates = [
        { id: 402, match_date: '2026-07-04T10:00:00Z', stadium: 'Lincoln Financial Field', city: 'Filadelfia' },
        { id: 403, match_date: '2026-07-04T14:00:00Z', stadium: 'NRG Stadium', city: 'Houston' },
        { id: 404, match_date: '2026-07-05T10:00:00Z', stadium: 'MetLife Stadium', city: 'Nueva York' },
        { id: 405, match_date: '2026-07-05T14:00:00Z', stadium: 'Estadio Azteca', city: 'Ciudad de México' },
        { id: 406, match_date: '2026-07-06T10:00:00Z', stadium: 'AT&T Stadium', city: 'Dallas' },
        { id: 407, match_date: '2026-07-06T14:00:00Z', stadium: 'Lumen Field', city: 'Seattle' },
        { id: 408, match_date: '2026-07-07T10:00:00Z', stadium: 'Mercedes-Benz Stadium', city: 'Atlanta' },
        { id: 409, match_date: '2026-07-07T14:00:00Z', stadium: 'BC Place', city: 'Vancouver' },
    ];
    for (const u of updates) {
        await supabase.from('matches').update({ match_date: u.match_date, stadium: u.stadium, city: u.city }).eq('id', u.id);
    }
    console.log("8vos dates/venues updated");
}
updateDates();
