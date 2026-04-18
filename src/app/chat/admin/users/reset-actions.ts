'use server';

import { createAdminClient } from '@/infrastructure/lib/supabase-server';
import { sendEmail } from '@/lib/email';
import { passwordResetTemplate } from '@/lib/email-templates';
import { headers } from 'next/headers';
import { User } from '@/types';

export async function resetUserPasswordAction(user: User) {
  const supabase = await createAdminClient();
  
  // 1. Generar el enlace de recuperación desde Supabase Admin
  const { data, error } = await supabase.auth.admin.generateLink({
    type: 'recovery',
    email: user.email || '', // Usamos el email del perfil
  });

  if (error) {
    console.error('Error generating recovery link:', error);
    return { error: error.message };
  }

  // 2. Construir el link local (como en las invitaciones)
  const actionLink = data.properties.action_link;
  const url = new URL(actionLink);
  
  // Intentamos obtener el token de varias formas según el flujo (recovery usa 'token' a veces)
  const tokenHash = url.searchParams.get('token_hash') || url.searchParams.get('token');
  
  if (!tokenHash) {
    console.error('No se pudo extraer el token del link:', actionLink);
    return { error: 'Fallo técnico al generar el token de seguridad.' };
  }
  
  const host = (await headers()).get('host');
  const protocol = host?.includes('localhost') ? 'http' : 'https';
  const origin = `${protocol}://${host}`;
  
  const resetLink = `${origin}/auth/confirm?token_hash=${tokenHash}&type=recovery&next=/reset-password`;

  // 3. Enviar el email con Nodemailer
  try {
    await sendEmail({
      to: user.email || '',
      subject: `🔑 Recuperación de Acceso - Squaads Chat`,
      html: passwordResetTemplate(user.username, resetLink)
    });
    return { success: true };
  } catch (emailError) {
    console.error('Error sending recovery email:', emailError);
    return { error: 'Error al enviar el correo electrónico.' };
  }
}
