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

const WORLD_CUP_GROUPS = [
    { name: 'Grupo A', teams: ['México', 'Sudáfrica', 'Corea del Sur', 'Chequia'] },
    { name: 'Grupo B', teams: ['Canadá', 'Bosnia', 'Catar', 'Suiza'] },
    { name: 'Grupo C', teams: ['Brasil', 'Marruecos', 'Haití', 'Escocia'] },
    { name: 'Grupo D', teams: ['EEUU', 'Paraguay', 'Australia', 'Turquía'] },
    { name: 'Grupo E', teams: ['Alemania', 'Curazao', 'Costa de Marfil', 'Ecuador'] },
    { name: 'Grupo F', teams: ['Países Bajos', 'Japón', 'Suecia', 'Túnez'] },
    { name: 'Grupo G', teams: ['Bélgica', 'Egipto', 'Irán', 'Nueva Zelanda'] },
    { name: 'Grupo H', teams: ['España', 'Cabo Verde', 'Arabia Saudita', 'Uruguay'] },
    { name: 'Grupo I', teams: ['Francia', 'Senegal', 'Irak', 'Noruega'] },
    { name: 'Grupo J', teams: ['Argentina', 'Argelia', 'Austria', 'Jordania'] },
    { name: 'Grupo K', teams: ['Portugal', 'RD Congo', 'Uzbekistán', 'Colombia'] },
    { name: 'Grupo L', teams: ['Inglaterra', 'Croacia', 'Ghana', 'Panamá'] }
];

async function main() {
    const { data: matches, error } = await supabase.from('matches').select('*').order('id');
    if (error) throw error;

    const calculateStandings = () => {
        const standings = {};
        WORLD_CUP_GROUPS.forEach(g => { standings[g.name] = g.teams.map(t => ({ name: t, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 })); });
        matches.forEach(m => {
            if (m.status !== 'final') return;
            let gName = null, ta = null, tb = null;
            for (const g of WORLD_CUP_GROUPS) {
                ta = standings[g.name].find(t => t.name === m.team_a);
                tb = standings[g.name].find(t => t.name === m.team_b);
                if (ta && tb) { gName = g.name; break; }
            }
            if (!gName) return;
            ta.j++; tb.j++; ta.gf += m.score_a; ta.gc += m.score_b; tb.gf += m.score_b; tb.gc += m.score_a;
            if (m.score_a > m.score_b) { ta.g++; ta.pts += 3; tb.p++; }
            else if (m.score_a < m.score_b) { tb.g++; tb.pts += 3; ta.p++; }
            else { ta.e++; ta.pts++; tb.e++; tb.pts++; }
            ta.dg = ta.gf - ta.gc; tb.dg = tb.gf - tb.gc;
        });
        Object.keys(standings).forEach(k => standings[k].sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf));
        return standings;
    };

    const standings = calculateStandings();
    const primeros = [];
    const segundos = [];
    const terceros = [];

    const allGroupMatches = matches.filter(m => m.id <= 385);
    const isGroupStageFinished = allGroupMatches.length > 0 && allGroupMatches.every(m => m.status === 'final');

    Object.keys(standings).forEach(groupName => {
        const teams = standings[groupName];
        if (teams.length < 4) return;
        const t1 = teams[0];
        const t2 = teams[1];
        const t3 = teams[2];
        primeros.push({ ...t1, group: groupName });
        segundos.push({ ...t2, group: groupName });
        terceros.push({ ...t3, group: groupName });
    });

    terceros.sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);
    const mejoresTerceros = terceros.slice(0, 8);

    const matches16 = matches.filter(m => m.id >= 386 && m.id <= 401);
    
    // Original template placeholders (before fixes) to map from:
    const template16 = [
        { id: 386, ta: '2° Grupo A', tb: '2° Grupo B' },
        { id: 387, ta: '1° Grupo C', tb: '2° Grupo F' },
        { id: 388, ta: '1° Grupo E', tb: 'Mejor 3°' },
        { id: 389, ta: '1° Grupo F', tb: '2° Grupo C' },
        { id: 390, ta: '2° Grupo E', tb: '2° Grupo I' },
        { id: 391, ta: '1° Grupo I', tb: 'Mejor 3°' },
        { id: 392, ta: '1° Grupo A', tb: 'Mejor 3°' },
        { id: 393, ta: '1° Grupo L', tb: 'Mejor 3°' },
        { id: 394, ta: '1° Grupo G', tb: 'Mejor 3°' },
        { id: 395, ta: '1° Grupo D', tb: 'Mejor 3°' },
        { id: 396, ta: '1° Grupo H', tb: '2° Grupo J' },
        { id: 397, ta: '2° Grupo K', tb: '2° Grupo L' },
        { id: 398, ta: '1° Grupo B', tb: 'Mejor 3°' },
        { id: 399, ta: '2° Grupo D', tb: '2° Grupo G' },
        { id: 400, ta: '1° Grupo J', tb: '2° Grupo H' },
        { id: 401, ta: '1° Grupo K', tb: 'Mejor 3°' }
    ];

    const thirdSlots = [];
    template16.forEach(match => {
        if (match.ta.includes('Mejor 3°')) thirdSlots.push(match.tb.split('1° Grupo ')[1].trim());
        else if (match.tb.includes('Mejor 3°')) thirdSlots.push(match.ta.split('1° Grupo ')[1].trim());
    });

    console.log("Third slots (opponents):", thirdSlots);
    console.log("Mejores terceros (groups):", mejoresTerceros.map(t => t.group.replace('Grupo ', '')));

    let assignedThirds = mejoresTerceros;
    if (isGroupStageFinished && thirdSlots.length === mejoresTerceros.length) {
        const assignment = [];
        const used = new Array(mejoresTerceros.length).fill(false);
        const backtrack = (slotIndex) => {
            if (slotIndex === thirdSlots.length) return true;
            const slotOpponent = thirdSlots[slotIndex];
            for (let i = 0; i < mejoresTerceros.length; i++) {
                if (!used[i]) {
                    const thirdLetter = mejoresTerceros[i].group.replace('Grupo ', '').trim();
                    if (thirdLetter !== slotOpponent) {
                        used[i] = true;
                        assignment.push(mejoresTerceros[i]);
                        if (backtrack(slotIndex + 1)) return true;
                        assignment.pop();
                        used[i] = false;
                    }
                }
            }
            return false;
        };
        if (backtrack(0)) {
            assignedThirds = assignment;
            console.log("Found valid assignment for 3rds!");
        } else {
            console.log("FAILED to find assignment for 3rds!");
        }
    }

    let thirdIndex = 0;
    const getTeamString = (placeholder) => {
        if (placeholder.includes('1° Grupo')) {
            const letter = placeholder.split(' ')[2];
            const groupName = `Grupo ${letter}`;
            const team = primeros.find(t => t.group === groupName);
            return team ? `${team.name}` : placeholder;
        }
        if (placeholder.includes('2° Grupo')) {
            const letter = placeholder.split(' ')[2];
            const groupName = `Grupo ${letter}`;
            const team = segundos.find(t => t.group === groupName);
            return team ? `${team.name}` : placeholder;
        }
        if (placeholder.includes('Mejor 3°')) {
            if (!isGroupStageFinished) return placeholder;
            const team = assignedThirds[thirdIndex++];
            return team ? `${team.name}` : placeholder;
        }
        return placeholder;
    };

    console.log("\n---- RESULTADOS SIMULADOS DE 16AVOS ----");
    for (const match of template16) {
        const teamA = getTeamString(match.ta);
        const teamB = getTeamString(match.tb);
        console.log(`${match.id}: ${teamA} vs ${teamB}`);
    }
}
main();
