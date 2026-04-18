-- 20260418000003_fix_dm_slug_separator.sql

-- 1. Actualizar los slugs de DMs existentes para usar ':' en lugar de '-' como separador de IDs
-- Esto evita conflictos con los guiones propios de los UUIDs
UPDATE public.channels 
SET slug = REPLACE(slug, '-', ':') 
WHERE type = 'direct' AND slug LIKE 'dm-%';

-- 2. Actualizar la función RPC para que sea coherente con el nuevo formato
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
