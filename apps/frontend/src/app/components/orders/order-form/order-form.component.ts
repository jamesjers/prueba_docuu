import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { OrderService, Order } from '../../../services/order.service';
import { ErrorHandlerService } from '../../../services/error-handler.service';
import { formatDateForInput } from '../../../utils/order.util';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UiService } from '../../../services/ui.service';
import { of } from 'rxjs';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order-form.component.html',
  styleUrl: './order-form.component.scss'
})
export class OrderFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private errorHandler = inject(ErrorHandlerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private ui = inject(UiService);

  orderForm!: FormGroup;
  isEditMode = signal(false);
  orderId = signal<number | null>(null);
  isLoading = signal(false);
  isSaving = signal(false);
  errorMessage = signal<string | null>(null);

  ngOnInit() {
    this.initForm();

    // Verificar si estamos editando
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.orderId.set(Number(id));
      this.isEditMode.set(true);
      this.loadOrder(Number(id));
    }

    this.setupDuplicateValidation();
  }

  initForm() {
    this.orderForm = this.fb.group({
      client_name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      status: ['pending', [Validators.required]],
      delivery_date: ['', [Validators.required, this.futureDateValidator]]
    });
  }

  setupDuplicateValidation() {
    const clientNameControl = this.orderForm.get('client_name');
    const deliveryDateControl = this.orderForm.get('delivery_date');

    if (clientNameControl && deliveryDateControl) {
      clientNameControl.valueChanges.pipe(
        debounceTime(500),
        distinctUntilChanged()
      ).subscribe(() => this.checkDuplicate());

      deliveryDateControl.valueChanges.pipe(
        debounceTime(500),
        distinctUntilChanged()
      ).subscribe(() => this.checkDuplicate());
    }
  }

  checkDuplicate() {
    const clientName = this.orderForm.get('client_name')?.value;
    const deliveryDate = this.orderForm.get('delivery_date')?.value;

    if (clientName && deliveryDate) {
      this.orderService.checkDuplicate(
        clientName, 
        deliveryDate, 
        this.orderId() || undefined
      ).subscribe({
        next: (isDuplicate) => {
          if (isDuplicate) {
            this.orderForm.get('client_name')?.setErrors({ duplicateOrder: true });
          } else {
            const control = this.orderForm.get('client_name');
            if (control && control.hasError('duplicateOrder')) {
              control.setErrors({ duplicateOrder: null });
              control.updateValueAndValidity();
            }
          }
        }
      });
    }
  }

  loadOrder(id: number) {
    this.isLoading.set(true);
    this.orderService.getOrder(id).subscribe({
      next: (response) => {
        const order = response.data;
        this.orderForm.patchValue({
          client_name: order.client_name,
          description: order.description,
          status: order.status,
          delivery_date: formatDateForInput(order.delivery_date)
        });
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(this.errorHandler.getErrorMessage(error));
        this.isLoading.set(false);
      }
    });
  }

  onSubmit() {
    if (this.orderForm.valid && !this.orderForm.get('client_name')?.hasError('duplicateOrder')) {
      this.isSaving.set(true);
      this.errorMessage.set(null);

      const formData = this.orderForm.value;

      const operation = this.isEditMode() 
        ? this.orderService.updateOrder(this.orderId()!, formData)
        : this.orderService.createOrder(formData);

      operation.subscribe({
        next: () => {
          this.ui.toast({ title: this.isEditMode() ? 'Orden actualizada' : 'Orden creada', icon: 'success' });
          this.router.navigate(['/orders']);
        },
        error: (error) => {
          this.isSaving.set(false);
          this.errorMessage.set(this.errorHandler.getErrorMessage(error));
          this.ui.alert({ title: 'Error', text: this.errorMessage() ?? 'No se pudo guardar', icon: 'error' });
        }
      });
    } else {
      Object.keys(this.orderForm.controls).forEach(key => {
        this.orderForm.get(key)?.markAsTouched();
      });
    }
  }

  cancel() {
    this.router.navigate(['/orders']);
  }

  futureDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const date = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) {
      return { pastDate: true };
    }

    return null;
  }

  get clientNameError(): string | null {
    const control = this.orderForm.get('client_name');
    if (control?.hasError('required') && control?.touched) {
      return 'El nombre del cliente es obligatorio';
    }
    if (control?.hasError('maxlength')) {
      return 'El nombre no puede exceder los 100 caracteres';
    }
    if (control?.hasError('duplicateOrder')) {
      return 'Ya existe una orden con este cliente y fecha de entrega';
    }
    return null;
  }

  get descriptionError(): string | null {
    const control = this.orderForm.get('description');
    if (control?.hasError('required') && control?.touched) {
      return 'La descripción es obligatoria';
    }
    if (control?.hasError('maxlength')) {
      return 'La descripción no puede exceder los 500 caracteres';
    }
    return null;
  }

  get deliveryDateError(): string | null {
    const control = this.orderForm.get('delivery_date');
    if (control?.hasError('required') && control?.touched) {
      return 'La fecha de entrega es obligatoria';
    }
    if (control?.hasError('pastDate')) {
      return 'La fecha de entrega debe ser hoy o una fecha futura';
    }
    return null;
  }
}
