-- 006_message_reactions.sql
-- Tabla para almacenar las reacciones de los usuarios a los mensajes.

CREATE TABLE IF NOT EXISTS public.reactions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id TEXT REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  emoji TEXT NOT NULL,
  inserted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(message_id, user_id, emoji) -- Evita que un usuario reaccione varias veces con el mismo emoji al mismo mensaje
);

-- Habilitar RLS
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;

-- Políticas de Seguridad
CREATE POLICY "Reactions are viewable by authenticated users" 
ON public.reactions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own reactions" 
ON public.reactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reactions" 
ON public.reactions FOR DELETE TO authenticated USING (auth.uid() = user_id);
