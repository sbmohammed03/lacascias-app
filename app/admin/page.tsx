"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  ChefHat,
  TrendingUp,
  Users,
  ArrowRight,
  Truck,
  Package,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useOrders } from "@/lib/orders-context";
import { useToast } from "@/lib/toast-context";
import { Order, OrderStatus } from "@/lib/types";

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

function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.color}`}
    >
      <cfg.icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

function OrderRow({ order }: { order: Order }) {
  const hasAllergens = order.allergyAlerts.length > 0;
  return (
    <Link href={`/admin/orders/${order.id}`}>
      <div className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-secondary/40 transition-colors cursor-pointer">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm text-foreground">
              {order.eventDetails.eventName}
            </span>
            {hasAllergens && (
              <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            <span>#{order.orderNumber}</span>
            <span>·</span>
            <span>{order.eventDetails.contactName}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {order.eventDetails.guestCount}
            </span>
            <span>·</span>
            <span>
              {formatDate(order.eventDetails.date)}{" "}
              {formatTime(order.eventDetails.time)}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              {order.eventDetails.serviceType === "delivery" ? (
                <Truck className="w-3 h-3" />
              ) : (
                <Package className="w-3 h-3" />
              )}
              {order.eventDetails.serviceType}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <StatusBadge status={order.status} />
          <span className="font-semibold text-sm text-foreground">
            ${order.total.toFixed(2)}
          </span>
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </Link>
  );
}

export default function AdminDashboard() {
  const { orders, recentOrderId, clearRecentOrderId } = useOrders();
  const { addToast } = useToast();
  const [shownToast, setShownToast] = useState(false);

  // Show toast when a new order arrives
  useEffect(() => {
    if (recentOrderId && !shownToast) {
      const recentOrder = orders.find((o) => o.id === recentOrderId);
      if (recentOrder) {
        addToast(
          `📩 New catering order received: ${recentOrder.eventDetails.eventName}`,
          "success",
          6000
        );
        setShownToast(true);
        clearRecentOrderId();
      }
    }
  }, [recentOrderId, orders, shownToast, addToast, clearRecentOrderId]);

  const active = orders.filter(
    (o) => !["completed", "cancelled"].includes(o.status)
  );
  const alertOrders = active.filter((o) => o.allergyAlerts.length > 0);

  const today = new Date();
  const todayKey = today.toISOString().split("T")[0];
  const todayOrders = orders.filter(
    (o) => o.eventDetails.date === todayKey
  );

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(today.getDate() - 7);

  const weeklyRevenue = orders
    .filter((o) => new Date(o.createdAt) >= oneWeekAgo && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const contactCounts = orders.reduce((acc, o) => {
    acc[o.eventDetails.contactName] = (acc[o.eventDetails.contactName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const repeatCustomers = Object.values(contactCounts).filter(
    (count) => count > 1
  ).length;

  const itemTotals = orders.reduce((acc, o) => {
    o.items.forEach((item) => {
      acc[item.menuItemName] = (acc[item.menuItemName] || 0) + item.quantity;
    });
    return acc;
  }, {} as Record<string, number>);

  const popularItems = Object.entries(itemTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const stats = [
    {
      label: "Active Orders",
      value: active.length,
      icon: ClipboardList,
      color: "text-blue-600 bg-blue-100",
    },
    {
      label: "Today's Orders",
      value: todayOrders.length,
      icon: Clock,
      color: "text-orange-600 bg-orange-100",
    },
    {
      label: "Weekly Revenue",
      value: `$${weeklyRevenue.toFixed(0)}`,
      icon: TrendingUp,
      color: "text-green-600 bg-green-100",
    },
    {
      label: "Repeat Customers",
      value: repeatCustomers,
      icon: Users,
      color: "text-violet-600 bg-violet-100",
    },
  ];

  const upcoming = orders
    .filter((o) => !["completed", "cancelled"].includes(o.status))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const statusCounts = orders.reduce(
    (acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="mb-7">
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Good morning, LaCascia&apos;s 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          New catering requests move here automatically, giving your team a single place to review orders, confirm details, and get the kitchen started.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {stats.map((s) => (
          <Card key={s.label} className="border-border">
            <CardContent className="p-4">
              <div
                className={`w-9 h-9 rounded-lg ${s.color} flex items-center justify-center mb-3`}
              >
                <s.icon className="w-4.5 h-4.5 w-[18px] h-[18px]" />
              </div>
              <div className="text-2xl font-bold text-foreground font-heading">
                {s.value}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {s.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Upcoming orders */}
        <div className="xl:col-span-2">
          <Card className="border-border">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Upcoming Orders
              </CardTitle>
              <Link href="/admin/orders">
                <Button variant="ghost" size="sm" className="gap-1 text-xs">
                  View all <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {upcoming.slice(0, 5).map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
              {upcoming.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No upcoming orders
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Order status breakdown */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">
                Order Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {Object.entries(statusConfig).map(([status, cfg]) => {
                const count = statusCounts[status] || 0;
                if (count === 0 && status === "cancelled") return null;
                return (
                  <div key={status} className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.color}`}
                    >
                      <cfg.icon className="w-3 h-3" />
                      {cfg.label}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {count}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Allergy alerts */}
          {alertOrders.length > 0 && (
            <Card className="border-amber-200 bg-amber-50">
              <CardHeader className="pb-3">
                <CardTitle className="font-heading text-base flex items-center gap-2 text-amber-800">
                  <AlertCircle className="w-4 h-4" />
                  Allergy Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {alertOrders.map((order) => (
                  <Link key={order.id} href={`/admin/orders/${order.id}`}>
                    <div className="p-3 bg-white rounded-lg border border-amber-200 hover:border-amber-400 transition-colors">
                      <div className="text-xs font-medium text-foreground mb-1">
                        {order.eventDetails.eventName}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {order.allergyAlerts.map((a) => (
                          <Badge
                            key={a}
                            className="text-xs bg-amber-100 text-amber-800 border-amber-300"
                          >
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}

          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">
                Popular Items
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {popularItems.length > 0 ? (
                popularItems.map(([name, qty]) => (
                  <div key={name} className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{name}</span>
                    <span className="font-semibold text-foreground">{qty} trays</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No item data yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Quick links */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">
                Quick Links
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/admin/kitchen">
                <Button variant="outline" className="w-full justify-start gap-2 text-sm">
                  <ChefHat className="w-4 h-4 text-primary" />
                  Kitchen Prep Screen
                </Button>
              </Link>
              <Link href="/admin/orders">
                <Button variant="outline" className="w-full justify-start gap-2 text-sm">
                  <ClipboardList className="w-4 h-4 text-primary" />
                  All Orders
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
