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

async function updateCuartos() {
    const updates = [
        { 
            id: 410, 
            team_a: 'Ganador Octavos 1', 
            team_b: 'Ganador Octavos 2', 
            match_date: '2026-07-09T20:00:00Z', 
            stadium: 'Gillette Stadium', 
            city: 'Boston' 
        },
        { 
            id: 411, 
            team_a: 'Ganador Octavos 5', 
            team_b: 'Ganador Octavos 6', 
            match_date: '2026-07-10T22:00:00Z', 
            stadium: 'SoFi Stadium', 
            city: 'Los Angeles' 
        },
        { 
            id: 412, 
            team_a: 'Ganador Octavos 3', 
            team_b: 'Ganador Octavos 4', 
            match_date: '2026-07-11T20:00:00Z', 
            stadium: 'Hard Rock Stadium', 
            city: 'Miami' 
        },
        { 
            id: 413, 
            team_a: 'Ganador Octavos 7', 
            team_b: 'Ganador Octavos 8', 
            match_date: '2026-07-11T23:00:00Z', 
            stadium: 'Arrowhead Stadium', 
            city: 'Kansas City' 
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
    console.log("Cuartos de final dates/venues and cruces updated successfully!");
}

updateCuartos();
