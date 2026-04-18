-- SQL para sincronizar emails existentes, para rellenar los emails vacíos con los de la tabla de autenticación:

UPDATE public.profiles
SET email = auth.users.email
FROM auth.users
WHERE public.profiles.id = auth.users.id
AND (public.profiles.email IS NULL OR public.profiles.email = '');