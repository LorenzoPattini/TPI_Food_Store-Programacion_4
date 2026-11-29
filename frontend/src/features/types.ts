export type Role = 'user' | 'admin';

export type Category = {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
};

export type CategoryFormValues = {
  nombre: string;
  descripcion: string;
};

export type Product = {
  id: number;
  categoria_id: number;
  nombre: string;
  descripcion: string | null;
  precio_base: number;
  imagen_url: string | null;
  stock: number;
  disponible: boolean;
  activo: boolean;
  categoria: Category | null;
};

export type ProductFormValues = {
  categoria_id: number;
  nombre: string;
  descripcion: string;
  precio_base: number;
  imagen_url: string;
  stock: number;
  disponible: boolean;
};

export type ProductPayload = {
  categoria_id: number;
  nombre: string;
  descripcion: string | null;
  precio_base: number;
  imagen_url: string | null;
  stock: number;
  disponible: boolean;
};

export type Paginated<T> = {
  total: number;
  items: T[];
};

export type OrderStatus =
  | 'PENDIENTE'
  | 'EN_PREPARACION'
  | 'ENTREGADO'
  | 'CANCELADO';

export type PaymentMethod = 'EFECTIVO' | 'TRANSFERENCIA';

export type OrderLine = {
  producto_id: number;
  nombre_producto: string;
  precio_unitario: number;
  cantidad: number;
  subtotal: number;
};

export type Order = {
  id: number;
  usuario_id: number;
  estado: OrderStatus;
  forma_pago: PaymentMethod;
  direccion_entrega: string;
  notas: string | null;
  total: number;
  created_at: string;
  updated_at: string;
  items: OrderLine[];
};

export type OrderSummary = {
  pendientes: number;
  en_preparacion: number;
  entregados: number;
  cancelados: number;
  pedidos_hoy: number;
  ingresos_entregados: number;
};

export const statusLabel: Record<OrderStatus, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

export function money(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 2,
  }).format(value);
}