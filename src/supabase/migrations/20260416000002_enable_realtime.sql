-- 003_enable_realtime.sql
-- Habilita la publicación de cambios en tiempo real para la tabla de mensajes.

-- Añadir la tabla a la publicación existente de Supabase
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Asegurar que las políticas RLS permitan la visualización a usuarios autenticados
-- Esto es crucial para que el sistema Realtime pueda difundir el mensaje a los receptores.
DROP POLICY IF EXISTS "Messages are viewable by everyone" ON public.messages;
CREATE POLICY "Messages are viewable by authenticated users" 
ON public.messages FOR SELECT 
USING (auth.role() = 'authenticated');

-- Opcional: Asegurar REPLICA IDENTITY FULL para actualizaciones futuras
ALTER TABLE public.messages REPLICA IDENTITY FULL;
