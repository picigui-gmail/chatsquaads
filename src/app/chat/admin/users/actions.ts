'use server';

import { createAdminClient } from '@/infrastructure/lib/supabase-server';
import { sendEmail } from '@/lib/email';
import { invitationEmailTemplate } from '@/lib/email-templates';
import { headers } from 'next/headers';

export async function createNewUserAction(email: string, username: string, role: string) {
  const supabase = await createAdminClient();
  
  // 1. Generar el enlace de invitación desde Supabase
  // Usamos generateLink para obtener el token sin que Supabase envíe el email automático
  const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
    type: 'invite',
    email,
    options: {
      data: { username },
      // redirectTo será manejado por nuestra lógica de reescritura
    }
  });

  if (linkError) {
    console.error('Error generating invite link:', linkError);
    return { error: linkError.message };
  }

  // 2. Extraer token_hash para construir la URL local (siguiendo docs/fix-invitation-redirects-qa.md)
  const actionLink = linkData.properties.action_link;
  const urlParams = new URL(actionLink).searchParams;
  const tokenHash = urlParams.get('token_hash');
  
  // Obtener el origen de la petición (localhost o vercel)
  const host = (await headers()).get('host');
  const protocol = host?.includes('localhost') ? 'http' : 'https';
  const origin = `${protocol}://${host}`;
  
  // Construir el link de confirmación que apunta a nuestra propia ruta /auth/confirm
  // Esto asegura que el usuario no se pierda en redirecciones de Supabase Cloud
  const confirmationLink = `${origin}/auth/confirm?token_hash=${tokenHash}&type=invite&next=/reset-password`;

  // 3. Enviar el email personalizado con Nodemailer
  try {
    await sendEmail({
      to: email,
      subject: `🚀 Invitación a Squaads Chat - Activa tu cuenta`,
      html: invitationEmailTemplate(username, confirmationLink)
    });
  } catch (emailError) {
    console.error('Error sending custom email:', emailError);
    return { error: 'Usuario creado en Auth, pero falló el envío del email.' };
  }

  // 4. Crear el perfil asociado
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: linkData.user.id,
      username,
      role: role || 'member',
      status: 'offline',
      is_active: true,
      email: email // Guardamos también el email de contacto
    });

  if (profileError) {
    console.error('Error creating profile:', profileError);
    return { error: `Invitación enviada, pero error al crear perfil: ${profileError.message}` };
  }

  return { success: true, userId: linkData.user.id };
}
