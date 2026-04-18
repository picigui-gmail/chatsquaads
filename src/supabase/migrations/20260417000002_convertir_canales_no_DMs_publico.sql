-- 1. Convertir todos los canales que no son DMs en públicos
UPDATE public.channels 
SET type = 'public' 
WHERE type IS NULL OR (type != 'direct' AND slug NOT LIKE 'dm-%');
-- 2. Asegurar que todos los usuarios actuales sean miembros de los canales públicos
-- (Esto es vital para que la política de RLS te deje verlos)
INSERT INTO public.channel_members (channel_id, user_id)
SELECT c.id, p.id 
FROM public.channels c, public.profiles p
WHERE c.type = 'public'
ON CONFLICT DO NOTHING;
-- 3. Simplificar la política de visibilidad para que no falle nunca con canales públicos
DROP POLICY IF EXISTS "Channels visibility" ON public.channels;
CREATE POLICY "Channels visibility" ON public.channels
FOR SELECT USING (
    type = 'public' OR 
    EXISTS (
        SELECT 1 FROM public.channel_members 
        WHERE channel_id = public.channels.id AND user_id = auth.uid()
    )
);
-- 4. Re-habilitar visibilidad total de perfiles por si acaso
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
