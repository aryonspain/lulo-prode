import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("❌ Error: Faltan configurar variables de entorno");
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const previas = [
    {
        match_id: 416,
        history_notes: "El clásico del Canal de la Mancha define el tercer puesto. Francia llega herida tras ceder su corona, mientras Inglaterra busca un premio consuelo tras otra decepción en semifinales.",
        key_player: "Kylian Mbappé (Francia) y Jude Bellingham (Inglaterra). El delantero galo querrá despedirse con goles, mientras el mediocampista inglés buscará cerrar un gran torneo comandando el medio.",
        tenant_tips: {
            lulo: "Para pasar el mal trago de no llegar a la final, un Americano bien equilibrado. Ni muy fuerte, ni muy suave, justo para un partido de domingo.",
            tatetimundial: "Prepará una buena merienda con masitas. Este partido suele ser más tranquilo y es ideal para que los chicos merienden mirando fútbol sin tanta tensión."
        },
        barista_tip: "Para pasar el mal trago de no llegar a la final, un Americano bien equilibrado. Ni muy fuerte, ni muy suave, justo para un partido de domingo."
    },
    {
        match_id: 417,
        history_notes: "¡La Final del Mundo! La Furia Roja, con su fútbol total y juvenil, desafía a una Argentina que busca la gloria eterna en un duelo que promete ser épico.",
        key_player: "Lamine Yamal (España) y Lionel Messi (Argentina). El presente y futuro contra la leyenda absoluta. El desparpajo del joven maravilla frente a la magia intacta del 10.",
        tenant_tips: {
            lulo: "¡Para la Gran Final, tiramos la casa por la ventana! Pedite un Flat White de especialidad con doble shot de espresso para tener los ojos bien abiertos los 90 (o 120) minutos.",
            tatetimundial: "¡Atención mamis! Escóndanse los floreros y pongan almohadones en el piso, porque en esta final se va a saltar y gritar un montón. ¡Que sea una fiesta!"
        },
        barista_tip: "¡Para la Gran Final, tiramos la casa por la ventana! Pedite un Flat White de especialidad con doble shot de espresso para tener los ojos bien abiertos los 90 (o 120) minutos."
    }
];

async function insertPrevias() {
    for (const previewData of previas) {
        const { error: upsertError } = await supabase
            .from('match_previews')
            .upsert(previewData, { onConflict: 'match_id' });

        if (upsertError) {
            console.error(`❌ Error al guardar previa del match ${previewData.match_id}:`, upsertError.message);
        } else {
            console.log(`✅ Previa guardada para el match ${previewData.match_id}`);
        }
    }
}

insertPrevias();
