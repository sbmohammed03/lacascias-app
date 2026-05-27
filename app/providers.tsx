"use client";

import { ReactNode } from "react";
import { CartProvider } from "@/lib/cart-context";
import { OrdersProvider } from "@/lib/orders-context";
import { ToastProvider } from "@/lib/toast-context";
import { ToastContainer } from "@/components/toast-container";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <OrdersProvider>
      <ToastProvider>
        <CartProvider>{children}</CartProvider>
        <ToastContainer />
      </ToastProvider>
    </OrdersProvider>
  );
}
