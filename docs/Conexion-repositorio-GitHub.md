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

## Seguridad

Los ficheros `.env*` están listados en `.gitignore`. Antes de cada commit, revisa `git status` para no subir credenciales ni claves.
