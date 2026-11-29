export type Category = {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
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
  categoria?: Category | null;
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
  updated_at?: string;
  items: OrderLine[];
};

export type Paginated<T> = {
  total: number;
  items: T[];
};

export type OrderSummary = {
  pendientes: number;
  en_preparacion: number;
  entregados: number;
  cancelados: number;
  pedidos_hoy: number;
  ingresos_entregados: number;
};

export type CategoryFormValues = {
  nombre: string;
  descripcion: string;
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

// DTO enviado al backend: descripcion e imagen_url admiten null.
export type ProductPayload = Omit<ProductFormValues, 'descripcion' | 'imagen_url'> & {
  descripcion: string | null;
  imagen_url: string | null;
};

export const money = (amount: number): string =>
  amount.toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  });

export const statusLabel: Record<OrderStatus, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};
