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

async function main() {
    const llaves16 = [
        { ta: '2° Grupo A', tb: '2° Grupo B', date: '2026-06-28T16:00:00-03:00', city: 'Los Angeles', stadium: 'Los Angeles Stadium' },
        { ta: '1° Grupo C', tb: '2° Grupo F', date: '2026-06-29T14:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo E', tb: 'Mejor 3°', date: '2026-06-29T17:30:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo F', tb: '2° Grupo C', date: '2026-06-29T22:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '2° Grupo E', tb: '2° Grupo I', date: '2026-06-30T14:00:00-03:00', city: 'Dallas', stadium: 'Dallas Stadium' },
        { ta: '1° Grupo I', tb: 'Mejor 3°', date: '2026-06-30T18:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo A', tb: 'Mejor 3°', date: '2026-06-30T22:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo L', tb: 'Mejor 3°', date: '2026-07-01T13:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo G', tb: 'Mejor 3°', date: '2026-07-01T17:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo D', tb: 'Mejor 3°', date: '2026-07-01T21:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo H', tb: '2° Grupo J', date: '2026-07-02T16:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '2° Grupo K', tb: '2° Grupo L', date: '2026-07-02T20:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo B', tb: 'Mejor 3°', date: '2026-07-03T00:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '2° Grupo D', tb: '2° Grupo G', date: '2026-07-03T15:00:00-03:00', city: 'TBD', stadium: 'TBD' },
        { ta: '1° Grupo J', tb: '2° Grupo H', date: '2026-07-03T19:00:00-03:00', city: 'Miami', stadium: 'Miami Stadium' },
        { ta: '1° Grupo K', tb: 'Mejor 3°', date: '2026-07-03T22:30:00-03:00', city: 'TBD', stadium: 'TBD' }
    ];

    const { data: matches, error } = await supabase.from('matches')
        .select('*')
        .in('id', Array.from({length: 16}, (_, i) => 386 + i))
        .order('id');
    
    if (error || !matches || matches.length !== 16) {
        console.error("Error fetching matches", error);
        return;
    }

    for (let i = 0; i < 16; i++) {
        await supabase.from('matches').update({
            team_a: llaves16[i].ta,
            team_b: llaves16[i].tb,
            match_date: llaves16[i].date,
            city: llaves16[i].city,
            stadium: llaves16[i].stadium
        }).eq('id', matches[i].id);
    }
    console.log("Oficial FIFA placeholders (16avos) updated correctly with dates and venues!");
}
main();
