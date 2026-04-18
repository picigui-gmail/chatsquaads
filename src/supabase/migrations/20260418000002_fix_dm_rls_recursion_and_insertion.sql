-- 20260418000002_fix_dm_rls_recursion_and_insertion.sql

-- 1. Función para comprobar membresía sin recursión (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.check_membership(target_channel_id TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.channel_members
        WHERE channel_id = target_channel_id AND user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Actualizar la política de visibilidad de canales
-- Permitimos ver el canal si es público, si ya eres miembro, 
-- O si es un DM que contiene tu ID en el slug (esto permite que el .select() del insert funcione)
DROP POLICY IF EXISTS "Channels visibility" ON public.channels;
CREATE POLICY "Channels visibility" ON public.channels
FOR SELECT USING (
    type = 'public' OR 
    public.check_membership(id) OR
    (type = 'direct' AND slug LIKE '%' || auth.uid()::text || '%')
);

-- 3. Permitir a usuarios autenticados crear canales
DROP POLICY IF EXISTS "Allow authenticated to create channels" ON public.channels;
CREATE POLICY "Allow authenticated to create channels" 
ON public.channels FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 4. Permitir inserción en miembros del canal
DROP POLICY IF EXISTS "Channel members insertion" ON public.channel_members;
CREATE POLICY "Channel members insertion" 
ON public.channel_members FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 5. Política para visibilidad de miembros
DROP POLICY IF EXISTS "Channel members visibility" ON public.channel_members;
CREATE POLICY "Channel members visibility" ON public.channel_members
FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.channels WHERE id = channel_id AND type = 'public') OR
    public.check_membership(channel_id)
);

-- 6. Asegurar que los canales generales son públicos
UPDATE public.channels 
SET type = 'public' 
WHERE type IS NULL OR (type != 'direct' AND slug NOT LIKE 'dm-%');

-- 7. Autounir a los usuarios a canales públicos para visualización
INSERT INTO public.channel_members (channel_id, user_id)
SELECT c.id, p.id 
FROM public.channels c, public.profiles p
WHERE c.type = 'public'
ON CONFLICT DO NOTHING;
