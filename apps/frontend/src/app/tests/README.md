# Tests de Autenticación y Autorización

## 📋 Descripción

Este directorio contiene los tests unitarios e integración que verifican que todos los requisitos de autenticación y autorización se cumplan correctamente.

## 🧪 Archivos de Tests

### Tests Unitarios

1. **`../services/auth.service.spec.ts`**
   - Tests del servicio de autenticación
   - Verifica almacenamiento de tokens
   - Verifica login, logout, refresh
   - Verifica verificación de roles

2. **`../interceptors/auth.interceptor.spec.ts`**
   - Tests del interceptor HTTP
   - Verifica agregado de token Bearer
   - Verifica manejo de errores 401
   - Verifica flujo de refresh

3. **`../guards/auth.guard.spec.ts`**
   - Tests del guard de autenticación
   - Verifica protección de rutas
   - Verifica redirección a login

4. **`../guards/role.guard.spec.ts`**
   - Tests del guard de roles
   - Verifica control de acceso por roles
   - Verifica permisos de viewer/operator/admin

5. **`../components/login/login.component.spec.ts`**
   - Tests del componente de login
   - Verifica validación de formulario
   - Verifica manejo de errores

6. **`../components/orders/orders.component.spec.ts`**
   - Tests del componente de órdenes
   - Verifica control de acceso por roles
   - Verifica mostrar/ocultar botones

### Tests de Integración

7. **`auth-integration.spec.ts`**
   - Tests end-to-end del flujo de autenticación
   - Verifica criterios de aceptación completos
   - Verifica interacción entre componentes

## 🚀 Ejecutar Tests

### Ejecutar todos los tests
```bash
npm test
```

### Ejecutar tests en modo watch
```bash
npm run test -- --watch
```

### Ejecutar tests con cobertura
```bash
npm run test -- --code-coverage
```

### Ejecutar tests específicos
```bash
npm run test -- --include='**/auth.service.spec.ts'
```

## ✅ Criterios de Aceptación Verificados

### Almacenamiento y envío de token
- ✅ Guardar access_token en memoria + localStorage
- ✅ HttpInterceptor agrega Authorization: Bearer <token> en /api/**
- ✅ No agrega token en /api/auth/login

### Manejo de sesión
- ✅ Redirigir a /login si no hay token o si backend responde 401
- ✅ Refresh automático del token ante 401 por expiración (una sola reintento)
- ✅ Logout: limpiar storage y estado
- ✅ Refresh funciona sin loops ni pérdidas de estado

### Protección de rutas
- ✅ AuthGuard para módulos protegidos
- ✅ RoleGuard simple para operator/admin
- ✅ Bloquea acceso a rutas protegidas sin sesión

### Pantallas mínimas
- ✅ Login (email, password) con manejo de errores
- ✅ Indicador visible de sesión iniciada

### Acceso a recursos
- ✅ No se puede acceder a /api/orders/** sin token válido (401)
- ✅ viewer solo puede listar y ver
- ✅ operator/admin pueden crear/editar/eliminar
- ✅ Interceptor maneja 401 de forma amigable

## 📊 Cobertura Esperada

- AuthService: >90%
- AuthInterceptor: >85%
- AuthGuard: >90%
- RoleGuard: >85%
- LoginComponent: >80%
- OrdersComponent: >75%

## 🔍 Estructura de los Tests

Cada archivo de test sigue esta estructura:

```typescript
describe('Feature Name', () => {
  describe('Specific Functionality', () => {
    it('should do something specific', () => {
      // Arrange
      // Act
      // Assert
    });
  });
});
```

## 📝 Notas

- Los tests usan `HttpClientTestingModule` para mockear peticiones HTTP
- Los tests limpian localStorage después de cada ejecución
- Los tests verifican tanto el comportamiento exitoso como los casos de error
- Los tests de integración verifican que todos los componentes trabajen juntos

