"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle, Calendar, Clock, MapPin, Users, Mail, Phone, ArrowRight, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Nav } from "@/components/nav";
import { useCart } from "@/lib/cart-context";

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

const orderNumber = `LC-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`;

export default function ConfirmationPage() {
  const { items, eventDetails, subtotal, tax, total, clearCart } = useCart();
  const cleared = useRef(false);

  useEffect(() => {
    if (!cleared.current) {
      cleared.current = true;
    }
  }, []);

  const allAllergens = Array.from(new Set(items.flatMap((i) => i.menuItem.allergens)));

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
            Order Request Submitted!
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            We&apos;ve received your catering request. Our team will review it and confirm within 24 hours.
          </p>
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary font-mono text-sm font-semibold px-4 py-2 rounded-full mt-4">
            Order #{orderNumber}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Event Details */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">Event Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {eventDetails.eventName && (
                <div className="font-semibold text-foreground text-base">{eventDetails.eventName}</div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4 text-primary" />
                <span>{formatDate(eventDetails.date || "")}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary" />
                <span>{formatTime(eventDetails.time || "")} · {eventDetails.serviceType === "delivery" ? "Delivery" : "Pickup"}</span>
              </div>
              {eventDetails.serviceType === "delivery" && eventDetails.deliveryAddress && (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>{eventDetails.deliveryAddress}</span>
                </div>
              )}
              {eventDetails.serviceType === "pickup" && (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>326 Cambridge St., Burlington, MA</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4 text-primary" />
                <span>{eventDetails.guestCount} guests expected</span>
              </div>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="font-semibold text-foreground">{eventDetails.contactName}</div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4 text-primary" />
                <span>{eventDetails.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary" />
                <span>{eventDetails.contactPhone}</span>
              </div>
              {allAllergens.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Allergens in order:</p>
                  <div className="flex flex-wrap gap-1">
                    {allAllergens.map((a) => (
                      <Badge key={a} className="text-xs bg-amber-100 text-amber-800 border-amber-300">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {eventDetails.allergyNotes && (
                <div className="pt-1">
                  <p className="text-xs text-muted-foreground mb-1">Allergy notes:</p>
                  <p className="text-xs text-foreground bg-amber-50 border border-amber-100 rounded p-2">
                    {eventDetails.allergyNotes}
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
              {items.map((item) => {
                const tray = item.menuItem.trays.find((t) => t.size === item.traySize);
                if (!tray) return null;
                return (
                  <div key={`${item.menuItem.id}-${item.traySize}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{item.menuItem.emoji}</span>
                      <div>
                        <div className="text-sm font-medium text-foreground">{item.menuItem.name}</div>
                        <div className="text-xs text-muted-foreground">{tray.label} · {tray.servings} · Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <span className="font-semibold text-sm text-foreground">${(tray.price * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <Separator className="my-4" />

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-foreground text-base pt-1">
                <span>Estimated Total</span><span>${total.toFixed(2)}</span>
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
                { step: "2", text: `We'll call you at ${eventDetails.contactPhone || "your number"} to confirm the details — or call us at 781-272-5203` },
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
            <Button className="gap-2" onClick={clearCart}>
              Place Another Order <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
