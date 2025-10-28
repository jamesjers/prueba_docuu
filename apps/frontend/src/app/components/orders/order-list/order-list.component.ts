import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { OrderService, Order } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { ErrorHandlerService } from '../../../services/error-handler.service';
import { UiService } from '../../../services/ui.service';
import { getStatusLabel, getStatusBadgeClass } from '../../../utils/order.util';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.scss'
})
export class OrderListComponent implements OnInit {
  private orderService = inject(OrderService);
  private router = inject(Router);
  private errorHandler = inject(ErrorHandlerService);
  private ui = inject(UiService);
  
  authService = inject(AuthService);

  // Estado del componente
  orders = signal<Order[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Paginación
  currentPage = signal(1);
  perPage = signal(10);
  total = signal(0);
  lastPage = signal(1);

  ngOnInit() {
    this.loadOrders();
  }

  /**
   * Cargar listado de órdenes
   */
  loadOrders() {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.orderService.getOrders(this.currentPage(), this.perPage()).subscribe({
      next: (response) => {
        this.orders.set(response.data || []);
        this.total.set(response.meta.total);
        this.lastPage.set(response.meta.last_page);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(this.errorHandler.getErrorMessage(error));
        console.error('Error al cargar órdenes:', error);
      }
    });
  }

  /**
   * Navegar a una página específica
   */
  goToPage(page: number) {
    if (page >= 1 && page <= this.lastPage()) {
      this.currentPage.set(page);
      this.loadOrders();
    }
  }

  /**
   * Navegar al formulario de creación
   */
  createOrder() {
    this.router.navigate(['/orders/new']);
  }

  /**
   * Navegar al formulario de edición
   */
  editOrder(order: Order) {
    this.router.navigate(['/orders/edit', order.id]);
  }

  /**
   * Navegar a la vista de detalle
   */
  viewOrder(order: Order) {
    this.router.navigate(['/orders', order.id]);
  }

  /**
   * Eliminar una orden con confirmación
   */
  async deleteOrder(order: Order) {
    const confirmed = await this.ui.confirm({
      title: 'Eliminar orden',
      text: `¿Está seguro de eliminar la orden del cliente ${order.client_name}?`,
      icon: 'warning',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (!confirmed) return;

    this.orderService.deleteOrder(order.id!).subscribe({
      next: () => {
        this.ui.toast({ title: 'Orden eliminada', icon: 'success' });
        this.loadOrders();
      },
      error: (error) => {
        this.ui.alert({ title: 'Error al eliminar', text: this.errorHandler.getErrorMessage(error), icon: 'error' });
      }
    });
  }

  /**
   * Verificar permisos para crear/editar
   */
  canCreateOrEdit(): boolean {
    return this.authService.hasAnyRole(['operator', 'admin']);
  }

  /**
   * Verificar permisos para eliminar
   */
  canDelete(): boolean {
    return this.authService.hasRole('admin');
  }

  /**
   * Cerrar sesión
   */
  logout() {
    this.authService.logout().subscribe();
  }

  /**
   * Obtener números de páginas para la paginación
   */
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const totalPages = this.lastPage();
    const current = this.currentPage();
    
    // Mostrar máximo 5 páginas
    let start = Math.max(1, current - 2);
    let end = Math.min(totalPages, current + 2);
    
    // Ajustar si estamos cerca del inicio o final
    if (end - start < 4) {
      if (start === 1) {
        end = Math.min(5, totalPages);
      } else {
        start = Math.max(1, totalPages - 4);
      }
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  // Exponer funciones utilitarias para el template
  getStatusLabel(status: string): string {
    return getStatusLabel(status);
  }

  getStatusBadgeClass(status: string): string {
    return getStatusBadgeClass(status);
  }
}
