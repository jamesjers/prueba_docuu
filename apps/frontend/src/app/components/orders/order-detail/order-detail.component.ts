import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { OrderService, Order } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { ErrorHandlerService } from '../../../services/error-handler.service';
import { UiService } from '../../../services/ui.service';
import { getStatusLabel, getStatusBadgeClass } from '../../../utils/order.util';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.scss'
})
export class OrderDetailComponent implements OnInit {
  private orderService = inject(OrderService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private errorHandler = inject(ErrorHandlerService);
  private ui = inject(UiService);
  
  authService = inject(AuthService);

  order = signal<Order | null>(null);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOrder(Number(id));
    } else {
      this.router.navigate(['/orders']);
    }
  }

  loadOrder(id: number) {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.orderService.getOrder(id).subscribe({
      next: (response) => {
        this.order.set(response.data);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(this.errorHandler.getErrorMessage(error));
      }
    });
  }

  editOrder() {
    if (this.order()) {
      this.router.navigate(['/orders/edit', this.order()!.id]);
    }
  }

  goBack() {
    this.router.navigate(['/orders']);
  }

  canEdit(): boolean {
    return this.authService.hasAnyRole(['operator', 'admin']);
  }

  // Exponer funciones utilitarias para el template
  getStatusBadgeClass(status: string): string {
    return getStatusBadgeClass(status);
  }

  getStatusLabel(status: string): string {
    return getStatusLabel(status);
  }
}

