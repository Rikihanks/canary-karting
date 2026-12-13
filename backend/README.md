# Backend Canary Karting (V3)

## Arrancar

```bash
npm install
npm run dev    # desarrollo, puerto 3001
npm run build && npm start    # producción
```

Para que funcionen las escrituras hace falta `ENABLE_V3=true`.

## Base de datos

- Es SQLite: `backend/database.sqlite` (más los ficheros `-shm` y `-wal`). Se puede cambiar la ruta con `DB_PATH`.
- NO está en git (está en `.gitignore`): contiene datos reales de pilotos. No la subas nunca al repositorio.
- La base de datos de producción vive en el servidor donde corre el backend (expuesto con un túnel de Cloudflare). La copia local solo sirve para desarrollo; para tener datos reales en local hay que copiarla desde el servidor.
- Las tablas se crean y migran solas al arrancar (`src/db.ts`).

## Copias de seguridad

```bash
npm run backup
```

Crea `backend/backups/database-FECHA.sqlite` (copia consistente aunque el backend esté en marcha). La carpeta `backups/` tampoco va a git.

## Tests

```bash
npm test
```

Usa una base de datos en memoria, no toca la real.

## Ojo

Los scripts de migración antiguos están en `legacy/` y no deben ejecutarse (`migrate.js` borra todos los resultados). El esquema lo crea y migra `src/db.ts` al arrancar.

## Login con Google (backend)

El backend comprueba los tokens de Firebase (proyecto `canary-karting`); no necesita clave de cuenta de servicio.

Variables en `backend/.env`:

- `ADMIN_EMAILS`: emails de los administradores separados por comas. Se añaden a la tabla `admins` al arrancar.
- `AUTH_DEV_BYPASS=true`: **solo en local**. Deja pasar sin iniciar sesión como admin. No lo actives nunca en el servidor.
- `FIREBASE_PROJECT_ID`: opcional, por defecto `canary-karting`.

### Vincular emails con pilotos

La tabla `pilot_accounts` dice qué email de Google corresponde a cada piloto. Se rellena desde la hoja de Google (Nombre,Correo):

    npm run import:pilot-accounts -- --dry-run   # solo muestra lo que importaría
    npm run backup && npm run import:pilot-accounts

Se puede volver a ejecutar: actualiza los existentes y añade los nuevos.
