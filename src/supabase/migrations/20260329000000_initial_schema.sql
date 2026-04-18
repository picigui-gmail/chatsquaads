-- 001_initial_schema.sql
-- Usamos Snowflake IDs como strings (BigInt en Postgres para rendimiento)

-- Extensión para IDs si se requiere en DB
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabla de Perfiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  status TEXT DEFAULT 'online' CHECK (status IN ('online', 'offline', 'away', 'busy')),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de Canales
CREATE TABLE IF NOT EXISTS public.channels (
  id TEXT PRIMARY KEY, -- Snowflake ID
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_private BOOLEAN DEFAULT false,
  inserted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de Mensajes
CREATE TABLE IF NOT EXISTS public.messages (
  id TEXT PRIMARY KEY, -- Snowflake ID
  inserted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  content TEXT NOT NULL,
  user_id uuid REFERENCES public.profiles(id) NOT NULL,
  channel_id TEXT REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  parent_id TEXT REFERENCES public.messages(id),
  is_encrypted BOOLEAN DEFAULT true,
  is_ai_generated BOOLEAN DEFAULT false
);

-- Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Políticas básicas (Simuladas para el inicio, refinaremos después)
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Channels are viewable by everyone" ON public.channels FOR SELECT USING (true);
CREATE POLICY "Messages are viewable by everyone" ON public.messages FOR SELECT USING (true);
