"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, MapPin, User, Mail, Phone, AlertCircle, Truck, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Nav } from "@/components/nav";
import { useCart } from "@/lib/cart-context";
import { useOrders } from "@/lib/orders-context";
import { useToast } from "@/lib/toast-context";
import { ServiceType, Order } from "@/lib/types";

const TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00",
];

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${period}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, tax, total, setEventDetails, clearCart, eventDetails } = useCart();
  const { addOrder } = useOrders();
  const { addToast } = useToast();

  const [serviceType, setServiceType] = useState<ServiceType>(
    eventDetails.serviceType || "pickup"
  );
  const [form, setForm] = useState({
    eventName: eventDetails.eventName || "",
    date: eventDetails.date || "",
    time: eventDetails.time || "10:00",
    guestCount: eventDetails.guestCount
      ? String(eventDetails.guestCount)
      : "",
    contactName: eventDetails.contactName || "",
    contactEmail: eventDetails.contactEmail || "",
    contactPhone: eventDetails.contactPhone || "",
    deliveryAddress: eventDetails.deliveryAddress || "",
    allergyNotes: eventDetails.allergyNotes || "",
    specialNotes: eventDetails.specialNotes || "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.eventName) e.eventName = "Event name is required";
    if (!form.date) e.date = "Event date is required";
    if (!form.guestCount || Number(form.guestCount) < 1) e.guestCount = "Guest count is required";
    if (!form.contactName) e.contactName = "Contact name is required";
    if (!form.contactEmail || !form.contactEmail.includes("@")) e.contactEmail = "Valid email is required";
    if (!form.contactPhone) e.contactPhone = "Phone number is required";
    if (serviceType === "delivery" && !form.deliveryAddress) e.deliveryAddress = "Delivery address is required";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setSubmitting(true);

    try {
      // Create the Order object
      const orderId = `live-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const orderNumber = `LC-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`;

      // Extract allergens from items
      const allergyAlerts = Array.from(
        new Set(items.flatMap((i) => i.menuItem.allergens))
      );

      // Create order items
      const orderItems = items.map((item) => {
        const tray = item.menuItem.trays.find((t) => t.size === item.traySize);
        if (!tray) throw new Error("Invalid tray size");
        return {
          menuItemId: item.menuItem.id,
          menuItemName: item.menuItem.name,
          traySize: item.traySize,
          trayLabel: tray.label,
          quantity: item.quantity,
          unitPrice: tray.price,
          servings: tray.servings,
        };
      });

      // Create the full order
      const order: Order = {
        id: orderId,
        orderNumber,
        createdAt: new Date().toISOString(),
        status: "pending",
        eventDetails: {
          eventName: form.eventName,
          date: form.date,
          time: form.time,
          serviceType,
          guestCount: Number(form.guestCount),
          contactName: form.contactName,
          contactEmail: form.contactEmail,
          contactPhone: form.contactPhone,
          deliveryAddress: form.deliveryAddress,
          allergyNotes: form.allergyNotes,
          specialNotes: form.specialNotes,
        },
        items: orderItems,
        subtotal,
        tax,
        total,
        allergyAlerts,
        prepNotes: form.allergyNotes || form.specialNotes || "",
      };

      // Store the order
      addOrder(order);

      // Show toast notification
      addToast(
        `✓ Order ${order.orderNumber} submitted! Check admin dashboard.`,
        "success",
        5000
      );

      // Update cart context
      setEventDetails({
        eventName: form.eventName,
        date: form.date,
        time: form.time,
        serviceType,
        guestCount: Number(form.guestCount),
        contactName: form.contactName,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
        deliveryAddress: form.deliveryAddress,
        allergyNotes: form.allergyNotes,
        specialNotes: form.specialNotes,
      });

      // Wait a moment for animation
      await new Promise((r) => setTimeout(r, 800));

      // Clear cart and redirect
      clearCart();
      router.push("/confirmation");
    } catch (error) {
      console.error("Order submission error:", error);
      addToast("Error submitting order. Please try again.", "error");
      setSubmitting(false);
    }
  };

  const allAllergens = Array.from(new Set(items.flatMap((i) => i.menuItem.allergens)));

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 2);
  const minDateStr = minDate.toISOString().split("T")[0];

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Nav />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <p className="text-muted-foreground mb-4">No items in your cart.</p>
          <Link href="/menu"><Button>Browse Menu</Button></Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="mb-8">
          <Link href="/cart" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart
          </Link>
          <h1 className="font-heading text-3xl font-bold text-foreground">Checkout</h1>
          <p className="text-muted-foreground mt-1">Tell us about your event and we&apos;ll handle the rest.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Info */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  Event Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="eventName">Event Name</Label>
                  <Input
                    id="eventName"
                    placeholder="e.g. Sarah & Tom's Wedding Reception"
                    value={form.eventName}
                    onChange={(e) => set("eventName", e.target.value)}
                    className={`mt-1.5 ${errors.eventName ? "border-destructive" : ""}`}
                  />
                  {errors.eventName && <p className="text-xs text-destructive mt-1">{errors.eventName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> Event Date
                      </div>
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      min={minDateStr}
                      value={form.date}
                      onChange={(e) => set("date", e.target.value)}
                      className={`mt-1.5 ${errors.date ? "border-destructive" : ""}`}
                    />
                    {errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}
                  </div>
                  <div>
                    <Label htmlFor="time">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Pickup / Delivery Time
                      </div>
                    </Label>
                    <select
                      id="time"
                      value={form.time}
                      onChange={(e) => set("time", e.target.value)}
                      className="mt-1.5 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>{formatTime(t)}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="guestCount">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> Expected Guest Count
                    </div>
                  </Label>
                  <Input
                    id="guestCount"
                    type="number"
                    min={1}
                    placeholder="e.g. 80"
                    value={form.guestCount}
                    onChange={(e) => set("guestCount", e.target.value)}
                    className={`mt-1.5 ${errors.guestCount ? "border-destructive" : ""}`}
                  />
                  {errors.guestCount && <p className="text-xs text-destructive mt-1">{errors.guestCount}</p>}
                </div>
          <p className="text-xs text-muted-foreground">
            Orders must be scheduled at least 48 hours in advance for best service.
          </p>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setServiceType("pickup")}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      serviceType === "pickup"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <Package className={`w-6 h-6 ${serviceType === "pickup" ? "text-primary" : "text-muted-foreground"}`} />
                    <span className={`font-medium text-sm ${serviceType === "pickup" ? "text-primary" : "text-muted-foreground"}`}>
                      Pickup
                    </span>
                    <span className="text-xs text-muted-foreground text-center">
                      Pick up at our bakery
                    </span>
                  </button>
                  <button
                    onClick={() => setServiceType("delivery")}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      serviceType === "delivery"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <Truck className={`w-6 h-6 ${serviceType === "delivery" ? "text-primary" : "text-muted-foreground"}`} />
                    <span className={`font-medium text-sm ${serviceType === "delivery" ? "text-primary" : "text-muted-foreground"}`}>
                      Delivery
                    </span>
                    <span className="text-xs text-muted-foreground text-center">
                      We deliver to your venue
                    </span>
                  </button>
                </div>

                {serviceType === "delivery" && (
                  <div>
                    <Label htmlFor="deliveryAddress">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> Delivery Address
                      </div>
                    </Label>
                    <Input
                      id="deliveryAddress"
                      placeholder="Full venue address including suite/floor"
                      value={form.deliveryAddress}
                      onChange={(e) => set("deliveryAddress", e.target.value)}
                      className={`mt-1.5 ${errors.deliveryAddress ? "border-destructive" : ""}`}
                    />
                    {errors.deliveryAddress && <p className="text-xs text-destructive mt-1">{errors.deliveryAddress}</p>}
                  </div>
                )}

                {serviceType === "pickup" && (
                  <div className="flex items-start gap-2 p-3 bg-secondary rounded-lg text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-foreground">LaCascia&apos;s Bakery &amp; Deli</strong> — 326 Cambridge St., Burlington, MA · Mon–Sat 7 AM – 6 PM · Sun 7 AM – 3 PM
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Contact */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="contactName">Full Name</Label>
                  <Input
                    id="contactName"
                    placeholder="Your name"
                    value={form.contactName}
                    onChange={(e) => set("contactName", e.target.value)}
                    className={`mt-1.5 ${errors.contactName ? "border-destructive" : ""}`}
                  />
                  {errors.contactName && <p className="text-xs text-destructive mt-1">{errors.contactName}</p>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactEmail">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" /> Email
                      </div>
                    </Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      placeholder="you@example.com"
                      value={form.contactEmail}
                      onChange={(e) => set("contactEmail", e.target.value)}
                      className={`mt-1.5 ${errors.contactEmail ? "border-destructive" : ""}`}
                    />
                    {errors.contactEmail && <p className="text-xs text-destructive mt-1">{errors.contactEmail}</p>}
                  </div>
                  <div>
                    <Label htmlFor="contactPhone">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" /> Phone
                      </div>
                    </Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      placeholder="(555) 000-0000"
                      value={form.contactPhone}
                      onChange={(e) => set("contactPhone", e.target.value)}
                      className={`mt-1.5 ${errors.contactPhone ? "border-destructive" : ""}`}
                    />
                    {errors.contactPhone && <p className="text-xs text-destructive mt-1">{errors.contactPhone}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Allergy & Notes */}
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  Allergy &amp; Special Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {allAllergens.length > 0 && (
                  <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-amber-800 mb-1">Allergens detected in your order:</p>
                      <div className="flex flex-wrap gap-1">
                        {allAllergens.map((a) => (
                          <Badge key={a} className="text-xs bg-amber-100 text-amber-800 border-amber-300">{a}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div>
                  <Label htmlFor="allergyNotes">Allergy &amp; Dietary Requirements</Label>
                  <Textarea
                    id="allergyNotes"
                    placeholder="Please describe any allergies or dietary restrictions among your guests (e.g. 'Two guests with severe nut allergies, one celiac guest')"
                    value={form.allergyNotes}
                    onChange={(e) => set("allergyNotes", e.target.value)}
                    className="mt-1.5 min-h-[90px]"
                  />
                </div>
                <div>
                  <Label htmlFor="specialNotes">Special Requests / Notes</Label>
                  <Textarea
                    id="specialNotes"
                    placeholder="Anything else we should know — setup preferences, custom messages on cakes, access codes, etc."
                    value={form.specialNotes}
                    onChange={(e) => set("specialNotes", e.target.value)}
                    className="mt-1.5 min-h-[90px]"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary sidebar */}
          <div>
            <Card className="border-border sticky top-20">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {items.map((item) => {
                    const tray = item.menuItem.trays.find((t) => t.size === item.traySize);
                    if (!tray) return null;
                    return (
                      <div key={`${item.menuItem.id}-${item.traySize}`} className="flex justify-between text-sm">
                        <span className="text-muted-foreground flex-1 min-w-0 truncate pr-2">
                          {item.menuItem.emoji} {item.menuItem.name} ({tray.label}) ×{item.quantity}
                        </span>
                        <span className="font-medium text-foreground whitespace-nowrap">
                          ${(tray.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax (8%)</span><span>${tax.toFixed(2)}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between font-bold text-foreground text-base">
                  <span>Total</span><span>${total.toFixed(2)}</span>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full gap-2"
                  size="lg"
                >
                  {submitting ? "Submitting…" : "Submit Catering Request"}
                </Button>

                <p className="text-xs text-muted-foreground text-center leading-relaxed">
                  No payment required now. Our team will confirm your order within 24 hours.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
