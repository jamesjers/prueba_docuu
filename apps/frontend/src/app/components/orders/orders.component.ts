import { Component, signal, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

export interface Order {
  id: number;
  order_number: string;
  description: string;
  total: number;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss'
})
export class OrdersComponent implements OnInit {
  orders = signal<Order[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  
  private readonly backendUrl = 'http://127.0.0.1:8000';

  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.http.get<{ status: string; data: Order[] }>(`${this.backendUrl}/api/orders`).subscribe({
      next: (response) => {
        this.orders.set(response.data || []);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
        if (error.status === 401) {
          this.router.navigate(['/login']);
        } else {
          this.errorMessage.set('Error al cargar las órdenes');
        }
      }
    });
  }

  canCreateOrEdit(): boolean {
    return this.authService.hasAnyRole(['operator', 'admin']);
  }

  canDelete(): boolean {
    return this.authService.hasRole('admin');
  }

  createOrder() {
    // TODO: Implementar modal o navegación para crear orden
    alert('Funcionalidad de creación de orden próximamente');
  }

  editOrder(order: Order) {
    // TODO: Implementar modal o navegación para editar orden
    alert(`Editar orden: ${order.order_number}`);
  }

  deleteOrder(order: Order) {
    if (confirm(`¿Está seguro de eliminar la orden ${order.order_number}?`)) {
      this.http.delete(`${this.backendUrl}/api/orders/${order.id}`).subscribe({
        next: () => {
          this.loadOrders();
        },
        error: (error) => {
          alert('Error al eliminar la orden');
        }
      });
    }
  }

  logout() {
    this.authService.logout().subscribe();
  }
}

