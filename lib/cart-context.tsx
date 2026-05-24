"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { CartItem, MenuItem, TraySize, EventDetails } from "./types";

type CartContextType = {
  items: CartItem[];
  eventDetails: Partial<EventDetails>;
  addItem: (menuItem: MenuItem, traySize: TraySize, qty?: number) => void;
  removeItem: (menuItemId: string, traySize: TraySize) => void;
  updateQuantity: (menuItemId: string, traySize: TraySize, qty: number) => void;
  clearCart: () => void;
  setEventDetails: (details: Partial<EventDetails>) => void;
  totalItems: number;
  subtotal: number;
  tax: number;
  total: number;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [eventDetails, setEventDetailsState] = useState<Partial<EventDetails>>(
    {}
  );

  const addItem = useCallback((menuItem: MenuItem, traySize: TraySize, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.menuItem.id === menuItem.id && i.traySize === traySize
      );
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === menuItem.id && i.traySize === traySize
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { menuItem, traySize, quantity: qty }];
    });
  }, []);

  const removeItem = useCallback((menuItemId: string, traySize: TraySize) => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.menuItem.id === menuItemId && i.traySize === traySize)
      )
    );
  }, []);

  const updateQuantity = useCallback(
    (menuItemId: string, traySize: TraySize, qty: number) => {
      if (qty <= 0) {
        setItems((prev) =>
          prev.filter(
            (i) => !(i.menuItem.id === menuItemId && i.traySize === traySize)
          )
        );
      } else {
        setItems((prev) =>
          prev.map((i) =>
            i.menuItem.id === menuItemId && i.traySize === traySize
              ? { ...i, quantity: qty }
              : i
          )
        );
      }
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setEventDetailsState({});
  }, []);

  const setEventDetails = useCallback((details: Partial<EventDetails>) => {
    setEventDetailsState((prev) => ({ ...prev, ...details }));
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  const subtotal = items.reduce((sum, i) => {
    const tray = i.menuItem.trays.find((t) => t.size === i.traySize);
    return sum + (tray?.price ?? 0) * i.quantity;
  }, 0);

  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  return (
    <CartContext.Provider
      value={{
        items,
        eventDetails,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        setEventDetails,
        totalItems,
        subtotal,
        tax,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
