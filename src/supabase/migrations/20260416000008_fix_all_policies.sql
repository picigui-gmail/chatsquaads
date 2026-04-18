-- 008_fix_all_policies.sql
-- Habilitar permisos totales de edición y borrado para desarrollo.

-- 1. Permitir UPDATE en mensajes
DROP POLICY IF EXISTS "Allow authenticated updates" ON public.messages;
CREATE POLICY "Allow authenticated updates" 
ON public.messages FOR UPDATE 
TO authenticated 
USING (true)
WITH CHECK (true);

-- 2. Permitir DELETE en mensajes
DROP POLICY IF EXISTS "Allow authenticated deletes" ON public.messages;
CREATE POLICY "Allow authenticated deletes" 
ON public.messages FOR DELETE 
TO authenticated 
USING (true);

-- 3. Asegurar permisos en reacciones (por si acaso)
DROP POLICY IF EXISTS "Allow authenticated reactions" ON public.reactions;
CREATE POLICY "Allow authenticated reactions" 
ON public.reactions FOR ALL 
TO authenticated 
USING (true);
