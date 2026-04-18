-- 010_expand_user_profiles.sql
-- Añadir campos detallados para la ficha del operador.

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS email TEXT, -- Email de contacto (puede ser distinto al de login)
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS schedule TEXT, -- Horario disponible
ADD COLUMN IF NOT EXISTS bio TEXT; -- Descripción o notas adicionales
