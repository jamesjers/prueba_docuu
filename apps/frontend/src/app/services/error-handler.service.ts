import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

/**
 * Servicio centralizado para el manejo de errores HTTP
 */
@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  /**
   * Extrae un mensaje de error amigable desde una respuesta HTTP
   */
  getErrorMessage(error: any): string {
    if (!error) {
      return 'Ha ocurrido un error inesperado';
    }

    // Error de respuesta HTTP
    if (error instanceof HttpErrorResponse) {
      return this.extractHttpError(error);
    }

    // Error con error.error
    if (error.error) {
      return this.extractHttpError(error);
    }

    // Error genérico
    return 'Ha ocurrido un error inesperado';
  }

  /**
   * Extrae mensajes de error desde una respuesta HTTP
   */
  private extractHttpError(error: HttpErrorResponse | any): string {
    const httpError = error.error || {};

    // 1. Prioridad: mensaje de error específico del backend
    if (httpError.errors?.message) {
      return httpError.errors.message;
    }

    // 2. Mensaje principal del backend
    if (httpError.message) {
      return httpError.message;
    }

    // 3. Primer error de validación del backend
    if (httpError.errors) {
      const firstError = Object.values(httpError.errors)[0];
      if (Array.isArray(firstError) && firstError.length > 0) {
        return firstError[0] as string;
      }
      if (typeof firstError === 'string') {
        return firstError;
      }
    }

    // 4. Mensajes por código de estado HTTP
    if (error.status) {
      return this.getStatusMessage(error.status);
    }

    // 5. Error genérico
    return 'Ha ocurrido un error inesperado';
  }

  /**
   * Obtiene un mensaje amigable según el código de estado HTTP
   */
  private getStatusMessage(status: number): string {
    switch (status) {
      case 400:
        return 'La petición no es válida';
      case 401:
        return 'No autorizado. Por favor, inicia sesión nuevamente';
      case 403:
        return 'No tienes permisos para realizar esta acción';
      case 404:
        return 'El recurso solicitado no existe';
      case 422:
        return 'Los datos enviados no son válidos';
      case 500:
        return 'Error interno del servidor';
      case 502:
        return 'Error de conexión con el servidor';
      case 503:
        return 'El servidor no está disponible temporalmente';
      default:
        return 'Ha ocurrido un error inesperado';
    }
  }

  /**
   * Obtiene el código de estado HTTP de un error
   */
  getStatusCode(error: any): number | null {
    if (error instanceof HttpErrorResponse) {
      return error.status;
    }
    if (error.status) {
      return error.status;
    }
    return null;
  }

  /**
   * Verifica si un error es un error de validación
   */
  isValidationError(error: any): boolean {
    const status = this.getStatusCode(error);
    return status === 422;
  }

  /**
   * Verifica si un error es de autenticación
   */
  isAuthError(error: any): boolean {
    const status = this.getStatusCode(error);
    return status === 401 || status === 403;
  }
}

