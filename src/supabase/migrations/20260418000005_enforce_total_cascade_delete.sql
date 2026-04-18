-- 20260418000005_enforce_total_cascade_delete.sql

-- 1. Asegurar que los mensajes se borren al borrar el canal
ALTER TABLE IF EXISTS public.messages
DROP CONSTRAINT IF EXISTS messages_channel_id_fkey,
ADD CONSTRAINT messages_channel_id_fkey 
  FOREIGN KEY (channel_id) 
  REFERENCES public.channels(id) 
  ON DELETE CASCADE;

-- 2. Asegurar que las membresías se borren al borrar el canal
ALTER TABLE IF EXISTS public.channel_members
DROP CONSTRAINT IF EXISTS channel_members_channel_id_fkey,
ADD CONSTRAINT channel_members_channel_id_fkey 
  FOREIGN KEY (channel_id) 
  REFERENCES public.channels(id) 
  ON DELETE CASCADE;

-- 3. Asegurar que las reacciones se borren al borrar el mensaje (que a su vez se borra con el canal)
ALTER TABLE IF EXISTS public.reactions
DROP CONSTRAINT IF EXISTS reactions_message_id_fkey,
ADD CONSTRAINT reactions_message_id_fkey 
  FOREIGN KEY (message_id) 
  REFERENCES public.messages(id) 
  ON DELETE CASCADE;

-- 4. Limpieza preventiva: Borrar mensajes huérfanos que no tienen canal
DELETE FROM public.messages WHERE channel_id NOT IN (SELECT id FROM public.channels);
