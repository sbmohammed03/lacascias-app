"use client";

import Link from "next/link";
import { CheckCircle, Calendar, Clock, MapPin, Users, Mail, Phone, ArrowRight, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Nav } from "@/components/nav";
import { useOrders } from "@/lib/orders-context";

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function formatTime(t: string) {
  if (!t) return "—";
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${period}`;
}

function emojiForItem(id: string) {
  const map: Record<string, string> = {
    "custom-sheet-cake": "🎂",
    "italian-cookie-tray": "🍪",
    "assorted-pastry-tray": "🧁",
    "cannoli-tray": "🥐",
    "antipasto-platter": "🫒",
    "cold-cut-platter": "🍖",
    "garden-salad": "🥗",
    "baked-ziti": "🫕",
    "meatball-tray": "🍝",
  };
  return map[id] ?? "🍽️";
}

export default function ConfirmationPage() {
  const { orders, recentOrderId } = useOrders();
  const order = recentOrderId ? orders.find((o) => o.id === recentOrderId) : undefined;

  if (!order) {
    return (
      <div className="flex flex-col min-h-screen">
        <Nav />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
          <div className="max-w-md">
            <div className="text-6xl mb-4">🧁</div>
            <h1 className="font-heading text-3xl font-bold text-foreground mb-3">
              Order confirmation not found
            </h1>
            <p className="text-muted-foreground mb-6">
              It looks like your recent order session has ended. Head back to the menu and place a new catering request.
            </p>
            <Link href="/menu">
              <Button className="gap-2">
                Browse Catering Menu <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const orderAllergens = Array.from(new Set(order.allergyAlerts));

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Success banner */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-green-600" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground mb-2">
            Catering request received!
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Your event order is now in LaCascia&apos;s catering queue. We&apos;ll review the details and call to confirm within 24 hours.
          </p>
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary font-mono text-sm font-semibold px-4 py-2 rounded-full mt-4">
            Order {order.orderNumber}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Event Details */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">Event Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="font-semibold text-foreground text-base">{order.eventDetails.eventName}</div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4 text-primary" />
                <span>{formatDate(order.eventDetails.date)}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary" />
                <span>{formatTime(order.eventDetails.time)} · {order.eventDetails.serviceType === "delivery" ? "Delivery" : "Pickup"}</span>
              </div>
              {order.eventDetails.serviceType === "delivery" && order.eventDetails.deliveryAddress && (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>{order.eventDetails.deliveryAddress}</span>
                </div>
              )}
              {order.eventDetails.serviceType === "pickup" && (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>326 Cambridge St., Burlington, MA</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4 text-primary" />
                <span>{order.eventDetails.guestCount} guests expected</span>
              </div>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="font-semibold text-foreground">{order.eventDetails.contactName}</div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4 text-primary" />
                <span>{order.eventDetails.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary" />
                <span>{order.eventDetails.contactPhone}</span>
              </div>
              {orderAllergens.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Allergens in order:</p>
                  <div className="flex flex-wrap gap-1">
                    {orderAllergens.map((a) => (
                      <Badge key={a} className="text-xs bg-amber-100 text-amber-800 border-amber-300">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {order.eventDetails.allergyNotes && (
                <div className="pt-1">
                  <p className="text-xs text-muted-foreground mb-1">Allergy notes:</p>
                  <p className="text-xs text-foreground bg-amber-50 border border-amber-100 rounded p-2">
                    {order.eventDetails.allergyNotes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order items */}
        <Card className="border-border mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base">Items Ordered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={`${item.menuItemId}-${item.traySize}`} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{emojiForItem(item.menuItemId)}</span>
                    <div>
                      <div className="text-sm font-medium text-foreground">{item.menuItemName}</div>
                      <div className="text-xs text-muted-foreground">{item.trayLabel} · {item.servings} · Qty: {item.quantity}</div>
                    </div>
                  </div>
                  <span className="font-semibold text-sm text-foreground">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Tax (8%)</span><span>${order.tax.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-foreground text-base pt-1">
                <span>Estimated Total</span><span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What's next */}
        <Card className="border-border bg-secondary/30 mb-8">
          <CardContent className="p-5">
            <h3 className="font-heading font-semibold text-foreground mb-3">What happens next?</h3>
            <div className="space-y-3">
              {[
                { step: "1", text: "Our catering team reviews your request within 24 hours" },
                { step: "2", text: `We'll call you at ${order.eventDetails.contactPhone || "your number"} to confirm the details — or call us at 781-272-5203` },
                { step: "3", text: "Your order enters our kitchen prep schedule 2 days before your event" },
                { step: "4", text: "Everything is baked fresh the morning of your event at 326 Cambridge St., Burlington, MA" },
              ].map((s) => (
                <div key={s.step} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {s.step}
                  </div>
                  <p className="text-sm text-muted-foreground">{s.text}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="outline" className="gap-2" onClick={() => window.print()}>
            <Printer className="w-4 h-4" /> Print Confirmation
          </Button>
          <Link href="/menu">
            <Button className="gap-2">
              Place Another Order <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
