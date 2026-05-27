"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  Mail,
  Phone,
  AlertCircle,
  Truck,
  Package,
  ChefHat,
  CheckCircle,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useOrders } from "@/lib/orders-context";
import { OrderStatus } from "@/lib/types";

const statusConfig: Record<
  OrderStatus,
  { label: string; color: string; icon: React.ElementType }
> = {
  pending: {
    label: "Pending",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: Clock,
  },
  confirmed: {
    label: "Confirmed",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: CheckCircle,
  },
  in_preparation: {
    label: "In Preparation",
    color: "bg-orange-100 text-orange-800 border-orange-200",
    icon: ChefHat,
  },
  ready: {
    label: "Ready",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle,
  },
  completed: {
    label: "Completed",
    color: "bg-gray-100 text-gray-600 border-gray-200",
    icon: CheckCircle,
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: AlertCircle,
  },
};

const STATUS_FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "in_preparation",
  "ready",
  "completed",
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${period}`;
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, updateOrderStatus } = useOrders();
  const order = orders.find((o) => o.id === id);

  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(
    order?.status ?? "pending"
  );

  const handleStatusChange = (newStatus: OrderStatus) => {
    setCurrentStatus(newStatus);
    if (order) {
      updateOrderStatus(order.id, newStatus);
    }
  };

  if (!order) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            Order not found
          </h2>
          <Link href="/admin/orders">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Orders
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const cfg = statusConfig[currentStatus];
  const currentIndex = STATUS_FLOW.indexOf(currentStatus);
  const nextStatus =
    currentIndex < STATUS_FLOW.length - 1
      ? STATUS_FLOW[currentIndex + 1]
      : null;
  const nextCfg = nextStatus ? statusConfig[nextStatus] : null;

  const emojiMap: Record<string, string> = {
    "italian-sub-tray": "🥖",
    "assorted-sub-tray": "🥪",
    "chicken-cutlet-sub-tray": "🥙",
    "wrap-tray": "🌯",
    "cold-cut-platter": "🍖",
    "antipasto-platter": "🫒",
    "caprese-platter": "🍅",
    "cheese-charcuterie-board": "🧀",
    "chicken-parmigiana": "🍗",
    "eggplant-parmigiana": "🍆",
    "meatball-tray": "🍝",
    "chicken-marsala": "🍛",
    "baked-ziti": "🫕",
    "lasagna-tray": "🍝",
    "penne-alla-vodka": "🍝",
    "stuffed-shells": "🐚",
    "garden-salad": "🥗",
    "caesar-salad": "🥬",
    "italian-pasta-salad": "🍝",
    "antipasto-salad": "🥗",
    "cannoli-tray": "🥐",
    "italian-cookie-tray": "🍪",
    "assorted-pastry-tray": "🧁",
    "butter-cookie-tray": "🍪",
    "custom-sheet-cake": "🎂",
    "tiramisu-tray": "☕",
    "ricotta-cheesecake": "🍰",
    "rum-cake": "🎂",
    "office-lunch-package": "💼",
    "italian-dinner-package": "🍽️",
    "family-gathering-package": "🏡",
  };

  const trayItems = order.items.map((item) => ({
    ...item,
    emoji: emojiMap[item.menuItemId] ?? "🍽️",
  }));

  return (
    <div className="flex-1 p-6 overflow-auto">
      {/* Header */}
      <div className="mb-7">
        <Link
          href="/admin/orders"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-heading text-2xl font-bold text-foreground">
                {order.eventDetails.eventName}
              </h1>
              {order.allergyAlerts.length > 0 && (
                <AlertCircle className="w-5 h-5 text-amber-500" />
              )}
            </div>
            <p className="text-muted-foreground text-sm mt-1">
              #{order.orderNumber} · Received{" "}
              {new Date(order.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${cfg.color}`}
            >
              <cfg.icon className="w-3.5 h-3.5" />
              {cfg.label}
            </span>
            {nextStatus && nextCfg && (
              <Button
                onClick={() => handleStatusChange(nextStatus)}
                size="sm"
                className="gap-1.5"
              >
                <nextCfg.icon className="w-3.5 h-3.5" />
                Mark as {nextCfg.label}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-7 overflow-x-auto pb-2">
        {STATUS_FLOW.map((s, i) => {
          const sCfg = statusConfig[s];
          const isActive = s === currentStatus;
          const isPast = STATUS_FLOW.indexOf(currentStatus) > i;
          return (
            <div key={s} className="flex items-center gap-2 flex-shrink-0">
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  isActive
                    ? sCfg.color
                    : isPast
                      ? "bg-primary/10 text-primary border-primary/20"
                      : "bg-card text-muted-foreground border-border"
                }`}
              >
                <sCfg.icon className="w-3 h-3" />
                {sCfg.label}
              </div>
              {i < STATUS_FLOW.length - 1 && (
                <div
                  className={`w-6 h-0.5 ${isPast ? "bg-primary" : "bg-border"}`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-5">
          {/* Items */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-primary" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {trayItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xl flex-shrink-0">{item.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground">
                        {item.menuItemName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.trayLabel} · {item.servings} · Qty:{" "}
                        {item.quantity}
                      </div>
                    </div>
                    <span className="font-semibold text-sm text-foreground whitespace-nowrap">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Tax</span>
                  <span>${order.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-foreground text-base pt-1">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Prep notes */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-primary" />
                Kitchen Prep Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground leading-relaxed bg-secondary/40 p-3 rounded-lg">
                {order.prepNotes}
              </p>
            </CardContent>
          </Card>

          {/* Allergy info */}
          {order.allergyAlerts.length > 0 && (
            <Card className="border-amber-200 bg-amber-50">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-base flex items-center gap-2 text-amber-800">
                  <AlertCircle className="w-4 h-4" />
                  Allergy Alert
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {order.allergyAlerts.map((a) => (
                    <Badge
                      key={a}
                      className="bg-amber-100 text-amber-900 border-amber-300 text-sm"
                    >
                      {a}
                    </Badge>
                  ))}
                </div>
                {order.eventDetails.allergyNotes && (
                  <p className="text-sm text-amber-900 bg-white border border-amber-200 rounded-lg p-3">
                    {order.eventDetails.allergyNotes}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Special notes */}
          {order.eventDetails.specialNotes && (
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-base">
                  Special Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground leading-relaxed bg-secondary/40 p-3 rounded-lg">
                  {order.eventDetails.specialNotes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Event details */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">
                Event Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{formatDate(order.eventDetails.date)}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{formatTime(order.eventDetails.time)}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{order.eventDetails.guestCount} guests</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                {order.eventDetails.serviceType === "delivery" ? (
                  <Truck className="w-4 h-4 text-primary flex-shrink-0" />
                ) : (
                  <Package className="w-4 h-4 text-primary flex-shrink-0" />
                )}
                <span className="capitalize">
                  {order.eventDetails.serviceType}
                </span>
              </div>
              {order.eventDetails.deliveryAddress && (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>{order.eventDetails.deliveryAddress}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="font-medium text-foreground">
                {order.eventDetails.contactName}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                <a
                  href={`mailto:${order.eventDetails.contactEmail}`}
                  className="hover:text-foreground transition-colors"
                >
                  {order.eventDetails.contactEmail}
                </a>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                <a
                  href={`tel:${order.eventDetails.contactPhone}`}
                  className="hover:text-foreground transition-colors"
                >
                  {order.eventDetails.contactPhone}
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
