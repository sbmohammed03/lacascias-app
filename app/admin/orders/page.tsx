"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AlertCircle,
  Clock,
  CheckCircle,
  ChefHat,
  Search,
  Truck,
  Package,
  Users,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useOrders } from "@/lib/orders-context";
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

const STATUS_FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "All Orders" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "in_preparation", label: "In Prep" },
  { key: "ready", label: "Ready" },
  { key: "completed", label: "Completed" },
];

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

function OrderCard({ order, isLive }: { order: Order; isLive?: boolean }) {
  const cfg = statusConfig[order.status];
  const hasAllergens = order.allergyAlerts.length > 0;

  return (
    <Link href={`/admin/orders/${order.id}`}>
      <Card className={`border-border hover:border-primary/30 card-hover cursor-pointer ${
        isLive ? "border-primary/50 bg-primary/5" : ""
      }`}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-foreground">
                  {order.eventDetails.eventName}
                </h3>
                {isLive && (
                  <Badge className="text-xs bg-blue-100 text-blue-800 border-blue-300 flex items-center gap-1 gap-1">
                    <Zap className="w-2.5 h-2.5" /> Live
                  </Badge>
                )}
                {hasAllergens && (
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                #{order.orderNumber} · {order.eventDetails.contactName}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.color}`}
              >
                <cfg.icon className="w-3 h-3" />
                {cfg.label}
              </span>
              <span className="font-bold text-sm text-foreground">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground mb-3">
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

          {hasAllergens && (
            <div className="flex items-center gap-1.5 flex-wrap mb-3">
              <span className="text-xs text-amber-700 font-medium">
                Allergens:
              </span>
              {order.allergyAlerts.map((a) => (
                <Badge
                  key={a}
                  className="text-xs bg-amber-100 text-amber-800 border-amber-300"
                >
                  {a}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              {order.items.length} item type{order.items.length !== 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-1 text-xs text-primary font-medium">
              View details <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function OrdersPage() {
  const { orders } = useOrders();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = orders.filter((o) => {
    const matchesSearch =
      !search ||
      o.eventDetails.eventName.toLowerCase().includes(search.toLowerCase()) ||
      o.eventDetails.contactName.toLowerCase().includes(search.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Sort by creation date (newest first), then by event date
  const sorted = [...filtered].sort((a, b) => {
    // Live orders (not mock) should sort above by creation time
    const aIsLive = a.id.startsWith("live-");
    const bIsLive = b.id.startsWith("live-");
    if (aIsLive && !bIsLive) return -1;
    if (!aIsLive && bIsLive) return 1;
    
    // If both are live or both are mock, sort by creation date (newest first)
    if (aIsLive && bIsLive) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    
    // For mock orders, sort by event date
    return (
      new Date(a.eventDetails.date).getTime() -
      new Date(b.eventDetails.date).getTime()
    );
  });

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="mb-7">
        <h1 className="font-heading text-2xl font-bold text-foreground mb-1">
          Catering Orders
        </h1>
        <p className="text-muted-foreground text-sm">
          {orders.length} total orders · {orders.filter((o) => !["completed","cancelled"].includes(o.status)).length} active
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search orders, events, contacts…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                statusFilter === f.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <Card className="border-border">
          <CardContent className="p-10 text-center">
            <p className="text-muted-foreground">No orders match your filters.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sorted.map((order) => (
            <OrderCard key={order.id} order={order} isLive={order.id.startsWith("live-")} />
          ))}
        </div>
      )}
    </div>
  );
}
