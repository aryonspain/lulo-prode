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
        // ID 404 currently has Portugal vs España (Match 93). Should be Dallas, Lunes 6 Jul, 16:00hs Arg
        { id: 404, match_date: '2026-07-06T19:00:00+00:00', stadium: 'AT&T Stadium', city: 'Dallas' },
        
        // ID 405 currently has EEUU vs Belgica (Match 94). Should be Seattle, Lunes 6 Jul, 21:00hs Arg
        { id: 405, match_date: '2026-07-07T00:00:00+00:00', stadium: 'Lumen Field', city: 'Seattle' },

        // ID 406 currently has Brasil vs Noruega (Match 91). Should be MetLife, Domingo 5 Jul, 17:00hs Arg
        { id: 406, match_date: '2026-07-05T20:00:00+00:00', stadium: 'MetLife Stadium', city: 'Nueva York' },
        
        // ID 407 currently has Mexico vs Inglaterra (Match 92). Should be Azteca, Domingo 5 Jul, 21:00hs Arg
        { id: 407, match_date: '2026-07-06T00:00:00+00:00', stadium: 'Estadio Azteca', city: 'Ciudad de México' },
    ];

    for (const u of updates) {
        await supabase.from('matches').update({ 
            match_date: u.match_date,
            stadium: u.stadium,
            city: u.city
        }).eq('id', u.id);
    }
    console.log("¡Ids 404-407 corregidos cruzando los estadios/fechas con los equipos!");
}
run();
