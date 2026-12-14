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
    // Definir los 32 partidos de eliminación directa
    const matchesToInsert = [];

    // 16avos (16 partidos)
    const llaves16 = [
        ['1° Grupo A', 'Mejor 3°'],
        ['2° Grupo B', '2° Grupo C'],
        ['1° Grupo D', 'Mejor 3°'],
        ['2° Grupo E', '2° Grupo F'],
        ['1° Grupo G', 'Mejor 3°'],
        ['2° Grupo H', '2° Grupo I'],
        ['1° Grupo J', 'Mejor 3°'],
        ['2° Grupo K', '2° Grupo L'],
        ['1° Grupo B', 'Mejor 3°'],
        ['2° Grupo A', '2° Grupo D'],
        ['1° Grupo E', 'Mejor 3°'],
        ['2° Grupo C', '2° Grupo F'],
        ['1° Grupo H', 'Mejor 3°'],
        ['1° Grupo I', 'Mejor 3°'],
        ['1° Grupo K', 'Mejor 3°'],
        ['1° Grupo L', '2° Grupo G']
    ];

    let matchDate = new Date('2026-06-28T18:00:00Z');
    
    // We have existing matches 378 to 385, let's delete them to avoid a mess.
    // Wait, let's just delete them and re-insert all 32. 
    console.log("Deleting existing dummy knockouts...");
    await supabase.from('matches').delete().gt('id', 377);

    for (let i = 0; i < 16; i++) {
        matchesToInsert.push({
            team_a: llaves16[i][0],
            team_b: llaves16[i][1],
            match_date: new Date(matchDate.getTime() + i * 4 * 3600000).toISOString(),
            status: 'pending',
            stadium: 'TBD',
            city: 'TBD'
        });
    }

    // Octavos (8 partidos)
    for (let i = 0; i < 8; i++) {
        matchesToInsert.push({
            team_a: `Ganador Llave ${i * 2 + 1}`,
            team_b: `Ganador Llave ${i * 2 + 2}`,
            match_date: new Date(matchDate.getTime() + (16 + i) * 12 * 3600000).toISOString(),
            status: 'pending'
        });
    }

    // Cuartos (4 partidos)
    for (let i = 0; i < 4; i++) {
        matchesToInsert.push({
            team_a: `Ganador Octavos ${i * 2 + 1}`,
            team_b: `Ganador Octavos ${i * 2 + 2}`,
            match_date: new Date(matchDate.getTime() + (24 + i) * 24 * 3600000).toISOString(),
            status: 'pending'
        });
    }

    // Semis (2 partidos)
    for (let i = 0; i < 2; i++) {
        matchesToInsert.push({
            team_a: `Ganador Cuartos ${i * 2 + 1}`,
            team_b: `Ganador Cuartos ${i * 2 + 2}`,
            match_date: new Date(matchDate.getTime() + (28 + i) * 24 * 3600000).toISOString(),
            status: 'pending'
        });
    }

    // Tercer puesto
    matchesToInsert.push({
        team_a: 'Perdedor Semi 1',
        team_b: 'Perdedor Semi 2',
        match_date: new Date(matchDate.getTime() + 32 * 24 * 3600000).toISOString(),
        status: 'pending'
    });

    // Final
    matchesToInsert.push({
        team_a: 'Ganador Semi 1',
        team_b: 'Ganador Semi 2',
        match_date: new Date(matchDate.getTime() + 33 * 24 * 3600000).toISOString(),
        status: 'pending'
    });

    const { data, error } = await supabase.from('matches').insert(matchesToInsert).select('id, team_a');
    if (error) {
        console.error("Error inserting matches:", error);
    } else {
        console.log("Successfully inserted 32 matches!");
        const phaseMap = {};
        const getMatchPhase = (ta) => {
            if (ta.includes('1° Grupo') || ta.includes('2° Grupo') || ta.includes('Mejor 3°')) return '16avos';
            if (ta.includes('Ganador Llave')) return 'octavos';
            if (ta.includes('Ganador Octavos')) return 'cuartos';
            if (ta.includes('Ganador Cuartos')) return 'semis';
            if (ta.includes('Ganador Semi') || ta.includes('Perdedor Semi')) return 'final';
            return 'grupos';
        };
        data.forEach(m => phaseMap[m.id] = getMatchPhase(m.team_a));
        fs.writeFileSync('new_phase_map.json', JSON.stringify(phaseMap, null, 2));
        console.log("new_phase_map.json created.");
    }
}
main();
