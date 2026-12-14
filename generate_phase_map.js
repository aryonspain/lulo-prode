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

const supabaseUrl = env['VITE_SUPABASE_URL'];
const supabaseKey = env['VITE_SUPABASE_ANON_KEY'];
const supabase = createClient(supabaseUrl, supabaseKey);

const getMatchPhase = (match) => {
    const ta = match.team_a;
    if (ta.includes('1° Grupo') || ta.includes('2° Grupo') || ta.includes('Mejor 3°')) return '16avos';
    if (ta.includes('Ganador Llave')) return 'octavos';
    if (ta.includes('Ganador Octavos')) return 'cuartos';
    if (ta.includes('Ganador Cuartos')) return 'semis';
    if (ta.includes('Ganador Semi') || ta.includes('Perdedor Semi')) return 'final';
    return 'grupos';
};

async function main() {
  const { data, error } = await supabase.from('matches').select('id, team_a, match_date').order('id', { ascending: true });
  if (error) console.error(error);
  
  if (data && data.length > 0) {
     const phaseMap = {};
     data.forEach(m => {
        const phase = getMatchPhase(m);
        phaseMap[m.id] = phase;
     });
     
     fs.writeFileSync('phase_map.json', JSON.stringify(phaseMap, null, 2));
     console.log("Phase map generated.");
  }
}

main();
