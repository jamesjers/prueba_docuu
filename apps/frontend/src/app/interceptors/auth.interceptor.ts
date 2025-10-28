import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { UiService } from '../services/ui.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const ui = inject(UiService);

  // Agregar token a las peticiones a la API (excepto login)
  // Soporta tanto URLs absolutas como relativas
  const isApiRequest = req.url.includes('127.0.0.1:8000/api/') || req.url.startsWith('/api/');
  const isLogin = req.url.includes('/auth/login');
  
  if (isApiRequest && !isLogin) {
    const token = authService.getToken();
    
    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Manejar errores 401 (No autorizado)
      const isApiRequestError = req.url.includes('127.0.0.1:8000/api/') || req.url.startsWith('/api/');
      const isLoginError = req.url.includes('/auth/login');
      
      if (error.status === 401 && isApiRequestError && !isLoginError) {
        // No intentar refresh en endpoints de auth/logout o auth/me
        if (req.url.includes('/auth/logout') || req.url.includes('/auth/me')) {
          // Limpiar autenticación y redirigir al login
          authService.logout().subscribe(() => {
            ui.alert({ title: 'Sesión expirada', text: 'Vuelve a iniciar sesión.', icon: 'warning' });
          });
          return throwError(() => error);
        }

        // Intentar refrescar el token una sola vez
        return authService.refreshToken().pipe(
          switchMap(() => {
            // Reintentar la petición original con el nuevo token
            const newToken = authService.getToken();
            if (newToken) {
              const clonedRequest = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`
                }
              });
              return next(clonedRequest);
            }
            return throwError(() => error);
          }),
          catchError(() => {
            // Si el refresh falla, limpiar autenticación
            authService.logout().subscribe(() => {
              ui.alert({ title: 'Sesión expirada', text: 'Vuelve a iniciar sesión.', icon: 'warning' });
            });
            return throwError(() => error);
          })
        );
      }

      // Para otros errores globales, mostrar notificación suave
      if (error.status >= 500) {
        ui.toast({ title: 'Error del servidor', icon: 'error' });
      }
      return throwError(() => error);
    })
  );
};
