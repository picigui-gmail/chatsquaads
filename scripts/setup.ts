import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function initDatabase() {
  console.log('🔍 Verificando conexión a Supabase...');
  
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError && authError.message !== 'Auth session missing!') {
      console.error('❌ Error de conexión:', authError.message);
      return;
    }
    console.log('✅ Conexión establecida.');

    // En Supabase no podemos ejecutar SQL arbitrario por el cliente fácilmente (salvo RPC)
    // Pero podemos usar la CLI de Supabase si estuviéramos vinculados.
    // Como alternativa Elite, ejecutamos el Seed y capturamos errores de tabla faltante.
    
    console.log('🚀 Ejecutando Seed de canales...');
    const { execSync } = require('child_process');
    try {
      execSync('bun scripts/seed.ts', { stdio: 'inherit', env: process.env });
      console.log('✅ Seed completado con éxito.');
    } catch (e) {
      console.error('❌ Fallo en el Seed. Es probable que las tablas no existan.');
      console.log('💡 Tip: Ejecuta el contenido de src/supabase/migrations/20260329000000_initial_schema.sql en el SQL Editor de Supabase.');
    }

  } catch (error) {
    console.error('❌ Error fatal en la puesta en marcha:', error);
  }
}

initDatabase();
