import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

// Cargar variables de entorno
const envFile = fs.readFileSync('.env.local', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
        env[key.trim()] = value.trim();
    }
});

const SUPABASE_URL = env['VITE_SUPABASE_URL'] || env['SUPABASE_URL'];
const SUPABASE_SERVICE_ROLE_KEY = env['SUPABASE_SERVICE_ROLE_KEY'];
const GEMINI_API_KEY = env['GEMINI_API_KEY'];

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !GEMINI_API_KEY) {
    console.error("❌ Faltan variables de entorno");
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const ai = new GoogleGenerativeAI(GEMINI_API_KEY);

async function renovarJugadores() {
    console.log("⏳ Leyendo partidos y previas desde Supabase...");

    const { data: matches, error: matchError } = await supabase
        .from('matches')
        .select('id, team_a, team_b');

    if (matchError) {
        console.error("❌ Error al traer partidos:", matchError.message);
        return;
    }

    const { data: previews, error: prevError } = await supabase
        .from('match_previews')
        .select('match_id');
    
    if (prevError) {
        console.error("❌ Error al traer previas:", prevError.message);
        return;
    }
    
    const previewMatchIds = new Set(previews.map(p => p.match_id));
    const matchesToUpdate = matches.filter(m => previewMatchIds.has(m.id));

    console.log(`⚽ Se actualizarán los jugadores a seguir para ${matchesToUpdate.length} partidos...`);

    const model = ai.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: { responseMimeType: "application/json" }
    });

    for (let i = 0; i < matchesToUpdate.length; i++) {
        const match = matchesToUpdate[i];
        console.log(`🤖 [${i + 1}/${matchesToUpdate.length}] Generando jugador a seguir para: ${match.team_a} vs ${match.team_b}...`);

        const prompt = `
            Actúa como un periodista deportivo experto analizando el Mundial 2026.
            Genera SOLO el apartado de los jugadores a seguir para el partido: ${match.team_a} vs ${match.team_b}.
            
            CRITERIO CLAVE:
            Analiza la "realidad" y el contexto actual de este Mundial 2026 (por ejemplo: si juega Argentina, habla de Messi buscando continuar con su récord de goles en mundiales; si juega Cabo Verde, destaca a su arquero figura; etc). Destaca a los verdaderos referentes actuales de cada selección, basándote en su evolución en este torneo o narrativas épicas.
            
            Debes devolver estrictamente un objeto JSON con el siguiente formato, donde las claves sean el nombre de cada país, y el valor sea el análisis del jugador:
            {
              "${match.team_a.split('|')[0]}": "Nombre del Jugador: Breve frase de por qué es clave en este momento del Mundial.",
              "${match.team_b.split('|')[0]}": "Nombre del Jugador: Breve frase de por qué es clave en este momento del Mundial."
            }
        `;

        try {
            const response = await model.generateContent(prompt);
            const jsonText = response.response.text();
            
            // Intentar parsear para asegurar que el formato es válido antes de subir a DB
            JSON.parse(jsonText);

            const { error: updateError } = await supabase
                .from('match_previews')
                .update({ key_player: jsonText })
                .eq('match_id', match.id);

            if (updateError) {
                console.error(`❌ Error al actualizar match ${match.id}:`, updateError.message);
            } else {
                console.log(`✅ Jugadores actualizados para ${match.team_a} vs ${match.team_b}`);
            }

        } catch (error) {
            console.error(`❌ Falló la generación para el match ${match.id}:`, error);
        }

        // Delay para no saturar la API
        await new Promise(resolve => setTimeout(resolve, 1500));
    }

    console.log("🎉 ¡Proceso finalizado! Todos los jugadores a seguir fueron actualizados.");
}

renovarJugadores();
