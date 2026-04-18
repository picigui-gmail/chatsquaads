-- 007_message_attachments.sql
-- Añadir soporte para adjuntos multimedia en los mensajes.

ALTER TABLE public.messages 
ADD COLUMN IF NOT EXISTS file_url TEXT,
ADD COLUMN IF NOT EXISTS file_type TEXT, -- 'image', 'file', 'audio'
ADD COLUMN IF NOT EXISTS file_name TEXT;

-- Nota: El bucket de Supabase Storage debe crearse manualmente o mediante API.
-- Aquí definimos que los mensajes pueden tener estos campos nulos si son solo texto.
