import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

// ---- INSTRUCCIONES DE USO ----
// Ejecutar desde la terminal en la raíz del proyecto (C:\LulosPRODE):
// node scripts/set_user_prediction.js <email> <match_id> <pred_a> <pred_b> [tenant_id]
// Ejemplo: node scripts/set_user_prediction.js leonelianke@gmail.com 408 2 1 tatetimundial
// ------------------------------

const args = process.argv.slice(2);

if (args.length < 4) {
  console.error('Uso incorrecto. Formato esperado:');
  console.error('node scripts/set_user_prediction.js <email> <match_id> <pred_a> <pred_b> [tenant_id]');
  process.exit(1);
}

const email = args[0];
const matchId = parseInt(args[1], 10);
const pred_a = parseInt(args[2], 10);
const pred_b = parseInt(args[3], 10);
const tenant = args[4] || 'tatetimundial'; // 'tatetimundial' por defecto si no se especifica

if (isNaN(matchId) || isNaN(pred_a) || isNaN(pred_b)) {
  console.error('Error: match_id, pred_a y pred_b deben ser números válidos.');
  process.exit(1);
}

// Inicializar variables de entorno de .env.local
const envFile = fs.readFileSync('.env.local', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) env[key.trim()] = value.trim();
});

const supabaseUrl = env['SUPABASE_URL'];
const supabaseKey = env['SUPABASE_SERVICE_ROLE_KEY'];
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log(`Iniciando actualización para el usuario: ${email}`);
  
  // 1. Obtener ID del usuario a partir del email
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('id, display_name')
    .eq('email', email)
    .single();
    
  if (profileErr) {
    console.error(`❌ Error buscando el usuario ${email}:`, profileErr.message);
    return;
  }
  
  const userId = profile.id;
  console.log(`✅ Usuario encontrado: ${profile.display_name} (ID: ${userId})`);
  
  // 2. Insertar o actualizar la predicción (Upsert)
  const { error: insertErr } = await supabase
    .from('predictions')
    .upsert({
      user_id: userId,
      tenant_id: tenant,
      match_id: matchId,
      pred_a: pred_a,
      pred_b: pred_b
    }, { onConflict: 'user_id, match_id, tenant_id' });
    
  if (insertErr) {
    console.error(`❌ Error guardando la predicción:`, insertErr.message);
    return;
  }
  
  console.log(`✅ Predicción guardada con éxito: Partido ${matchId} -> ${pred_a} - ${pred_b} (Grupo: ${tenant})`);
  console.log(`\n¡Listo! El puntaje se actualizará automáticamente en el ranking si el partido está en estado final.`);
}

run();
