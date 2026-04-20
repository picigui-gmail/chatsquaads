# Conexión del proyecto con GitHub

**Fecha:** 18 de abril de 2026  
**Cuenta de GitHub:** [picigui-gmail](https://github.com/picigui-gmail)

## Qué se hizo en local

1. Se ejecutó `git init` en la raíz del proyecto (antes no había carpeta `.git`).
2. La rama por defecto se renombró a `main` (`git branch -M main`).
3. Se añadió el remoto `origin` apuntando a:
   - `https://github.com/picigui-gmail/chatsquaads.git`

Comprobar la configuración:

```bash
git remote -v
```

## Pasos que debes hacer en GitHub

El remoto usa el nombre de repositorio **`chatsquaads`** (coincide con la carpeta del proyecto). Ese repositorio **aún no aparecía** en GitHub al configurar el remoto; hay que crearlo.

1. Inicia sesión en [GitHub](https://github.com) con la cuenta **picigui-gmail**.
2. **New repository** → nombre: `chatsquaads` (o el que prefieras).
3. **No** marques “Add a README” si quieres subir el código existente sin conflictos de historial vacío.
4. Tras crearlo, si elegiste **otro nombre**, actualiza el remoto en local:

```bash
git remote set-url origin https://github.com/picigui-gmail/NOMBRE-DEL-REPO.git
```

## Primer push

Cuando el repositorio exista en GitHub:

```bash
git add .
git status   # revisar que no aparezcan .env u otros secretos
git commit -m "Initial commit: ChatSquaads"
git push -u origin main
```

Si GitHub te pide autenticación, usa un **Personal Access Token (classic)** con permiso `repo` en lugar de la contraseña, o configura **SSH** y cambia la URL del remoto a `git@github.com:picigui-gmail/chatsquaads.git`.

## Error 403: “Permission denied to otra-cuenta”

GitHub autentica por HTTPS con credenciales guardadas en el llavero. Si aparece `denied to product-squaads` (u otra cuenta) al hacer push a `picigui-gmail/...`, las credenciales en caché no son las de **picigui-gmail**.

En macOS, borrar solo las de GitHub:

```bash
printf "host=github.com\nprotocol=https\n\n" | git credential-osxkeychain erase
```

Después, `git push` y usuario **picigui-gmail** + PAT con scope `repo`, o bien configurar SSH con la clave de esa cuenta.

## SSH: “Permission denied to picigui” en `picigui-gmail/...`

Si el remoto es `git@github.com:picigui-gmail/...` y el error menciona **`picigui`**, la clave SSH que usa tu Mac está registrada en GitHub en la cuenta **picigui**, no en **picigui-gmail**.

Comprobar con qué usuario te identifica GitHub:

```bash
ssh -T git@github.com
```

**Opciones (elige una):**

1. **Colaborador:** en GitHub, entra en el repo `picigui-gmail/chatsquaads` → Settings → Collaborators → añade la cuenta **`picigui`** con permiso de escritura.
2. **Clave en la cuenta correcta:** genera una clave nueva (o reutiliza una solo para este trabajo), súbela a **picigui-gmail** → Settings → SSH and GPG keys, y en `~/.ssh/config` define un `Host` (alias local, p. ej. `github-picigui-gmail`) con `HostName github.com` + `IdentityFile` apuntando a esa clave; luego `git remote set-url origin git@github-picigui-gmail:picigui-gmail/chatsquaads.git` (el alias debe ser **idéntico** al del `Host`).
3. **HTTPS con PAT de picigui-gmail:** `git remote set-url origin https://github.com/picigui-gmail/chatsquaads.git` y push con usuario **picigui-gmail** + token (evita mezclar claves SSH entre cuentas).

## Crear una clave SSH (macOS)

GitHub recomienda **Ed25519**. Si ya tienes `~/.ssh/id_ed25519` para la cuenta **picigui**, usa **otro nombre de fichero** para **picigui-gmail** (así no pisas la clave por defecto).

### 1. Generar la clave

En Terminal:

```bash
ssh-keygen -t ed25519 -C "tu-email-en-github@gmail.com" -f ~/.ssh/id_ed25519_picigui_gmail
```

- Te pedirá una **frase de paso** (opcional pero recomendable): si la pones, macOS puede guardarla en el llavero al usar `ssh-add` más abajo.

### 2. Copiar la clave **pública** (la que subes a GitHub)

```bash
pbcopy < ~/.ssh/id_ed25519_picigui_gmail.pub
```

El contenido empieza por `ssh-ed25519 ...`. **Nunca** subas el fichero **sin** `.pub` (la privada).

### 3. Registrarla en GitHub (cuenta picigui-gmail)

GitHub (sesión **picigui-gmail**) → **Settings** → **SSH and GPG keys** → **New SSH key** → pega y guarda.

### 4. Que Git use esa clave solo para este remoto

Crea o edita `~/.ssh/config` (permisos recomendados: `chmod 600 ~/.ssh/config`):

```
Host github-picigui-gmail
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_picigui_gmail
  IdentitiesOnly yes
```

El nombre tras `Host` es un **alias local**: puede ser `github-picigui-gmail`, `github.com-picigui-gmail`, etc., pero **debe coincidir exactamente** con lo que uses en la URL de Git (`git@ALIAS:usuario/repo.git`). Si SSH dice “Could not resolve hostname”, casi siempre el remoto usa un alias distinto al definido en `~/.ssh/config`.

Añade la clave al agente (en macOS reciente, para que recuerde la frase de paso en el llavero):

```bash
ssh-add --apple-use-keychain ~/.ssh/id_ed25519_picigui_gmail
```

### 5. Apuntar el remoto del proyecto

En esta máquina el alias ya configurado es **`github-picigui-gmail`**:

```bash
cd /Users/pici/git/Picigui-gmail/chatsquaads
git remote set-url origin git@github-picigui-gmail:picigui-gmail/chatsquaads.git
ssh -T git@github-picigui-gmail
```

La prueba debe saludarte como **picigui-gmail**. Luego: `git push -u origin main`.

## Seguridad

Los ficheros `.env*` están listados en `.gitignore`. Antes de cada commit, revisa `git status` para no subir credenciales ni claves.
