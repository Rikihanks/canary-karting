# Flujo de trabajo (Richard + Claude)

Cómo trabajamos en el día a día para que no se nos olvide.

## Reparto de papeles

- **Claude (Opus)** hace de orquestador: planifica en el Kanvas, delega el código a los subagentes y revisa lo que entregan.
- El código lo escriben los modelos **DeepSeek de OpenCode Go**:
  - **v4.1-flash** por defecto.
  - **v4-pro** solo para lo crítico o cuando flash falla mucho.
- Claude **no prueba a mano** salvo que Richard lo pida.
- Claude **no crea épicas ni tareas** en el Kanvas sin permiso: primero las propone en el chat.

## Despliegues

| Entorno | Comando | URL | ¿Quién? |
|---|---|---|---|
| **TEST** | `npm run deploy:main` | https://rikihanks.github.io/canary-karting/ | Claude, sin preguntar |
| **PRODUCCIÓN** | `npm run deploy:app` | https://canarykarting.github.io/canary-karting-app/ | Solo Richard |

- Cada tarea que pasa a **review** (o a hecho) se sube a **TEST** automáticamente. El script pide confirmación; Claude la pasa con `echo y | npm run deploy:main`.
- Claude **no avisa** de que algo está en test **hasta comprobar que el despliegue ha terminado**: GitHub Pages tarda un rato en publicarse. Para comprobarlo, compara el bundle publicado con el recién construido; tienen que coincidir:
  ```bash
  grep -o 'assets/index-[^"]*\.js' dist/index.html
  curl -s "https://rikihanks.github.io/canary-karting/?nocache=$RANDOM" | grep -o 'assets/index-[^"]*\.js'
  ```
  Si aún no coinciden, espera un poco y vuelve a comprobarlo.
- Claude no hace `git push` de las ramas salvo que se le pida.
- **Ojo:** TEST usa el **backend de producción**. La URL la lee de Google Sheets. Lo que dependa de rutas nuevas del backend no funcionará en test hasta que se despliegue ese backend.
- Si el móvil tiene test instalada como app y no se ve el cambio, cierra la app y vuelve a abrirla, o recarga la página.

## Kanvas desde el móvil (Tailscale)

El tablero no tiene contraseña. **No lo abras con un túnel público** como cloudflared. Usa Tailscale, que solo deja entrar a tus dispositivos:

1. En el PC y en el móvil, Tailscale activo y con la misma cuenta. El PC ya está dado de alta como `desktop-154r0cb`.
2. Arranca el tablero en el PC con acceso por Tailscale:
   ```bash
   kanvas serve --tailscale --no-open
   ```
   También vale `python .agents/skills/kanvas/kanvas.py serve --tailscale`.
3. Ábrelo en el móvil en **http://desktop-154r0cb.tailadcfbd.ts.net:8780/**
   - El firewall de Windows bloquea el acceso directo al puerto 8765 desde el móvil, y abrirlo requiere permisos de administrador. Por eso el tablero se sirve a través de Tailscale Serve, que ya tiene permiso. Se configuró una vez con `tailscale serve --bg --http=8780 http://127.0.0.1:8765` y sobrevive a los reinicios; se quita con `tailscale serve --http=8780 off`.
   - Para usar http://desktop-154r0cb:8765/ directamente habría que crear, como administrador, una regla de entrada para TCP 8765 en la interfaz Tailscale.
4. En el PC sigue disponible en http://localhost:8765.

Si reinicias el PC, el servidor del Kanvas se cierra y hay que volver a arrancarlo con `--tailscale`. Si ya hay uno abierto sin Tailscale, ciérralo antes; si no, `serve` reutiliza el que ya está abierto.
