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
    { id: 414, team_a: 'Francia|Clasificado', team_b: 'España|Clasificado' },
    { id: 415, team_a: 'Inglaterra|Clasificado', team_b: 'Argentina|Clasificado' },
    { id: 416, team_a: 'Francia|Perdedor Semi 1', team_b: 'Inglaterra|Perdedor Semi 2' },
    { id: 417, team_a: 'España|Ganador Semi 1', team_b: 'Argentina|Ganador Semi 2' }
  ];

  for (const update of updates) {
    const { error } = await supabase
      .from('matches')
      .update({ team_a: update.team_a, team_b: update.team_b })
      .eq('id', update.id);
    
    if (error) {
      console.error(`Error updating match ${update.id}:`, error);
    } else {
      console.log(`Successfully updated match ${update.id}`);
    }
  }
}

run();
