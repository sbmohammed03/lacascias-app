"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChefHat,
  Clock,
  AlertCircle,
  CheckCircle,
  Circle,
  Truck,
  Package,
  Users,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useOrders } from "@/lib/orders-context";
import { Order } from "@/lib/types";

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${period}`;
}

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

type PrepStatus = "todo" | "in_progress" | "done";

function KitchenOrderCard({
  order,
  itemStates,
  onToggle,
}: {
  order: Order;
  itemStates: Record<string, PrepStatus>;
  onToggle: (key: string) => void;
}) {
  const total = order.items.length;
  const done = order.items.filter(
    (_, i) => itemStates[`${order.id}-${i}`] === "done"
  ).length;
  const progress = Math.round((done / total) * 100);
  const hasAllergens = order.allergyAlerts.length > 0;

  return (
    <Card
      className={`border-2 ${
        hasAllergens ? "border-amber-300" : "border-border"
      } ${progress === 100 ? "opacity-70" : ""}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="font-heading text-base">
                {order.eventDetails.eventName}
              </CardTitle>
              {hasAllergens && (
                <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(order.eventDetails.date)}{" "}
                {formatTime(order.eventDetails.time)}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {order.eventDetails.guestCount} guests
              </span>
              <span className="flex items-center gap-1">
                {order.eventDetails.serviceType === "delivery" ? (
                  <Truck className="w-3 h-3" />
                ) : (
                  <Package className="w-3 h-3" />
                )}
                {order.eventDetails.serviceType === "delivery"
                  ? "Delivery"
                  : "Pickup"}
              </span>
            </div>
          </div>
          <Link href={`/admin/orders/${order.id}`}>
            <Button variant="ghost" size="sm" className="gap-1 text-xs h-7">
              #{order.orderNumber} <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>

        {/* Progress */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Prep progress</span>
            <span>
              {done}/{total} items
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Allergy alert */}
        {hasAllergens && (
          <div className="flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg mt-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-800">
                Allergen Alert:
              </p>
              <div className="flex flex-wrap gap-1 mt-0.5">
                {order.allergyAlerts.map((a) => (
                  <Badge
                    key={a}
                    className="text-xs bg-amber-100 text-amber-800 border-amber-300 h-4 px-1.5"
                  >
                    {a}
                  </Badge>
                ))}
              </div>
              {order.eventDetails.allergyNotes && (
                <p className="text-xs text-amber-700 mt-1">
                  {order.eventDetails.allergyNotes}
                </p>
              )}
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-2">
          {order.items.map((item, i) => {
            const key = `${order.id}-${i}`;
            const status = itemStates[key] || "todo";
            const emoji = emojiMap[item.menuItemId] ?? "🍽️";

            return (
              <button
                key={key}
                onClick={() => onToggle(key)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                  status === "done"
                    ? "bg-green-50 border-green-200 opacity-70"
                    : status === "in_progress"
                      ? "bg-orange-50 border-orange-200"
                      : "bg-card border-border hover:bg-secondary/40"
                }`}
              >
                <span className="text-lg flex-shrink-0">{emoji}</span>
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-sm font-medium ${status === "done" ? "line-through text-muted-foreground" : "text-foreground"}`}
                  >
                    {item.menuItemName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {item.trayLabel} · Qty: {item.quantity} · {item.servings}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  {status === "done" ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : status === "in_progress" ? (
                    <div className="w-5 h-5 rounded-full border-2 border-orange-400 border-t-transparent animate-spin" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {order.prepNotes && (
          <div className="mt-3 p-2.5 bg-secondary/60 rounded-lg">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-medium text-foreground">Notes: </span>
              {order.prepNotes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function KitchenPage() {
  const { orders } = useOrders();
  const activeOrders = orders.filter(
    (o) => !["completed", "cancelled"].includes(o.status)
  );

  const [itemStates, setItemStates] = useState<Record<string, PrepStatus>>(
    () => {
      const init: Record<string, PrepStatus> = {};
      orders.forEach((order) => {
        order.items.forEach((_, i) => {
          const key = `${order.id}-${i}`;
          if (order.status === "in_preparation") {
            init[key] = i < Math.ceil(order.items.length / 2) ? "done" : "todo";
          } else if (order.status === "ready") {
            init[key] = "done";
          }
        });
      });
      return init;
    }
  );

  const toggle = (key: string) => {
    setItemStates((prev) => {
      const current = prev[key] || "todo";
      const next: PrepStatus =
        current === "todo"
          ? "in_progress"
          : current === "in_progress"
            ? "done"
            : "todo";
      return { ...prev, [key]: next };
    });
  };

  const sortedOrders = activeOrders.sort((a, b) => {
    // Live orders (not mock) should sort above by creation time
    const aIsLive = a.id.startsWith("live-");
    const bIsLive = b.id.startsWith("live-");
    if (aIsLive && !bIsLive) return -1;
    if (!aIsLive && bIsLive) return 1;
    
    // If both are live or both are mock, sort by date
    if (aIsLive && bIsLive) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    
    // For mock orders, sort by event date
    return (
      new Date(a.eventDetails.date).getTime() -
      new Date(b.eventDetails.date).getTime()
    );
  });

  const totalItems = activeOrders.reduce((sum, o) => sum + o.items.length, 0);
  const doneItems = Object.values(itemStates).filter((s) => s === "done").length;
  const overallProgress = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
  const alertCount = activeOrders.filter((o) => o.allergyAlerts.length > 0).length;

  return (
    <div className="flex-1 overflow-auto">
      {/* Kitchen header */}
      <div className="bg-foreground text-background p-5 border-b border-border">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ChefHat className="w-5 h-5" />
              <h1 className="font-heading text-xl font-bold">
                Kitchen Prep Screen
              </h1>
            </div>
            <p className="text-sm text-background/60">
              {activeOrders.length} active order
              {activeOrders.length !== 1 ? "s" : ""} · Tap each item to update
              progress
            </p>
          </div>
          <div className="flex items-center gap-4">
            {alertCount > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full px-3 py-1.5 text-sm">
                <AlertCircle className="w-3.5 h-3.5" />
                {alertCount} allergy alert{alertCount !== 1 ? "s" : ""}
              </div>
            )}
            <div className="text-right">
              <div className="text-2xl font-bold font-heading">{overallProgress}%</div>
              <div className="text-xs text-background/60">overall prep</div>
            </div>
          </div>
        </div>
        <div className="mt-3">
          <Progress value={overallProgress} className="h-1.5 bg-background/20 [&>div]:bg-green-400" />
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 px-5 py-3 bg-secondary/40 border-b border-border text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Tap items to cycle:</span>
        <span className="flex items-center gap-1.5">
          <Circle className="w-3.5 h-3.5" /> To do
        </span>
        <span className="flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 rounded-full border-2 border-orange-400 border-t-transparent" /> In progress
        </span>
        <span className="flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-green-600" /> Done
        </span>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {sortedOrders.map((order) => (
          <KitchenOrderCard
            key={order.id}
            order={order}
            itemStates={itemStates}
            onToggle={toggle}
          />
        ))}
        {sortedOrders.length === 0 && (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            <ChefHat className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No active orders to prep right now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
