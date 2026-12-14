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
    const fixes = [
        { id: 388, team_a: 'Alemania|1° Grupo E', team_b: 'Paraguay|Mejor 3° (Grupo D)' },
        { id: 393, team_a: 'Inglaterra|1° Grupo L', team_b: 'RD Congo|Mejor 3° (Grupo K)' },
        { id: 394, team_a: 'Bélgica|1° Grupo G', team_b: 'Senegal|Mejor 3° (Grupo I)' },
        { id: 395, team_a: 'EEUU|1° Grupo D', team_b: 'Bosnia|Mejor 3° (Grupo B)' },
        { id: 398, team_a: 'Suiza|1° Grupo B', team_b: 'Argelia|Mejor 3° (Grupo J)' },
        { id: 401, team_a: 'Colombia|1° Grupo K', team_b: 'Ghana|Mejor 3° (Grupo L)' }
    ];
    
    for (const f of fixes) {
        await supabase.from('matches').update({ team_a: f.team_a, team_b: f.team_b }).eq('id', f.id);
    }
    console.log("Fixed incorrect knockout pairs");
}
main();
