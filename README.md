## Guía rápida de instalación (Windows)

Este repositorio es un monorepo con backend en Laravel y frontend en Angular. A continuación se indican versiones, requisitos, base de datos por defecto (MySQL) y cómo instalar/levantar todo desde la carpeta raíz.

### Estructura del proyecto
- `apps/backend`: API REST en Laravel (PHP)
- `apps/frontend`: Aplicación Angular

### Versiones y requisitos
- Versiones usadas:
  - Laravel: 12.x (`laravel/framework@^12.0`)
  - Angular: 20.x (`@angular/*@^20.3`)
  - Base de datos por defecto: MySQL 8+ (configurable en `.env` del backend)
  - Autenticación: JWT (paquete `tymon/jwt-auth`) ya integrado en el backend
- Requisitos previos:
  - Git
  - PHP 8.2+ y extensiones: mbstring, openssl, pdo, pdo_mysql (o pdo_sqlite), tokenizer, xml, curl
  - Composer 2+
  - Node.js 20 LTS y npm
  - MySQL 8+ (recomendado) o MariaDB compatible

### 1) Clonar el repositorio
```bash
git clone git@github.com:jamesjers/prueba_docuu.git
cd prueba_docuu
```

### 2) Instalación del monorepo (desde la raíz)
Este proyecto usa npm workspaces y Turbo para orquestar los paquetes en `apps/*`.

1. Instalar dependencias de Node (frontend y scripts del backend) desde la raíz:
   ```bash
   npm install
   ```
2. Instalar dependencias de PHP del backend y configurar entorno:
   ```bash
   cd apps/backend
   composer install
   copy .env.example .env
   ```
3. Configurar MySQL como base de datos por defecto en `apps/backend/.env` (ajusta a tu entorno):
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=prueba_docuu
   DB_USERNAME=root
   DB_PASSWORD=
   ```
   Crea previamente la base de datos vacía (`prueba_docuu`).
4. Generar clave y preparar la base de datos:
   ```bash
   php artisan key:generate
   php artisan jwt:secret --force
   php artisan migrate --seed
   php artisan storage:link
   cd ../..   # volver a la raíz del repo
   ```

### 3) Levantar ambos servicios desde la carpeta raíz
Con la base de datos y el backend ya configurados, puedes levantar frontend y backend en paralelo desde la raíz usando Turbo:

```bash
npm run dev
```

Esto ejecuta, en paralelo:
- Backend: `apps/backend` → `php artisan serve --host=127.0.0.1 --port=8000`
- Frontend: `apps/frontend` → `ng serve --port 4200 --proxy-config proxy.conf.json`

Urls:
- Backend API: `http://127.0.0.1:8000`
- Frontend: `http://localhost:4200`

### Usuarios de prueba (semeados)
- Rol Admin: `admin@test.com` — contraseña: `password123`
- Rol Operator: `operator@test.com` — contraseña: `password123`
- Rol Viewer: `viewer@test.com` — contraseña: `password123`

Para autenticarte contra la API utiliza encabezado `Authorization: Bearer <token>` tras iniciar sesión.

Si prefieres ejecutar cada parte por separado o necesitas más detalle, consulta:
- `apps/backend/README_INSTALACION_WINDOWS.md`
- `apps/frontend/README_INSTALACION_WINDOWS.md`

### Problemas comunes
- Error de conexión MySQL: valida `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` en `apps/backend/.env`.
- Extensiones PHP: habilita `pdo_mysql` (o `pdo_sqlite`) en `php.ini`.
- CORS: el backend permite orígenes locales. Si cambias puertos, revisa `apps/backend/config/cors.php`.
- Puerto ocupado: cambia el puerto en `php artisan serve --port=XXXX` o inicia Angular con `--port 4300`.

### Scripts útiles
- Raíz (monorepo): `npm install`, `npm run dev`, `npm run build`
- Backend: `composer install`, `php artisan migrate --seed`, `php artisan serve`
- Frontend: `npm install`, `npm run dev`, `npm run build`


