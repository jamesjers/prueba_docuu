import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  status: string;
  data: {
    access_token: string;
    token_type: string;
    expires_in: number;
    user: User;
  };
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'viewer' | 'operator' | 'admin';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  // URL base del backend
  private readonly backendUrl = 'http://127.0.0.1:8000';

  // Estado reactivo de autenticación
  private readonly isAuthenticatedSignal = signal<boolean>(false);
  private readonly currentUserSignal = signal<User | null>(null);
  private readonly tokenSignal = signal<string | null>(null);
  private readonly isRefreshingSignal = signal<boolean>(false);

  // Signals públicos de solo lectura
  readonly isAuthenticated = this.isAuthenticatedSignal.asReadonly();
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isRefreshing = this.isRefreshingSignal.asReadonly();

  // Computed para verificar roles
  readonly isAdmin = computed(() => this.currentUser()?.role === 'admin');
  readonly isOperator = computed(() => this.currentUser()?.role === 'operator');
  readonly isViewer = computed(() => this.currentUser()?.role === 'viewer');

  constructor() {
    // Intentar cargar el estado de autenticación desde localStorage al inicializar
    this.loadAuthFromStorage();
  }

  /**
   * Iniciar sesión
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    const loginUrl = `${this.backendUrl}/api/auth/login`;
    
    return this.http.post<AuthResponse>(loginUrl, credentials).pipe(
      tap({
        next: (response) => {
          if (response.status === 'success' && response.data.access_token) {
            this.setAuthData(response.data.access_token, response.data.user);
          }
        }
      })
    );
  }

  /**
   * Cerrar sesión
   */
  logout(): Observable<void> {
    return new Observable(observer => {
      // Llamar al endpoint de logout si hay token
      if (this.tokenSignal()) {
        this.http.post(`${this.backendUrl}/api/auth/logout`, {}).subscribe({
          next: () => {
            this.clearAuthData();
            observer.next();
            observer.complete();
          },
          error: () => {
            // Limpiar datos localmente incluso si el backend falla
            this.clearAuthData();
            observer.next();
            observer.complete();
          }
        });
      } else {
        this.clearAuthData();
        observer.next();
        observer.complete();
      }
    });
  }

  /**
   * Obtener información del usuario actual
   */
  getCurrentUser(): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${this.backendUrl}/api/auth/me`).pipe(
      tap(response => {
        if (response.status === 'success' && response.data.user) {
          // Actualizar usuario sin cambiar el token
          this.currentUserSignal.set(response.data.user);
        }
      })
    );
  }

  /**
   * Refrescar el token
   */
  refreshToken(): Observable<void> {
    this.isRefreshingSignal.set(true);

    return this.http.post<AuthResponse>(`${this.backendUrl}/api/auth/refresh`, {}).pipe(
      tap({
        next: (response) => {
          if (response.status === 'success' && response.data.access_token) {
            this.setAuthData(response.data.access_token, response.data.user);
          }
          this.isRefreshingSignal.set(false);
        },
        error: () => {
          this.isRefreshingSignal.set(false);
        }
      }),
      map(() => undefined)
    );
  }

  /**
   * Obtener el token actual
   */
  getToken(): string | null {
    return this.tokenSignal();
  }

  /**
   * Verificar si tiene un rol específico
   */
  hasRole(role: string): boolean {
    return this.currentUser()?.role === role;
  }

  /**
   * Verificar si tiene alguno de los roles especificados
   */
  hasAnyRole(roles: string[]): boolean {
    return roles.includes(this.currentUser()?.role || '');
  }

  /**
   * Establecer datos de autenticación
   */
  private setAuthData(token: string, user: User): void {
    this.tokenSignal.set(token);
    this.currentUserSignal.set(user);
    this.isAuthenticatedSignal.set(true);

    // Persistir en localStorage (única vez)
    try {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));
    } catch (e) {
      console.error('Error al guardar en localStorage:', e);
    }
  }

  /**
   * Limpiar datos de autenticación
   */
  private clearAuthData(): void {
    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
    this.isAuthenticatedSignal.set(false);
    this.isRefreshingSignal.set(false);

    // Limpiar localStorage
    try {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    } catch (e) {
      console.error('Error al limpiar localStorage:', e);
    }

    // Redirigir al login
    this.router.navigate(['/login']);
  }

  /**
   * Cargar datos de autenticación desde localStorage
   */
  private loadAuthFromStorage(): void {
    try {
      const token = localStorage.getItem('auth_token');
      const userStr = localStorage.getItem('auth_user');

      if (token && userStr) {
        const user = JSON.parse(userStr);
        this.tokenSignal.set(token);
        this.currentUserSignal.set(user);
        this.isAuthenticatedSignal.set(true);

        // Verificar si el token sigue siendo válido obteniendo el usuario actual
        this.getCurrentUser().subscribe({
          error: () => {
            // Si falla, limpiar datos
            this.clearAuthData();
          }
        });
      }
    } catch (e) {
      console.error('Error al cargar desde localStorage:', e);
      this.clearAuthData();
    }
  }
}

