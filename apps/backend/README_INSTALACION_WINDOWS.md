## Backend (Laravel) - Instalación en Windows

### Requisitos
- PHP 8.2+
- Composer 2+
- Extensiones PHP: mbstring, openssl, pdo_mysql, tokenizer, xml, curl
- Motor de base de datos: MySQL 8+ (o MariaDB compatible)

### 1) Instalar dependencias
```bash
cd apps/backend
composer install
```

### 2) Configurar entorno `.env`
```bash
copy .env.example .env
```

Usaremos MySQL como base de datos por defecto. En `.env` configura:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=prueba_docuu
DB_USERNAME=root
DB_PASSWORD=
```
Crea la base de datos vacía antes de migrar.

### 3) Claves y migraciones
```bash
php artisan key:generate
php artisan jwt:secret --force
php artisan migrate --seed
php artisan storage:link
```

### 4) Ejecutar el servidor
```bash
php artisan serve --host=127.0.0.1 --port=8000
```
API disponible en `http://127.0.0.1:8000`.

### 5) Usuarios y datos de prueba
El `--seed` crea usuarios y órdenes de ejemplo definidos en `database/seeders`.

### 6) CORS y Autenticación JWT
- CORS: `config/cors.php` ya permite orígenes locales (4200). Ajusta si cambias puertos.
- JWT: el proyecto YA usa JWT con `tymon/jwt-auth`. El comando `php artisan jwt:secret` genera `JWT_SECRET` en tu `.env`. Para consumir la API debes enviar el header `Authorization: Bearer <token>`.

### 7) Tests
```bash
php artisan test
```

### 8) Problemas comunes
- "could not find driver": habilita `pdo_mysql` en tu `php.ini`.
- Error de conexión: valida `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`.
- Puerto en uso: cambia `--port=XXXX` en `php artisan serve`.


