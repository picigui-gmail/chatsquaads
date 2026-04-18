-- 1. Forzar que todos los canales existentes sean públicos si no tienen tipo
UPDATE public.channels SET type = 'public' WHERE type IS NULL;
-- 2. Asegurar que la política de visibilidad sea permisiva con los canales públicos
DROP POLICY IF EXISTS "Channels visibility" ON public.channels;
CREATE POLICY "Channels visibility" ON public.channels
FOR SELECT USING (
    type = 'public' OR 
    EXISTS (
        SELECT 1 FROM public.channel_members 
        WHERE channel_id = public.channels.id AND user_id = auth.uid()
    )
);