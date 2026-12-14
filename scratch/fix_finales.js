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
const supabaseKey = env['SUPABASE_SERVICE_ROLE_KEY']; 
const supabase = createClient(supabaseUrl, supabaseKey);

async function updateFinales() {
    const updates = [
        { 
            id: 414, 
            team_a: 'Ganador Cuartos 1', 
            team_b: 'Ganador Cuartos 2', 
            match_date: '2026-07-14T20:00:00Z', 
            stadium: 'AT&T Stadium', 
            city: 'Dallas' 
        },
        { 
            id: 415, 
            team_a: 'Ganador Cuartos 3', 
            team_b: 'Ganador Cuartos 4', 
            match_date: '2026-07-15T20:00:00Z', 
            stadium: 'Mercedes-Benz Stadium', 
            city: 'Atlanta' 
        },
        { 
            id: 416, 
            team_a: 'Perdedor Semi 1', 
            team_b: 'Perdedor Semi 2', 
            match_date: '2026-07-18T20:00:00Z', 
            stadium: 'Hard Rock Stadium', 
            city: 'Miami' 
        },
        { 
            id: 417, 
            team_a: 'Ganador Semi 1', 
            team_b: 'Ganador Semi 2', 
            match_date: '2026-07-19T20:00:00Z', 
            stadium: 'MetLife Stadium', 
            city: 'Nueva York / Nueva Jersey' 
        }
    ];

    for (const u of updates) {
        await supabase.from('matches').update({ 
            team_a: u.team_a, 
            team_b: u.team_b,
            match_date: u.match_date, 
            stadium: u.stadium, 
            city: u.city 
        }).eq('id', u.id);
    }
    console.log("Semis, Tercer Puesto y Final actualizados exitosamente!");
}

updateFinales();
