import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read from .env
const envFile = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf-8');
const extractValue = (key) => {
    const regex = new RegExp(`${key}\\s*=\\s*['"](.*?)['"]`);
    const match = envFile.match(regex);
    return match ? match[1] : null;
};

const supabaseUrl = extractValue('SUPABASE_URL');
const supabaseKey = extractValue('SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(supabaseUrl, supabaseKey);

const previews = [
  {
    "match_id": 410,
    "history_notes": "La revancha de Qatar 2022. Francia busca seguir reinando con su potencia física frente a un Marruecos que es un bloque defensivo durísimo y sueña con hacer historia nuevamente.",
    "key_player": "Mbappé (Francia) imparable con espacios vs. Hakimi (Marruecos) que conoce a su amigo Kylian mejor que nadie.",
    "tenant_tips": {
      "lulo": "Un Espresso doble bien intenso, para estar a la altura de este choque de potencias.",
      "tatetimundial": "Preparen los juguetitos porque este partido va a necesitar mucha paciencia de los peques."
    },
    "barista_tip": "Un Espresso doble bien intenso, para estar a la altura de este choque de potencias."
  },
  {
    "match_id": 411,
    "history_notes": "El toque frenético contra la última bala de la Generación Dorada. España enamora con su verticalidad asombrosa, mientras Bélgica llega silenciosa pero peligrosa a cuartos.",
    "key_player": "Lamine Yamal (España) pura frescura vs. Kevin De Bruyne (Bélgica) el arquitecto que necesita una jugada para romper el partido.",
    "tenant_tips": {
      "lulo": "Un Cold Brew refrescante para acompañar el ritmo frenético de Lamine Yamal y Nico Williams.",
      "tatetimundial": "Aprovechá la siesta para ver este partidazo tranquilo, ¡mucho toque y velocidad!"
    },
    "barista_tip": "Un Cold Brew refrescante para acompañar el ritmo frenético de Lamine Yamal y Nico Williams."
  },
  {
    "match_id": 412,
    "history_notes": "El androide amenaza el sueño inglés. Noruega plasmó su talento y busca dar el batacazo ante una Inglaterra que carga con la presión de todo un país.",
    "key_player": "Erling Haaland (Noruega) el terror del área vs. Jude Bellingham (Inglaterra) el motor anímico del equipo.",
    "tenant_tips": {
      "lulo": "Un Flat White cremoso, ideal para calmar los nervios si el androide empieza a acercarse al área.",
      "tatetimundial": "¡Tené la mamadera lista que este partido arranca con todo y no te da respiro!"
    },
    "barista_tip": "Un Flat White cremoso, ideal para calmar los nervios si el androide empieza a acercarse al área."
  },
  {
    "match_id": 413,
    "history_notes": "El Campeón del Mundo ante el verdugo de los grandes. La Scaloneta defiende la corona ante un relojito suizo experto en llevar a las potencias a la desesperación.",
    "key_player": "Lionel Messi (Argentina) frotando la lámpara vs. Granit Xhaka (Suiza) el mediocampista que no te deja jugar tranquilo.",
    "tenant_tips": {
      "lulo": "Un buen filtrado origen Colombia, para saborear cada minuto mientras esperamos la magia del 10.",
      "tatetimundial": "Prepará los crayones para que los chicos pinten mientras sufrimos un ratito con los suizos."
    },
    "barista_tip": "Un buen filtrado origen Colombia, para saborear cada minuto mientras esperamos la magia del 10."
  }
];

async function insertPreviews() {
    console.log("⏳ Subiendo previas a Supabase...");
    for (const preview of previews) {
        const { error } = await supabase
            .from('match_previews')
            .upsert(preview, { onConflict: 'match_id' });
        
        if (error) {
            console.error(`❌ Error al subir previa del match ${preview.match_id}:`, error);
        } else {
            console.log(`✅ Previa insertada para el match ${preview.match_id}`);
        }
    }
    console.log("🎉 Proceso finalizado.");
}

insertPreviews();
