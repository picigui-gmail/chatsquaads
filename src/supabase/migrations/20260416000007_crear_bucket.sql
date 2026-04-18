-- 1. Crear el bucket si no existe
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'chat-attachments', 
  'chat-attachments', 
  true, 
  52428800, -- 50MB en bytes (50 * 1024 * 1024)
'{image/*,audio/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain}'
)
ON CONFLICT (id) DO UPDATE SET file_size_limit = 52428800;

-- 2. Permitir que usuarios autenticados suban archivos
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'chat-attachments');

-- 3. Permitir que todo el mundo vea los archivos (puesto que el bucket es público)
CREATE POLICY "Allow public viewing"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'chat-attachments');

-- 4. Permitir que los usuarios borren sus propios archivos
CREATE POLICY "Allow individual delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'chat-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);
