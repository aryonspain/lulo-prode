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
        ['1° Grupo A', 'Mejor 3°'],
        ['1° Grupo B', 'Mejor 3°'],
        ['1° Grupo C', 'Mejor 3°'],
        ['1° Grupo D', 'Mejor 3°'],
        ['1° Grupo E', 'Mejor 3°'],
        ['1° Grupo F', 'Mejor 3°'],
        ['1° Grupo G', 'Mejor 3°'],
        ['1° Grupo H', 'Mejor 3°'],
        ['1° Grupo I', '2° Grupo A'],
        ['1° Grupo J', '2° Grupo B'],
        ['1° Grupo K', '2° Grupo C'],
        ['1° Grupo L', '2° Grupo D'],
        ['2° Grupo E', '2° Grupo F'],
        ['2° Grupo G', '2° Grupo H'],
        ['2° Grupo I', '2° Grupo J'],
        ['2° Grupo K', '2° Grupo L']
    ];

    const { data: matches, error } = await supabase.from('matches').select('*').in('id', Array.from({length: 16}, (_, i) => 386 + i)).order('id');
    
    if (error || !matches || matches.length !== 16) {
        console.error("Error fetching matches", error);
        return;
    }

    for (let i = 0; i < 16; i++) {
        await supabase.from('matches').update({
            team_a: llaves16[i][0],
            team_b: llaves16[i][1]
        }).eq('id', matches[i].id);
    }
    console.log("Placeholders updated correctly!");
}
main();
