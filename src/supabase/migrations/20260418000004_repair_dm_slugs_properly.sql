-- 20260418000004_repair_dm_slugs_properly.sql

-- 1. Reconstruir los slugs de los DMs de forma segura
-- Usamos la tabla de miembros para obtener los UUIDs originales (con sus guiones)
-- y los unimos con ':' como separador de nivel superior.
UPDATE public.channels c
SET slug = (
  SELECT 'dm:' || STRING_AGG(user_id::text, ':' ORDER BY user_id)
  FROM public.channel_members
  WHERE channel_id = c.id
)
WHERE c.type = 'direct';

-- 2. Asegurar que el nombre del canal también sea descriptivo internamente
UPDATE public.channels c
SET name = (
  SELECT 'Direct Message: ' || STRING_AGG(p.username, ' & ')
  FROM public.channel_members cm
  JOIN public.profiles p ON p.id = cm.user_id
  WHERE cm.channel_id = c.id
)
WHERE c.type = 'direct';
