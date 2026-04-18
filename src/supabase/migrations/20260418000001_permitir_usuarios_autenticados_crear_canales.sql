-- 1. Permitir a usuarios autenticados crear canales
-- (Sin esta política, la creación de DMs falla con error 42501)
DROP POLICY IF EXISTS "Allow authenticated to create channels" ON public.channels;
CREATE POLICY "Allow authenticated to create channels" 
ON public.channels FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 2. Asegurar que también pueden insertar en la tabla de miembros
-- (Necesario para que el creador se una al canal inmediatamente)
DROP POLICY IF EXISTS "Channel members insertion" ON public.channel_members;
CREATE POLICY "Channel members insertion" 
ON public.channel_members FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 3. Por seguridad, permitir que los usuarios puedan actualizar su propia membresía
DROP POLICY IF EXISTS "Channel members update" ON public.channel_members;
CREATE POLICY "Channel members update" 
ON public.channel_members FOR UPDATE 
TO authenticated 
USING (user_id = auth.uid());