-- 004_fix_message_policies.sql
-- Habilita la capacidad de insertar mensajes para usuarios autenticados.

-- 1. Política de Inserción: Permite a los usuarios enviar mensajes
-- Verificamos que el user_id del mensaje coincida con el ID del usuario que envía (auth.uid())
DROP POLICY IF EXISTS "Users can insert their own messages" ON public.messages;
CREATE POLICY "Users can insert their own messages" 
ON public.messages FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- 2. Asegurar que los perfiles se creen automáticamente o tengan permisos de inserción
-- (Por si algún usuario nuevo no tiene perfil aún)
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

-- 3. Política para que los usuarios puedan actualizar su propio estado (online/offline)
DROP POLICY IF EXISTS "Users can update own status" ON public.profiles;
CREATE POLICY "Users can update own status" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);
