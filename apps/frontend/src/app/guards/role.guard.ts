import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Obtener los roles permitidos desde los datos de la ruta
  const allowedRoles = route.data['roles'] as string[] || [];

  // Si no hay roles especificados, permitir acceso
  if (allowedRoles.length === 0) {
    return true;
  }

  // Verificar si el usuario está autenticado
  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  // Verificar si el usuario tiene alguno de los roles permitidos
  if (authService.hasAnyRole(allowedRoles)) {
    return true;
  }

  // Si no tiene los roles necesarios, redirigir a una página de acceso denegado
  router.navigate(['/unauthorized']);
  return false;
};

