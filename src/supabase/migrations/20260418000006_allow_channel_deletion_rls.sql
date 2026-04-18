-- 20260418000006_allow_channel_deletion_rls.sql

-- 1. Permitir que los miembros de un canal puedan borrarlo
-- (Sin esto, el borrado fallaba silenciosamente y los mensajes persistían)
DROP POLICY IF EXISTS "Allow members to delete private channels" ON public.channels;
CREATE POLICY "Allow members to delete private channels" 
ON public.channels FOR DELETE 
TO authenticated 
USING (
    type = 'direct' AND public.check_membership(id)
);

-- 2. Asegurar que los miembros puedan borrar su propia membresía (necesario para el cascade)
DROP POLICY IF EXISTS "Allow members to delete their own membership" ON public.channel_members;
CREATE POLICY "Allow members to delete their own membership" 
ON public.channel_members FOR DELETE 
TO authenticated 
USING (
    user_id = auth.uid() OR 
    public.check_membership(channel_id)
);

-- 3. Limpiar cualquier canal 'direct' que haya quedado huérfano de miembros
DELETE FROM public.channels 
WHERE type = 'direct' 
AND id NOT IN (SELECT channel_id FROM public.channel_members);
