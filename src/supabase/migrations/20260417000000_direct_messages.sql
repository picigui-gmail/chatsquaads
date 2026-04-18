-- 20260417000000_direct_messages.sql

-- 1. Añadir tipo de canal
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'channel_type') THEN
        CREATE TYPE channel_type AS ENUM ('public', 'direct');
    END IF;
END $$;

ALTER TABLE public.channels ADD COLUMN IF NOT EXISTS type channel_type DEFAULT 'public';

-- 2. Crear tabla de miembros del canal
CREATE TABLE IF NOT EXISTS public.channel_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id TEXT REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    inserted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(channel_id, user_id)
);

-- 3. Habilitar RLS en la nueva tabla
ALTER TABLE public.channel_members ENABLE ROW LEVEL SECURITY;

-- 4. Actualizar políticas de Canales
DROP POLICY IF EXISTS "Channels are viewable by everyone" ON public.channels;

-- Política: Los canales públicos los ve todo el mundo, los privados solo los miembros
CREATE POLICY "Channels visibility" ON public.channels
FOR SELECT USING (
    type = 'public' OR 
    EXISTS (
        SELECT 1 FROM public.channel_members 
        WHERE channel_id = public.channels.id AND user_id = auth.uid()
    )
);

-- 5. Actualizar políticas de Mensajes
DROP POLICY IF EXISTS "Messages are viewable by everyone" ON public.messages;

CREATE POLICY "Messages visibility" ON public.messages
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.channels 
        WHERE id = public.messages.channel_id AND (
            type = 'public' OR 
            EXISTS (
                SELECT 1 FROM public.channel_members 
                WHERE channel_id = public.channels.id AND user_id = auth.uid()
            )
        )
    )
);

-- 6. Políticas para miembros del canal
CREATE POLICY "Channel members viewable by fellow members" ON public.channel_members
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.channel_members AS peer
        WHERE peer.channel_id = public.channel_members.channel_id AND peer.user_id = auth.uid()
    )
);

CREATE POLICY "Allow members to join public channels" ON public.channel_members
FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.channels 
        WHERE id = channel_id AND type = 'public'
    ) OR user_id = auth.uid()
);

-- 7. Insertar miembros actuales en canales públicos existentes para retrocompatibilidad
INSERT INTO public.channel_members (channel_id, user_id)
SELECT c.id, p.id 
FROM public.channels c, public.profiles p
WHERE c.type = 'public'
ON CONFLICT DO NOTHING;

-- 8. Función para buscar canales DM existentes entre dos usuarios
CREATE OR REPLACE FUNCTION get_dm_channel(user_id_1 UUID, user_id_2 UUID)
RETURNS SETOF public.channels AS $$
BEGIN
    RETURN QUERY
    SELECT c.*
    FROM public.channels c
    JOIN public.channel_members cm1 ON c.id = cm1.channel_id
    JOIN public.channel_members cm2 ON c.id = cm2.channel_id
    WHERE c.type = 'direct'
      AND cm1.user_id = user_id_1
      AND cm2.user_id = user_id_2;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
