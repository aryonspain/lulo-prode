import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Leemos las credenciales desde las variables de entorno de forma segura
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Líneas de debug temporal
console.log("🔍 [DEBUG] Verificando variables cargadas:");
console.log("- SUPABASE_URL:", process.env.SUPABASE_URL ? "✅ Ok" : "❌ VACÍO");
console.log("- SUPABASE_SERVICE_ROLE_KEY:", process.env.SUPABASE_SERVICE_ROLE_KEY ? "✅ Ok" : "❌ VACÍO");
console.log("- GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "✅ Ok" : "❌ VACÍO");

// Validación inicial de seguridad antes de arrancar
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !GEMINI_API_KEY) {
    console.error("❌ Error: Faltan configurar variables de entorno en el archivo .env");
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const ai = new GoogleGenerativeAI(GEMINI_API_KEY);

async function precargarTodasLasPrevias() {
    console.log("⏳ Leyendo partidos desde Supabase...");

    const { data: matches, error: matchError } = await supabase
        .from('matches')
        .select('id, team_a, team_b')
        .gte('id', 416)
        .lte('id', 417);

    if (matchError) {
        console.error("❌ Error al traer partidos:", matchError.message);
        return;
    }

    console.log(`⚽ Se encontraron ${matches.length} partidos. Iniciando generación con IA...`);

    const model = ai.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: { responseMimeType: "application/json" }
    });

    for (let i = 0; i < matches.length; i++) {
        const match = matches[i];
        console.log(`🤖 [${i + 1}/${matches.length}] Generando previa para: ${match.team_a} vs ${match.team_b}...`);

        const prompt = `
            Actúa como un periodista deportivo experto y sommelier de café para la cafetería "Lulo Café de Especialidad".
            Genera una previa futbolística creativa e ingeniosa para el partido: ${match.team_a} vs ${match.team_b}.
            
            Debes devolver estrictamente un objeto JSON con el siguiente formato:
            {
              "history_notes": "Un comentario corto (máximo 2 oraciones) sobre el historial de estos equipos o cómo llegan al partido (teniendo en cuenta la fase de grupos), usando jerga futbolera atractiva.",
              "key_player": "Nombre de un jugador por cada equipo real destacado actual y una mini frase de por qué seguirlos (tene en cuenta su evolucion en este mundial).",
              "tenant_tips": {
                "lulo": "Una recomendación de café de Lulo Café que combine con la vibra del partido (ej: 'Un Espresso de origen Colombia bien intenso' o 'Un Cold Brew refrescante').",
                "tatetimundial": "Un consejo gracioso de maestra de jardín maternal relacionado con el clima del partido (ej: 'Tené la mamadera lista que este partido arranca con todo', 'Aprovechá la siesta de los peques para gritar los goles despacito')."
              }
            }
        `;

        try {
            const response = await model.generateContent(prompt);
            const jsonText = response.response.text();
            const previewData = JSON.parse(jsonText);

            const { error: upsertError } = await supabase
                .from('match_previews')
                .upsert({
                    match_id: match.id,
                    history_notes: previewData.history_notes,
                    key_player: previewData.key_player,
                    tenant_tips: previewData.tenant_tips,
                    barista_tip: previewData.tenant_tips?.lulo || "Disfrutá este partidazo con un buen filtrado origen Colombia de la casa. ☕"
                }, { onConflict: 'match_id' });

            if (upsertError) {
                console.error(`❌ Error al guardar previa del match ${match.id}:`, upsertError.message);
            } else {
                console.log(`✅ Previa guardada para ${match.team_a} vs ${match.team_b}`);
            }

        } catch (error) {
            console.error(`❌ Falló la generación para el match ${match.id}:`, error);
        }

        // Delay de cortesía de 1 segundo por cuotas
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log("🎉 ¡Proceso finalizado! Todas las previas fueron cargadas en Supabase.");
}

precargarTodasLasPrevias();