## Preguntas y Respuestas Técnicas

### 1) Si el sistema debiera procesar más de 100.000 órdenes diarias, ¿qué cambios harías en la arquitectura del backend para asegurar rendimiento, observabilidad y mantenibilidad? Indica patrones o tecnologías concretas.

#### Propuesta general
Planteo dos caminos que se complementan:
- (A) Optimizar el sistema actual para subir rendimiento rápido sin reescribir.
- (B) Separar responsabilidades (lectura/escritura + asíncronos) para crecer ordenado cuando el volumen lo requiera.

#### Opción A — Exprimir lo que ya tenemos
- **BD**: índices en campos de búsqueda, consultas selectivas, separación R/W cuando aplique (read-replicas).
- **Caché (Redis)**: cachear por minutos listados/consultas frecuentes y resultados de agregaciones.
- **Colas**: mover tareas pesadas (notificaciones, integraciones, validaciones) a segundo plano (Laravel Queues + Redis/SQS).
- **Escalado**: más réplicas del servicio detrás de un balanceador (Nginx/ALB), health checks y auto-scaling.
- **Observabilidad**: métricas (Prometheus), trazas (OpenTelemetry + Jaeger/Tempo), logs estructurados (ELK/EFK).

Por qué: impacto rápido con pocos cambios; aumenta throughput sin complejidad extra.

Cuándo: resultados inmediatos y crecimiento “controlado”.

#### Opción B — Dividir para vencer
- **CQRS light**: separar escrituras (consistencia y validaciones) de lecturas (modelo optimizado para listados/filtros, proyecciones).
- **Eventos**: al crear/actualizar una orden, disparar eventos y procesos asíncronos (Domain Events + Event Bus) para no bloquear al usuario.
- **Escalar por pieza**: aumentar réplicas únicamente del servicio que sufre (p. ej., lectura) y escalar workers de colas.
- **Almacenamiento**: particionado/sharding por cliente/fecha si el volumen lo exige; índices compuestos bien pensados.

Por qué: mantiene la plataforma limpia al crecer y facilita integraciones.

Cuándo: alto tráfico sostenido o múltiples integraciones externas.

Tecnologías/patrones concretos sugeridos:
- Laravel 12 (actual), Redis para cache/colas, MySQL con réplicas de lectura.
- Prometheus + Grafana (métricas), OpenTelemetry + Jaeger, logs JSON en stdout hacia ELK/EFK.
- Nginx/ALB como balanceador; contenedores (Docker) y orquestación (Kubernetes) para despliegue y auto-escalado.

---

### 2) ¿Cómo implementarías una capa de autenticación y autorización segura para estos endpoints sin deteriorar la experiencia de usuario? Explica brevemente el flujo propuesto (por ejemplo, JWT con refresh tokens, roles/permisos, guards en Angular).

#### Enfoque recomendado: Laravel Sanctum con cookies HttpOnly
Usar Laravel Sanctum con cookies HttpOnly + SameSite y CSRF habilitado. Es nativo del ecosistema, viene integrado con Breeze/Jetstream y encaja bien con Angular.

#### Flujo
1. Login → el backend emite cookie segura (no accesible por JS) y setea CSRF.
2. El navegador envía esa cookie en cada request automáticamente.
3. El backend valida sesión y aplica roles/permisos (Policies/Gates o Spatie Permissions).
4. En Angular se activa `withCredentials`. Si FE y BE están en dominios distintos, configurar CORS y atributos de cookie (Secure, SameSite).

#### Ventajas
- Incluido en Laravel: soporte oficial y menos piezas que coordinar.
- Menor superficie ante XSS: la cookie no es accesible por JS.
- UX simple: sin manejar access/refresh tokens manualmente; sesiones claras.
- RBAC directo: roles/permisos en backend; en FE sólo ocultar lo que no aplica (guards).

#### Resultado
Seguridad práctica + experiencia fluida + mantenimiento sencillo, usando herramientas nativas del framework.

Nota: Si se requiere autenticación totalmente stateless entre múltiples dominios/servicios, se puede optar por **JWT con refresh tokens rotativos**, tiempos de vida cortos, lista de revocación y almacenamiento de refresh en cookie HttpOnly, como en el proyecto desarrollado.


