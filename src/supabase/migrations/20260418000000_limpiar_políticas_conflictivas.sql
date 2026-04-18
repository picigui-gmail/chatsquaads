-- 1. Limpiar políticas conflictivas
DROP POLICY IF EXISTS "Channel members viewable by fellow members" ON public.channel_members;
DROP POLICY IF EXISTS "Channels visibility" ON public.channels;
DROP POLICY IF EXISTS "Messages visibility" ON public.messages;
DROP POLICY IF EXISTS "Allow members to join public channels" ON public.channel_members;

-- 2. Crear una función para comprobar membresía sin recursión
-- (SECURITY DEFINER permite saltar el RLS dentro de la función)
CREATE OR REPLACE FUNCTION public.check_membership(target_channel_id TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.channel_members
        WHERE channel_id = target_channel_id AND user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Aplicar políticas nuevas y eficientes
-- POLÍTICA PARA CANALES
CREATE POLICY "Channels visibility" ON public.channels
FOR SELECT USING (
    type = 'public' OR public.check_membership(id)
);

-- POLÍTICA PARA MIEMBROS
CREATE POLICY "Channel members visibility" ON public.channel_members
FOR SELECT USING (
    user_id = auth.uid() OR -- Siempre puedes verte a ti mismo
    EXISTS (SELECT 1 FROM public.channels WHERE id = channel_id AND type = 'public') OR
    public.check_membership(channel_id)
);

CREATE POLICY "Channel members insertion" ON public.channel_members
FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- POLÍTICA PARA MENSAJES
CREATE POLICY "Messages visibility" ON public.messages
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.channels 
        WHERE id = public.messages.channel_id AND (
            type = 'public' OR public.check_membership(id)
        )
    )
);

-- 4. Asegurar que los canales antiguos son públicos
UPDATE public.channels SET type = 'public' WHERE type IS NULL OR slug NOT LIKE 'dm-%';