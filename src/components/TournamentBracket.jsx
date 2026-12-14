import React from 'react';
import { APP_CONFIG } from '../config';

const TEAM_FLAGS = {
    'México': 'mx', 'Sudáfrica': 'za', 'Corea del Sur': 'kr', 'Chequia': 'cz',
    'Canadá': 'ca', 'Bosnia': 'ba', 'Catar': 'qa', 'Suiza': 'ch',
    'Brasil': 'br', 'Marruecos': 'ma', 'Haití': 'ht', 'Escocia': 'gb-sct',
    'EEUU': 'us', 'Paraguay': 'py', 'Australia': 'au', 'Turquía': 'tr',
    'Alemania': 'de', 'Curazao': 'cw', 'Costa de Marfil': 'ci', 'Ecuador': 'ec',
    'Países Bajos': 'nl', 'Japón': 'jp', 'Suecia': 'se', 'Túnez': 'tn',
    'Bélgica': 'be', 'Egipto': 'eg', 'Irán': 'ir', 'Nueva Zelanda': 'nz',
    'España': 'es', 'Cabo Verde': 'cv', 'Arabia Saudita': 'sa', 'Uruguay': 'uy',
    'Francia': 'fr', 'Senegal': 'sn', 'Irak': 'iq', 'Noruega': 'no',
    'Argentina': 'ar', 'Argelia': 'dz', 'Austria': 'at', 'Jordania': 'jo',
    'Portugal': 'pt', 'RD Congo': 'cd', 'Uzbekistán': 'uz', 'Colombia': 'co',
    'Inglaterra': 'gb-eng', 'Croacia': 'hr', 'Ghana': 'gh', 'Panamá': 'pa'
};

const renderFlag = (teamName) => {
    const code = TEAM_FLAGS[teamName];
    return code ? <img src={`https://flagcdn.com/w20/${code}.png`} alt={teamName} className="w-5 h-[14px] object-cover rounded-sm border border-black/10 shrink-0 inline-block" /> : <div className="w-5 h-[14px] bg-black/10 rounded-sm border border-black/10 shrink-0 inline-block" />;
};

const parseTeam = (teamStr) => {
    if (!teamStr) return { name: '', detail: '' };
    if (!teamStr.includes('|') && (teamStr.includes('Ganador') || teamStr.includes('Perdedor'))) {
        return { name: '', detail: teamStr };
    }
    const parts = teamStr.split('|');
    return { name: parts[0].trim(), detail: parts[1] ? parts[1].trim() : '' };
};

const BracketNode = ({ 
    x, y, 
    match, 
    labelTop = '', 
    labelBottom = '', 
    autoTeamA = null, 
    autoTeamB = null,
    isCenter = false
}) => {
    const w = isCenter ? 160 : 130;
    const h = 44;

    let tA = match ? parseTeam(match.team_a) : { name: '', detail: '' };
    let tB = match ? parseTeam(match.team_b) : { name: '', detail: '' };

    if (autoTeamA) tA = parseTeam(autoTeamA);
    if (autoTeamB) tB = parseTeam(autoTeamB);

    const isFinal = match?.status === 'final';
    let winner = null;
    if (isFinal) {
        if (match.score_a > match.score_b) winner = 'a';
        else if (match.score_b > match.score_a) winner = 'b';
        else if (match.penalties_winner === 'a' || match.penalties_winner === 'b') winner = match.penalties_winner;
    }

    return (
        <g transform={`translate(${x}, ${y})`}>
            {/* Box */}
            <rect width={w} height={h} rx="4" fill="#ffffff" stroke={isCenter ? "#b45309" : "#d1d5db"} strokeWidth={isCenter ? "1.5" : "1"} />
            
            {/* Divider */}
            <line x1="0" y1={h/2} x2={w} y2={h/2} stroke="#f3f4f6" strokeWidth="1" />

            {/* Team A */}
            <foreignObject x="2" y="2" width={w - 4} height={h/2 - 2}>
                <div className={`w-full h-full flex items-center justify-between px-1.5 ${winner === 'a' ? 'font-black text-gray-900 bg-amber-50/50' : 'font-semibold text-gray-700'}`}>
                    <div className="flex items-center gap-1.5 truncate">
                        {renderFlag(tA.name)}
                        <span className="text-[10px] tracking-tight truncate uppercase mt-[1px]">{tA.name || <span className="text-gray-400 font-normal lowercase">{labelTop || tA.detail}</span>}</span>
                    </div>
                    <span className={`text-[11px] font-black shrink-0 ${isFinal && match.penalties_winner === 'a' ? 'ml-1' : 'w-4 text-center'}`}>
                        {isFinal ? (match.penalties_winner === 'a' ? `${match.score_a} (P)` : match.score_a) : '-'}
                    </span>
                </div>
            </foreignObject>

            {/* Team B */}
            <foreignObject x="2" y={h/2} width={w - 4} height={h/2 - 2}>
                <div className={`w-full h-full flex items-center justify-between px-1.5 ${winner === 'b' ? 'font-black text-gray-900 bg-amber-50/50' : 'font-semibold text-gray-700'}`}>
                    <div className="flex items-center gap-1.5 truncate">
                        {renderFlag(tB.name)}
                        <span className="text-[10px] tracking-tight truncate uppercase mt-[1px]">{tB.name || <span className="text-gray-400 font-normal lowercase">{labelBottom || tB.detail}</span>}</span>
                    </div>
                    <span className={`text-[11px] font-black shrink-0 ${isFinal && match.penalties_winner === 'b' ? 'ml-1' : 'w-4 text-center'}`}>
                        {isFinal ? (match.penalties_winner === 'b' ? `${match.score_b} (P)` : match.score_b) : '-'}
                    </span>
                </div>
            </foreignObject>
        </g>
    );
};

const Connector = ({ x1, y1, x2, y2, color = '#cbd5e1' }) => {
    // Draws a line from (x1, y1) to (x2, y2) with a vertical drop/rise in the middle
    const midX = (x1 + x2) / 2;
    return (
        <path 
            d={`M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`} 
            fill="none" 
            stroke={color} 
            strokeWidth="1.5" 
        />
    );
};

export default function TournamentBracket({ matches, getDynamicTeam }) {
    if (!matches || matches.length === 0) return null;

    const findMatch = (id) => matches.find(m => m.id === id);

    const getWinner = (m) => {
        if (!m || m.status !== 'final') return null;
        const tA = getDynamicTeam ? getDynamicTeam(m.id, 'a') : m.team_a;
        const tB = getDynamicTeam ? getDynamicTeam(m.id, 'b') : m.team_b;
        if (m.score_a > m.score_b) return tA;
        if (m.score_b > m.score_a) return tB;
        if (m.penalties_winner === 'a') return tA;
        if (m.penalties_winner === 'b') return tB;
        return null;
    };

    // Widths and spacing
    const nodeW = 130;
    const nodeH = 44;
    const gapX = 30; // Horizontal gap between columns
    
    // Y spacing
    const ySpacing16 = 56;
    
    // Calculate Y positions for Left Side (8 matches)
    const left16Y = Array.from({length: 8}, (_, i) => i * ySpacing16 + 20);
    const left8Y = Array.from({length: 4}, (_, i) => (left16Y[i*2] + left16Y[i*2+1]) / 2);
    const left4Y = Array.from({length: 2}, (_, i) => (left8Y[i*2] + left8Y[i*2+1]) / 2);
    const left2Y = [(left4Y[0] + left4Y[1]) / 2];

    // Total height based on 16avos
    const totalHeight = left16Y[7] + nodeH + 40;

    // Calculate X positions
    const col0 = 20;
    const col1 = col0 + nodeW + gapX;
    const col2 = col1 + nodeW + gapX;
    const col3 = col2 + nodeW + gapX;
    const colCenter = col3 + nodeW + gapX + 20; // Extra padding for center
    const centerW = 160;
    const col4 = colCenter + centerW + gapX + 20;
    const col5 = col4 + nodeW + gapX;
    const col6 = col5 + nodeW + gapX;
    const col7 = col6 + nodeW + gapX;
    
    const totalWidth = col7 + nodeW + 20;

    // Mappings Left
    const m16L = [388, 391, 386, 389, 397, 396, 395, 394].map(findMatch);
    const m8L = [402, 403, 404, 405].map(findMatch);
    const m4L = [410, 411].map(findMatch);
    const m2L = [414].map(findMatch);

    // Mappings Right
    const m16R = [387, 390, 392, 393, 400, 399, 398, 401].map(findMatch);
    const m8R = [406, 407, 408, 409].map(findMatch);
    const m4R = [412, 413].map(findMatch);
    const m2R = [415].map(findMatch);

    const mFinal = findMatch(417);

    // Render Connectors Helper
    const renderConnectors = (sourceY, targetY, sourceColX, targetColX, isRightSide) => {
        return sourceY.map((y, i) => {
            const nextIdx = Math.floor(i / 2);
            const ty = targetY[nextIdx];
            // x1 is right edge of source (or left edge if right side)
            const x1 = isRightSide ? sourceColX : sourceColX + nodeW;
            const x2 = isRightSide ? targetColX + nodeW : targetColX;
            return <Connector key={`${x1}-${y}-${i}`} x1={x1} y1={y + nodeH/2} x2={x2} y2={ty + nodeH/2} />;
        });
    };

    return (
        <div className="w-full overflow-x-auto overflow-y-hidden bg-[#050b14] rounded-3xl shadow-inner border border-blue-900/30 relative">
            
            {/* Background Graphic Design mimicking reference image */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {/* Radial gradients for the red and blue glow areas */}
                <div className="absolute -top-[20%] right-[5%] w-[800px] h-[800px] bg-[#750e16] rounded-full mix-blend-screen blur-[100px] opacity-80"></div>
                <div className="absolute -bottom-[20%] right-[15%] w-[600px] h-[600px] bg-[#99111b] rounded-full mix-blend-screen blur-[120px] opacity-70"></div>
                <div className="absolute top-1/3 -left-[10%] w-[600px] h-[600px] bg-[#0c1e54] rounded-full mix-blend-screen blur-[120px] opacity-90"></div>
                
                {/* Concentric rings to mimic the graphic texture */}
                <div className="absolute -top-[10%] -right-[5%] w-[1200px] h-[1200px] rounded-full border-[2px] border-white/5"></div>
                <div className="absolute -top-[5%] -right-[0%] w-[1000px] h-[1000px] rounded-full border-[4px] border-white/5"></div>
                <div className="absolute top-[0%] right-[5%] w-[800px] h-[800px] rounded-full border-[6px] border-white/10"></div>
                <div className="absolute top-[5%] right-[10%] w-[600px] h-[600px] rounded-full border-[8px] border-white/10"></div>
                <div className="absolute top-[10%] right-[15%] w-[400px] h-[400px] rounded-full border-[10px] border-white/10"></div>
                
                {/* Fine grain overlay */}
                <div className="absolute inset-0 opacity-10 mix-blend-overlay" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '4px 4px' }} />
            </div>

            <div style={{ minWidth: totalWidth, height: totalHeight }} className="relative mx-auto">
                <svg width="100%" height="100%" className="absolute inset-0 z-0">
                    {/* LEFT CONNECTORS */}
                    {renderConnectors(left16Y, left8Y, col0, col1, false)}
                    {renderConnectors(left8Y, left4Y, col1, col2, false)}
                    {renderConnectors(left4Y, left2Y, col2, col3, false)}
                    <Connector x1={col3 + nodeW} y1={left2Y[0] + nodeH/2} x2={colCenter} y2={left2Y[0] + nodeH/2} />

                    {/* RIGHT CONNECTORS */}
                    {renderConnectors(left16Y, left8Y, col7, col6, true)}
                    {renderConnectors(left8Y, left4Y, col6, col5, true)}
                    {renderConnectors(left4Y, left2Y, col5, col4, true)}
                    <Connector x1={col4} y1={left2Y[0] + nodeH/2} x2={colCenter + centerW} y2={left2Y[0] + nodeH/2} />
                </svg>

                <svg width="100%" height="100%" className="absolute inset-0 z-10">
                    
                    {/* LEFT BRACKET */}
                    {m16L.map((m, i) => <BracketNode key={`16L-${i}`} x={col0} y={left16Y[i]} match={m} />)}
                    {m8L.map((m, i) => <BracketNode key={`8L-${i}`} x={col1} y={left8Y[i]} match={m} autoTeamA={getWinner(m16L[i*2])} autoTeamB={getWinner(m16L[i*2+1])} labelTop={`16avos ${i*2+1}`} labelBottom={`16avos ${i*2+2}`} />)}
                    {m4L.map((m, i) => <BracketNode key={`4L-${i}`} x={col2} y={left4Y[i]} match={m} autoTeamA={getWinner(m8L[i*2])} autoTeamB={getWinner(m8L[i*2+1])} labelTop={`Octavos ${i*2+1}`} labelBottom={`Octavos ${i*2+2}`} />)}
                    {m2L.map((m, i) => <BracketNode key={`2L-${i}`} x={col3} y={left2Y[i]} match={m} autoTeamA={getWinner(m4L[0])} autoTeamB={getWinner(m4L[1])} labelTop={`Cuartos 1`} labelBottom={`Cuartos 2`} />)}

                    {/* RIGHT BRACKET */}
                    {m16R.map((m, i) => <BracketNode key={`16R-${i}`} x={col7} y={left16Y[i]} match={m} />)}
                    {m8R.map((m, i) => <BracketNode key={`8R-${i}`} x={col6} y={left8Y[i]} match={m} autoTeamA={getWinner(m16R[i*2])} autoTeamB={getWinner(m16R[i*2+1])} labelTop={`16avos ${i*2+9}`} labelBottom={`16avos ${i*2+10}`} />)}
                    {m4R.map((m, i) => <BracketNode key={`4R-${i}`} x={col5} y={left4Y[i]} match={m} autoTeamA={getWinner(m8R[i*2])} autoTeamB={getWinner(m8R[i*2+1])} labelTop={`Octavos ${i*2+3}`} labelBottom={`Octavos ${i*2+4}`} />)}
                    {m2R.map((m, i) => <BracketNode key={`2R-${i}`} x={col4} y={left2Y[i]} match={m} autoTeamA={getWinner(m4R[0])} autoTeamB={getWinner(m4R[1])} labelTop={`Cuartos 3`} labelBottom={`Cuartos 4`} />)}

                    {/* CENTER (FINAL) */}
                    <BracketNode x={colCenter} y={left2Y[0]} match={mFinal} autoTeamA={getWinner(m2L[0])} autoTeamB={getWinner(m2R[0])} labelTop={`Semi 1`} labelBottom={`Semi 2`} isCenter={true} />
                    
                    {/* CENTER GRAPHICS - HTML OVERLAY */}
                    <foreignObject x={colCenter} y={20} width={centerW} height={totalHeight - 40}>
                        <div className="w-full h-full flex flex-col justify-between items-center py-4 pointer-events-none">
                            <div className="flex flex-col items-center">
                            </div>

                            {/* User's preferred image */}
                            <img src="/logo26.jpg" alt="World Cup 2026 Logo" className="h-[220px] object-contain drop-shadow-[0_0_30px_rgba(255,215,0,0.4)]" onError={(e) => { e.target.src = '/trophy.svg'; }} />

                            <div className="flex flex-col items-center mt-auto">
                                <div className="bg-white/95 px-4 py-2.5 rounded-2xl shadow-xl flex items-center justify-center border border-white/20 backdrop-blur-sm">
                                    <img src={APP_CONFIG.logo} alt="App Logo" className="h-10 object-contain rounded-lg" />
                                </div>
                            </div>
                        </div>
                    </foreignObject>

                    {/* COLUMN LABELS (Header) */}
                    <foreignObject x={0} y={0} width={totalWidth} height={20}>
                        <div className="w-full h-full flex text-[9px] font-black uppercase tracking-widest text-white/50 pt-1 pointer-events-none">
                            <div style={{ position: 'absolute', left: col0, width: nodeW, textAlign: 'center' }}>16avos</div>
                            <div style={{ position: 'absolute', left: col1, width: nodeW, textAlign: 'center' }}>Octavos</div>
                            <div style={{ position: 'absolute', left: col2, width: nodeW, textAlign: 'center' }}>Cuartos</div>
                            <div style={{ position: 'absolute', left: col3, width: nodeW, textAlign: 'center' }}>Semis</div>
                            
                            <div style={{ position: 'absolute', left: col4, width: nodeW, textAlign: 'center' }}>Semis</div>
                            <div style={{ position: 'absolute', left: col5, width: nodeW, textAlign: 'center' }}>Cuartos</div>
                            <div style={{ position: 'absolute', left: col6, width: nodeW, textAlign: 'center' }}>Octavos</div>
                            <div style={{ position: 'absolute', left: col7, width: nodeW, textAlign: 'center' }}>16avos</div>
                        </div>
                    </foreignObject>
                </svg>
            </div>
        </div>
    );
}
