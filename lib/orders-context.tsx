"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useEffect,
} from "react";
import { Order } from "./types";
import { mockOrders } from "./data";

type OrdersContextType = {
  orders: Order[];
  addOrder: (order: Order) => void;
  removeOrder: (orderId: string) => void;
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
  recentOrderId: string | null;
  clearRecentOrderId: () => void;
};

const OrdersContext = createContext<OrdersContextType | null>(null);

const STORAGE_KEY = "lacascias_live_orders";
const RECENT_ORDER_KEY = "lacascias_recent_order";

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [recentOrderId, setRecentOrderId] = useState<string | null>(null);

  // Load orders from localStorage on mount (client-side only)
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const liveOrders = JSON.parse(saved);
        setOrders([...liveOrders, ...mockOrders]);
      } catch {
        setOrders(mockOrders);
      }
    }

    const savedRecent = localStorage.getItem(RECENT_ORDER_KEY);
    if (savedRecent) {
      setRecentOrderId(savedRecent);
    }
  }, []);

  const addOrder = useCallback((order: Order) => {
    setOrders((prev) => {
      const updated = [order, ...prev];
      // Save live orders to localStorage (excluding mock orders)
      const liveOrders = updated.filter((o) => !o.id.startsWith("ord-"));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(liveOrders));
      return updated;
    });
    setRecentOrderId(order.id);
    localStorage.setItem(RECENT_ORDER_KEY, order.id);
  }, []);

  const removeOrder = useCallback((orderId: string) => {
    setOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      const liveOrders = updated.filter((o) => !o.id.startsWith("ord-"));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(liveOrders));
      return updated;
    });
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: Order["status"]) => {
    setOrders((prev) => {
      const updated = prev.map((o) => (o.id === orderId ? { ...o, status } : o));
      const liveOrders = updated.filter((o) => !o.id.startsWith("ord-"));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(liveOrders));
      return updated;
    });
  }, []);

  const clearRecentOrderId = useCallback(() => {
    setRecentOrderId(null);
    localStorage.removeItem(RECENT_ORDER_KEY);
  }, []);

  return (
    <OrdersContext.Provider
      value={{
        orders,
        addOrder,
        removeOrder,
        updateOrderStatus,
        recentOrderId,
        clearRecentOrderId,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error("useOrders must be used within OrdersProvider");
  }
  return context;
}
