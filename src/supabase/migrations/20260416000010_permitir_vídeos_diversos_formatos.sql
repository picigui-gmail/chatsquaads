-- Actualizar la configuración del bucket para permitir vídeos y diversos formatos
UPDATE storage.buckets 
SET allowed_mime_types ='{image/*,audio/*,video/*,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document}',
file_size_limit = 52428800 -- 50MB
WHERE id = 'chat-attachments';

-- Por si acaso no existiera el bucket aún, lo creamos con la configuración correcta
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('chat-attachments', 'chat-attachments', true, 52428800, '{image/*,audio/*,video/*,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document}')
ON CONFLICT (id) DO UPDATE SET 
allowed_mime_types = EXCLUDED.allowed_mime_types,
file_size_limit = EXCLUDED.file_size_limit;