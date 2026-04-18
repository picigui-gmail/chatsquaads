-- 009_add_video_support.sql
-- Actualizar el check de tipos de archivo para incluir video.
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_file_type_check;
ALTER TABLE public.messages ADD CONSTRAINT messages_file_type_check 
CHECK (file_type IN ('image', 'file', 'audio', 'video'));
