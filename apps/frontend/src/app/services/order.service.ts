import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Order {
  id?: number;
  client_name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  delivery_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrderListResponse {
  data: Order[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface OrderResponse {
  data: Order;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private readonly backendUrl = 'http://127.0.0.1:8000/api';

  /**
   * Obtener listado de órdenes con paginación y filtros opcionales
   */
  getOrders(page: number = 1, perPage: number = 10, filters?: {
    client_name?: string;
    delivery_date?: string;
    exclude_id?: number;
  }): Observable<OrderListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    if (filters?.client_name) {
      params = params.set('client_name', filters.client_name);
    }

    if (filters?.delivery_date) {
      params = params.set('delivery_date', filters.delivery_date);
    }

    if (filters?.exclude_id) {
      params = params.set('exclude_id', filters.exclude_id.toString());
    }

    return this.http.get<OrderListResponse>(`${this.backendUrl}/orders`, { params });
  }

  /**
   * Obtener una orden por ID
   */
  getOrder(id: number): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${this.backendUrl}/orders/${id}`);
  }

  /**
   * Crear una nueva orden
   */
  createOrder(order: Order): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${this.backendUrl}/orders`, order);
  }

  /**
   * Actualizar una orden existente
   */
  updateOrder(id: number, order: Partial<Order>): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.backendUrl}/orders/${id}`, order);
  }

  /**
   * Eliminar una orden
   */
  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.backendUrl}/orders/${id}`);
  }

  /**
   * Verificar si existe una orden duplicada con el mismo client_name y delivery_date
   * Útil para validación en formularios
   */
  checkDuplicate(client_name: string, delivery_date: string, excludeId?: number): Observable<boolean> {
    const filters: any = { client_name, delivery_date };
    if (excludeId) {
      filters.exclude_id = excludeId;
    }

    return new Observable(observer => {
      this.getOrders(1, 1, filters).subscribe({
        next: (response) => {
          observer.next(response.data.length > 0);
          observer.complete();
        },
        error: () => {
          observer.next(false);
          observer.complete();
        }
      });
    });
  }
}

