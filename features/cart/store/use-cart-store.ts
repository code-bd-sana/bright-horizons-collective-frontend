import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  category?: string;
  resourceType?: string;
  imageUrl?: string;
  href: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => 'added' | 'exists';
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const existing = get().items.some((entry) => entry.id === item.id);
        if (existing) {
          return 'exists';
        }
        set((state) => ({
          items: [...state.items, { ...item, quantity: 1 }],
        }));
        return 'added';
      },

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((entry) => entry.id !== id),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'bhc_cart_storage',
    }
  )
);

const emptySubscribe = () => () => {};

export function useHasMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
