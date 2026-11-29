import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartItem = {
  producto_id: number;
  nombre: string;
  precio_unitario: number;
  cantidad: number;
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (productId: number) => void;
  qty: (productId: number, quantity: number) => void;
  clear: () => void;
  total: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) =>
        set((state) => {
          const existing = state.items.find(
            (current) => current.producto_id === item.producto_id,
          );

          if (existing) {
            return {
              items: state.items.map((current) =>
                current.producto_id === item.producto_id
                  ? { ...current, cantidad: current.cantidad + item.cantidad }
                  : current,
              ),
            };
          }

          return { items: [...state.items, { ...item }] };
        }),
      remove: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.producto_id !== productId),
        })),
      qty: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.producto_id === productId
              ? { ...item, cantidad: Math.max(1, Math.floor(quantity)) }
              : item,
          ),
        })),
      clear: () => set({ items: [] }),
      total: () =>
        get().items.reduce(
          (sum, item) => sum + item.precio_unitario * item.cantidad,
          0,
        ),
    }),
    {
      name: 'foodstore-cart',
    },
  ),
);
