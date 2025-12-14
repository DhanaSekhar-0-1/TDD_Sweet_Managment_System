// src/store/cartStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Sweet } from '../types';

export interface CartItem {
  sweet: Sweet;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (sweet: Sweet, quantity: number) => void;
  removeItem: (sweetId: number) => void;
  updateQuantity: (sweetId: number, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      itemCount: 0,

      addItem: (sweet: Sweet, quantity: number) => {
        const { items } = get();
        const existingItem = items.find((item) => item.sweet.id === sweet.id);

        let newItems: CartItem[];

        if (existingItem) {
          // Update quantity of existing item
          newItems = items.map((item) =>
            item.sweet.id === sweet.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          // Add new item
          newItems = [...items, { sweet, quantity }];
        }

        // Calculate total and item count
        const total = newItems.reduce(
          (sum, item) => sum + Number(item.sweet.price) * item.quantity,
          0
        );
        const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);

        set({ items: newItems, total, itemCount });
      },

      removeItem: (sweetId: number) => {
        const { items } = get();
        const newItems = items.filter((item) => item.sweet.id !== sweetId);

        // Calculate total and item count
        const total = newItems.reduce(
          (sum, item) => sum + Number(item.sweet.price) * item.quantity,
          0
        );
        const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);

        set({ items: newItems, total, itemCount });
      },

      updateQuantity: (sweetId: number, quantity: number) => {
        const { items } = get();

        if (quantity <= 0) {
          // Remove item if quantity is 0 or less
          get().removeItem(sweetId);
          return;
        }

        const newItems = items.map((item) =>
          item.sweet.id === sweetId
            ? { ...item, quantity: Math.min(quantity, item.sweet.quantity) }
            : item
        );

        // Calculate total and item count
        const total = newItems.reduce(
          (sum, item) => sum + Number(item.sweet.price) * item.quantity,
          0
        );
        const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);

        set({ items: newItems, total, itemCount });
      },

      clearCart: () => {
        set({ items: [], total: 0, itemCount: 0 });
      },
    }),
    {
      name: 'cart-storage', // localStorage key
      partialize: (state) => ({
        items: state.items,
      }),
      // Recalculate total and itemCount on hydration
      onRehydrateStorage: () => (state) => {
        if (state) {
          const total = state.items.reduce(
            (sum, item) => sum + Number(item.sweet.price) * item.quantity,
            0
          );
          const itemCount = state.items.reduce(
            (sum, item) => sum + item.quantity,
            0
          );
          state.total = total;
          state.itemCount = itemCount;
        }
      },
    }
  )
);
 