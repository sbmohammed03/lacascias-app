"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Nav } from "@/components/nav";
import { useCart } from "@/lib/cart-context";

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal, tax, total } = useCart();

  const allAllergens = Array.from(
    new Set(items.flatMap((i) => i.menuItem.allergens))
  );

  const totalServings = items.reduce((sum, i) => {
    const tray = i.menuItem.trays.find((t) => t.size === i.traySize);
    if (!tray) return sum;
    const match = tray.servings.match(/(\d+)/);
    const perTray = match ? parseInt(match[1]) : 0;
    return sum + perTray * i.quantity;
  }, 0);

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Nav />
        <main className="flex-1 flex flex-col items-center justify-center gap-6 px-4 text-center">
          <div className="text-6xl">🛒</div>
          <div>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Your cart is empty
            </h2>
            <p className="text-muted-foreground mb-6">
              Browse our catering menu and add trays to get started.
            </p>
          </div>
          <Link href="/menu">
            <Button size="lg" className="gap-2">
              <ShoppingBag className="w-4 h-4" />
              Browse Menu
            </Button>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="mb-8">
          <Link
            href="/menu"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Menu
          </Link>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Your Catering Order
          </h1>
          <p className="text-muted-foreground mt-1">
            Estimated to serve{" "}
            <strong className="text-foreground">{totalServings}+</strong> guests
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const tray = item.menuItem.trays.find(
                (t) => t.size === item.traySize
              );
              if (!tray) return null;
              const lineTotal = tray.price * item.quantity;

              return (
                <Card
                  key={`${item.menuItem.id}-${item.traySize}`}
                  className="border-border"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <span className="text-3xl mt-0.5">{item.menuItem.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {item.menuItem.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {tray.label} · {tray.description} · {tray.servings}
                            </p>
                          </div>
                          <span className="font-semibold text-foreground whitespace-nowrap">
                            ${lineTotal.toFixed(2)}
                          </span>
                        </div>

                        {item.menuItem.allergens.length > 0 && (
                          <div className="flex items-center gap-1 mt-2">
                            <AlertCircle className="w-3 h-3 text-amber-500" />
                            <span className="text-xs text-muted-foreground">
                              {item.menuItem.allergens.join(", ")}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-3 mt-3">
                          <div className="flex items-center border border-border rounded-lg">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.menuItem.id,
                                  item.traySize,
                                  item.quantity - 1
                                )
                              }
                              className="p-2 hover:bg-muted transition-colors rounded-l-lg"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-4 py-2 text-sm font-medium min-w-[3rem] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.menuItem.id,
                                  item.traySize,
                                  item.quantity + 1
                                )
                              }
                              className="p-2 hover:bg-muted transition-colors rounded-r-lg"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            ${tray.price}/tray
                          </span>
                          <button
                            onClick={() =>
                              removeItem(item.menuItem.id, item.traySize)
                            }
                            className="ml-auto text-muted-foreground hover:text-destructive transition-colors p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            <Link href="/menu">
              <Button variant="outline" className="w-full gap-2 mt-2">
                <Plus className="w-4 h-4" /> Add More Items
              </Button>
            </Link>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <Card className="border-border sticky top-20">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-lg">
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  {items.map((item) => {
                    const tray = item.menuItem.trays.find(
                      (t) => t.size === item.traySize
                    );
                    if (!tray) return null;
                    return (
                      <div
                        key={`${item.menuItem.id}-${item.traySize}`}
                        className="flex justify-between text-muted-foreground"
                      >
                        <span>
                          {item.menuItem.name} ({tray.label}) ×{item.quantity}
                        </span>
                        <span>${(tray.price * item.quantity).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax (8%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-foreground">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>

                {allAllergens.length > 0 && (
                  <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-amber-800">
                        Allergens in this order:
                      </p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {allAllergens.map((a) => (
                          <Badge
                            key={a}
                            className="text-xs bg-amber-100 text-amber-800 border-amber-300"
                          >
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <Link href="/checkout">
                  <Button className="w-full gap-2 mt-2">
                    Continue to Checkout
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>

                <p className="text-xs text-muted-foreground text-center">
                  48-hour advance notice required for all catering orders.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
