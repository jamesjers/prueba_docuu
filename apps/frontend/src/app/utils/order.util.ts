/**
 * Utilidades compartidas para órdenes
 */

export type OrderStatus = 'pending' | 'in_progress' | 'completed';

export interface StatusConfig {
  label: string;
  badgeClass: string;
}

/**
 * Configuración de estados de orden
 */
export const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  pending: {
    label: 'Pendiente',
    badgeClass: 'badge-pending'
  },
  in_progress: {
    label: 'En Progreso',
    badgeClass: 'badge-in-progress'
  },
  completed: {
    label: 'Completada',
    badgeClass: 'badge-completed'
  }
};

/**
 * Obtiene la configuración de un estado de orden
 */
export function getStatusConfig(status: string): StatusConfig {
  return ORDER_STATUS_CONFIG[status as OrderStatus] || {
    label: status,
    badgeClass: 'badge-default'
  };
}

/**
 * Obtiene el label de un estado de orden
 */
export function getStatusLabel(status: string): string {
  return getStatusConfig(status).label;
}

/**
 * Obtiene la clase CSS para el badge de un estado
 */
export function getStatusBadgeClass(status: string): string {
  return getStatusConfig(status).badgeClass;
}

/**
 * Valida si una fecha es futura o es hoy
 */
export function isFutureOrToday(date: Date | string): boolean {
  const checkDate = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  checkDate.setHours(0, 0, 0);
  return checkDate >= today;
}

/**
 * Formatea una fecha para el input HTML de tipo date
 */
export function formatDateForInput(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toISOString().split('T')[0];
}

