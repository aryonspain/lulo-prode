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
        // SWAPPING JULY 5 AND JULY 6 FOR THE USER
        { id: 404, match_date: '2026-07-06T21:00:00+00:00' }, // MetLife
        { id: 405, match_date: '2026-07-06T18:00:00+00:00' }, // Azteca
        { id: 406, match_date: '2026-07-05T21:00:00+00:00' }, // Dallas
        { id: 407, match_date: '2026-07-05T18:00:00+00:00' }, // Seattle

        // QUARTERFINALS
        { id: 410, match_date: '2026-07-09T21:00:00+00:00', stadium: 'Gillette Stadium', city: 'Boston' },
        { id: 411, match_date: '2026-07-10T18:00:00+00:00', stadium: 'SoFi Stadium', city: 'Los Angeles' },
        { id: 412, match_date: '2026-07-10T21:00:00+00:00', stadium: 'Hard Rock Stadium', city: 'Miami' },
        { id: 413, match_date: '2026-07-11T21:00:00+00:00', stadium: 'Arrowhead Stadium', city: 'Kansas City' },

        // SEMIFINALS
        { id: 414, match_date: '2026-07-14T21:00:00+00:00', stadium: 'AT&T Stadium', city: 'Dallas' },
        { id: 415, match_date: '2026-07-15T21:00:00+00:00', stadium: 'Mercedes-Benz Stadium', city: 'Atlanta' },

        // 3RD PLACE
        { id: 416, match_date: '2026-07-18T21:00:00+00:00', stadium: 'Hard Rock Stadium', city: 'Miami' },

        // FINAL
        { id: 417, match_date: '2026-07-19T21:00:00+00:00', stadium: 'MetLife Stadium', city: 'Nueva York' }
    ];

    for (const u of updates) {
        const payload = { match_date: u.match_date };
        if (u.stadium) payload.stadium = u.stadium;
        if (u.city) payload.city = u.city;
        await supabase.from('matches').update(payload).eq('id', u.id);
    }
    console.log("Fechas actualizadas correctamente de acá a la final.");
}
run();
