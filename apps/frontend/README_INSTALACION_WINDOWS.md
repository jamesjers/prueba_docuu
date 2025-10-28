## Frontend (Angular) - Instalación en Windows

### Requisitos
- Node.js 20 LTS
- npm (incluido con Node)

### 1) Instalar dependencias
```bash
cd apps/frontend
npm install
```

### 2) Desarrollo con proxy al backend
El proyecto incluye `proxy.conf.json` para redirigir las llamadas API al backend Laravel.

1. Asegúrate de tener el backend corriendo en `http://127.0.0.1:8000`.
2. Inicia Angular en modo desarrollo:
   ```bash
   npm run dev
   ```
3. Abre `http://localhost:4200` en el navegador.

Si cambiaste el puerto/host del backend, edita `apps/frontend/proxy.conf.json`.

### 3) Scripts útiles
- `npm run dev`: inicia Angular en `localhost:4200` con proxy.
- `npm run build`: compila para producción.
- `npm run serve:ssr:frontend`: sirve SSR desde `dist/frontend/server/server.mjs` (requiere `npm run build`).

### 4) Variables y entornos
Usa los archivos de entorno Angular (`environment*`) si necesitas apuntar a otros hosts/puertos, o ajusta el `proxy.conf.json` para desarrollo local.

### 5) Problemas comunes
- Backend no responde: confirma que Laravel está en `127.0.0.1:8000`.
- CORS: usando el proxy no deberías ver errores. Si los ves, revisa el `proxy.conf.json` y CORS del backend.
- Puerto ocupado 4200: agrega `--port 4300` a `npm run dev` o ejecuta `ng serve --port 4300 --proxy-config proxy.conf.json`.


