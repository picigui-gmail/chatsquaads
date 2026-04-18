-- Actualizar el bucket para que acepte cualquier tipo de archivo (Soporte Universal)
UPDATE storage.buckets 
SET allowed_mime_types = NULL, -- Al ponerlo en NULL, Supabase permite cualquier tipo de archivo
    file_size_limit = 52428800 -- Mantenemos los 50MB
WHERE id = 'chat-attachments';

-- Por si el bucket no existiera con esa ID
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('chat-attachments', 'chat-attachments', true, 52428800, NULL)
ON CONFLICT (id) DO UPDATE SET 
  allowed_mime_types = NULL,
  file_size_limit = 52428800;