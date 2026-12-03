import { createContext, useContext, useState, ReactNode } from 'react';
import type { Customization } from '../lib/customization';

export type CartItem = import("../lib/cartItem").CartItemJSON;

type AddInput = CartItem;

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: AddInput) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const add: CartContextValue["add"] = (input) => {
    setItems((prev) => [...prev, input as CartItem]);
  };

  const clear = () => setItems([]);
  const total = items.reduce((s, it) => s + (it.price ?? 0), 0);

  return (
    <CartContext.Provider value={{ items, count: items.length, total, add, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
