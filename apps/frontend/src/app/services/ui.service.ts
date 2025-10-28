import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon } from 'sweetalert2';

@Injectable({ providedIn: 'root' })
export class UiService {
  async confirm(options: {
    title?: string;
    text?: string;
    confirmButtonText?: string;
    cancelButtonText?: string;
    icon?: SweetAlertIcon;
  }): Promise<boolean> {
    const result = await Swal.fire({
      title: options.title ?? '¿Estás seguro?',
      text: options.text ?? '',
      icon: options.icon ?? 'warning',
      showCancelButton: true,
      confirmButtonText: options.confirmButtonText ?? 'Sí',
      cancelButtonText: options.cancelButtonText ?? 'Cancelar',
      reverseButtons: true,
      buttonsStyling: true,
    });
    return !!result.isConfirmed;
  }

  toast(options: { title: string; icon?: SweetAlertIcon; timerMs?: number }): void {
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: options.timerMs ?? 2200,
      timerProgressBar: true,
    });
    void Toast.fire({ icon: options.icon ?? 'success', title: options.title });
  }

  alert(options: { title: string; text?: string; icon?: SweetAlertIcon }): void {
    void Swal.fire({
      title: options.title,
      text: options.text ?? '',
      icon: options.icon ?? 'info',
      confirmButtonText: 'Aceptar',
    });
  }
}


