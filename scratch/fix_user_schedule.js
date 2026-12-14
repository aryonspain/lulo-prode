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
        // Domingo 5 de julio
        // 91 - Brasil v Noruega - New York - 17:00hs Arg (UTC-3) -> 20:00:00Z
        { id: 404, match_date: '2026-07-05T20:00:00+00:00', stadium: 'MetLife Stadium', city: 'Nueva York' }, 
        
        // 92 - México v Inglaterra - Azteca - 21:00hs Arg -> 00:00:00Z of July 6th
        { id: 405, match_date: '2026-07-06T00:00:00+00:00', stadium: 'Estadio Azteca', city: 'Ciudad de México' }, 

        // Lunes 6 de julio
        // 93 - Portugal v España - Dallas - 16:00hs Arg -> 19:00:00Z
        { id: 406, match_date: '2026-07-06T19:00:00+00:00', stadium: 'AT&T Stadium', city: 'Dallas' }, 

        // 94 - Bélgica v Estados Unidos - Seattle - 21:00hs Arg -> 00:00:00Z of July 7th
        { id: 407, match_date: '2026-07-07T00:00:00+00:00', stadium: 'Lumen Field', city: 'Seattle' },

        // Martes 7 de julio
        // 95 - Argentina v Egipto - Atlanta - 13:00hs Arg -> 16:00:00Z
        { id: 408, match_date: '2026-07-07T16:00:00+00:00', stadium: 'Mercedes-Benz Stadium', city: 'Atlanta' },

        // 96 - Suiza v Colombia - Vancouver - 16:00hs Arg -> 19:00:00Z
        { id: 409, match_date: '2026-07-07T19:00:00+00:00', stadium: 'BC Place', city: 'Vancouver' }
    ];

    for (const u of updates) {
        await supabase.from('matches').update({ 
            match_date: u.match_date,
            stadium: u.stadium,
            city: u.city
        }).eq('id', u.id);
    }
    console.log("Fechas y horas exactas actualizadas!");
}
run();
