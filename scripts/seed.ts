import { createClient } from '@supabase/supabase-js';
import { Snowflake } from '../src/lib/snowflake';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function seed() {
  console.log('🚀 Iniciando Re-Seed de Canales ChatSquaads...');

  try {
    // 1. Limpiar canales existentes para empezar de cero
    // El ON DELETE CASCADE se encargará de los mensajes huérfanos
    const { error: deleteError } = await supabase
      .from('channels')
      .delete()
      .neq('id', '0'); // Truco para borrar todo
    
    if (deleteError) throw deleteError;
    console.log('🗑️ Canales antiguos eliminados.');

    // 2. Crear los nuevos canales generales
    const channels = [
      { 
        id: Snowflake.generate(), 
        slug: 'bienvenida', 
        name: 'Bienvenida', 
        description: 'Canal de bienvenida para todos los nuevos miembros.',
        is_private: false 
      },
      { 
        id: Snowflake.generate(), 
        slug: 'cafeteria', 
        name: 'Cafetería', 
        description: 'Espacio distendido para charlas informales.',
        is_private: false 
      },
      { 
        id: Snowflake.generate(), 
        slug: 'comunicados-generales', 
        name: 'Comunicados generales', 
        description: 'Anuncios oficiales y noticias de la plataforma.',
        is_private: false 
      }
    ];

    const { error: chError } = await supabase.from('channels').insert(channels);
    if (chError) throw chError;
    
    console.log('✅ Canales generales creados con éxito.');
    console.log('🏁 Proceso finalizado. Refresca la aplicación para ver los cambios.');

  } catch (error) {
    console.error('❌ Error durante el seed:', error);
  }
}

seed();
