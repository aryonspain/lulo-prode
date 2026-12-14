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

const KNOCKOUT_DEPENDENCIES = {
    402: { a: 388, b: 391 }, 403: { a: 386, b: 389 }, 404: { a: 397, b: 396 }, 405: { a: 395, b: 394 },
    406: { a: 387, b: 390 }, 407: { a: 392, b: 393 }, 408: { a: 400, b: 399 }, 409: { a: 398, b: 401 },
    410: { a: 402, b: 403 }, 411: { a: 404, b: 405 }, 412: { a: 406, b: 407 }, 413: { a: 408, b: 409 }
};

const getWinner = (m) => {
    if (!m || m.status !== 'final') return null;
    let winner = null;
    if (m.score_a > m.score_b) winner = m.team_a;
    else if (m.score_b > m.score_a) winner = m.team_b;
    else if (m.penalties_winner === 'a') winner = m.team_a;
    else if (m.penalties_winner === 'b') winner = m.team_b;
    
    if (winner) {
        return `${winner.split('|')[0].trim()}|Clasificado`;
    }
    return null;
};

async function main() {
    const { data: matches, error } = await supabase.from('matches').select('*').order('id');
    if (error) {
        console.error(error);
        return;
    }

    const matchesMap = {};
    matches.forEach(m => matchesMap[m.id] = m);

    const updates = [];

    // Resolve Octavos (402-409) and Cuartos (410-413)
    for (let id = 402; id <= 413; id++) {
        const deps = KNOCKOUT_DEPENDENCIES[id];
        const matchA = matchesMap[deps.a];
        const matchB = matchesMap[deps.b];
        
        const winnerA = getWinner(matchA);
        const winnerB = getWinner(matchB);
        
        if (winnerA && winnerB) {
            // Check if current team_a and team_b match
            const currentMatch = matchesMap[id];
            if (currentMatch.team_a !== winnerA || currentMatch.team_b !== winnerB) {
                console.log(`Updating match ${id}: ${currentMatch.team_a} vs ${currentMatch.team_b} -> ${winnerA} vs ${winnerB}`);
                updates.push({
                    id: id,
                    team_a: winnerA,
                    team_b: winnerB
                });
                
                // Also update our map so dependent matches can get the right string 
                // (Though getWinner splits by '|', so it's fine)
                matchesMap[id].team_a = winnerA;
                matchesMap[id].team_b = winnerB;
            }
        }
    }

    for (const u of updates) {
        await supabase.from('matches').update({ team_a: u.team_a, team_b: u.team_b }).eq('id', u.id);
    }
    console.log("Done updating matches.");
}
main();
