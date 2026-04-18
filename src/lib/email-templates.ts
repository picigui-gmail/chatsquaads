export const invitationEmailTemplate = (username: string, confirmationLink: string) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f7; color: #1e1f22; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .header { background: #4f46e5; padding: 30px; text-align: center; }
    .content { padding: 40px; text-align: center; }
    h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; }
    p { line-height: 1.6; color: #4b5563; font-size: 16px; }
    .button { display: inline-block; padding: 16px 32px; background-color: #4f46e5; color: #ffffff !important; text-decoration: none; border-radius: 12px; font-weight: bold; margin-top: 25px; transition: background 0.2s; }
    .footer { padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; background: #f9fafb; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>SQUAADS CHAT</h1>
    </div>
    <div class="content">
      <h2>¡Bienvenido, ${username}!</h2>
      <p>Has sido invitado a unirte a la red de comunicación de <strong>Squaads Chat</strong>.</p>
      <p>Para activar tu cuenta y establecer tu contraseña, haz clic en el botón de abajo:</p>
      <a href="${confirmationLink}" class="button">Activar mi cuenta</a>
      <p style="margin-top: 30px; font-size: 14px; color: #9ca3af;">Si no esperabas esta invitación, puedes ignorar este correo.</p>
    </div>
    <div class="footer">
      &copy; 2026 Squaads Chat - Protocolo de Seguridad Nivel 4
    </div>
  </div>
</body>
</html>
`;

export const passwordResetTemplate = (username: string, resetLink: string) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f7; color: #1e1f22; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .header { background: #ef4444; padding: 30px; text-align: center; }
    .content { padding: 40px; text-align: center; }
    h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; }
    .button { display: inline-block; padding: 16px 32px; background-color: #ef4444; color: #ffffff !important; text-decoration: none; border-radius: 12px; font-weight: bold; margin-top: 25px; }
    .footer { padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; background: #f9fafb; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>RECUPERACIÓN DE ACCESO</h1>
    </div>
    <div class="content">
      <p>Hola, <strong>${username}</strong>.</p>
      <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en <strong>Squaads Chat</strong>.</p>
      <p>Si has sido tú, pulsa el botón para continuar:</p>
      <a href="${resetLink}" class="button">Cambiar mi contraseña</a>
      <p style="margin-top: 30px; font-size: 14px; color: #9ca3af;">Si no has solicitado este cambio, te recomendamos revisar la seguridad de tu cuenta.</p>
    </div>
    <div class="footer">
      Squaads Chat - Protocolo de Seguridad Nivel 4
    </div>
  </div>
</body>
</html>
`;
