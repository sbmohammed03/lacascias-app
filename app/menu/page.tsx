"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  ShoppingBag,
  Users,
  AlertCircle,
  Plus,
  Minus,
  Check,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Nav } from "@/components/nav";
import { menuItems, categoryMeta } from "@/lib/data";
import { useCart } from "@/lib/cart-context";
import { MenuItem, TraySize } from "@/lib/types";
import Link from "next/link";

// ─── Guest count helper banner ─────────────────────────────────────
function GuestBanner({
  guestCount,
  setGuestCount,
}: {
  guestCount: number;
  setGuestCount: (n: number) => void;
}) {
  const rec =
    guestCount > 0
      ? guestCount <= 15
        ? "small"
        : guestCount <= 30
          ? "medium"
          : "large"
      : null;

  const recLabel: Record<string, string> = {
    small: "Small",
    medium: "Medium",
    large: "Large",
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-card border border-border rounded-lg px-4 py-3 mb-6">
      <div className="flex items-center gap-2 flex-shrink-0">
        <Users className="w-4 h-4 text-primary" />
        <Label htmlFor="guestCount" className="font-medium text-sm text-foreground cursor-pointer">
          Guest count:
        </Label>
      </div>
      <div className="flex items-center gap-3">
        <Input
          id="guestCount"
          type="number"
          min={1}
          max={500}
          placeholder="How many guests?"
          value={guestCount || ""}
          onChange={(e) => setGuestCount(Number(e.target.value))}
          className="w-44 h-9 text-sm"
        />
        {rec && (
          <span className="text-sm text-muted-foreground">
            → We suggest{" "}
            <span className="font-semibold text-primary">
              {recLabel[rec]} trays
            </span>{" "}
            for {guestCount} guests
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Price range display ────────────────────────────────────────────
function PriceRange({ item }: { item: MenuItem }) {
  const prices = item.trays.map((t) => t.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return <span className="font-bold text-foreground">${min}</span>;
  return (
    <span className="font-bold text-foreground">
      ${min}–${max}
    </span>
  );
}

// ─── Menu item card ─────────────────────────────────────────────────
function MenuItemCard({
  item,
  recommendedSize,
}: {
  item: MenuItem;
  recommendedSize: TraySize | null;
}) {
  const { addItem, items } = useCart();
  const [selectedTray, setSelectedTray] = useState<TraySize>(
    recommendedSize || "medium"
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const selectedTrayOption = item.trays.find((t) => t.size === selectedTray)!;
  const inCart = items
    .filter((i) => i.menuItem.id === item.id)
    .reduce((sum, i) => sum + i.quantity, 0);

  function handleAdd() {
    addItem(item, selectedTray, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <Card className="border-border card-hover flex flex-col overflow-hidden">
      {/* Category color bar */}
      <div className="h-1 bg-primary w-full" />

      <CardContent className="p-5 flex flex-col flex-1 gap-0">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            <span className="text-2xl leading-none mt-0.5 flex-shrink-0">
              {item.emoji}
            </span>
            <div className="min-w-0">
              <h3 className="font-heading font-bold text-foreground leading-snug text-base">
                {item.name}
              </h3>
              {item.popular && (
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 mt-0.5">
                  Customer Favorite
                </span>
              )}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <PriceRange item={item} />
            {inCart > 0 && (
              <div className="text-xs text-primary font-medium mt-0.5">
                {inCart} in order
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed mb-3">
          {item.description}
        </p>

        {/* Dietary badges */}
        {item.dietary.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.dietary.map((d) => (
              <Badge
                key={d}
                variant="outline"
                className="text-xs text-green-700 border-green-300 bg-green-50 font-medium"
              >
                {d}
              </Badge>
            ))}
          </div>
        )}

        {/* Allergens */}
        {item.allergens.length > 0 && (
          <div className="flex items-start gap-1.5 mb-3">
            <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground">
              Contains: {item.allergens.join(", ")}
            </p>
          </div>
        )}

        <Separator className="mb-3" />

        {/* Tray size selector */}
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Select Tray Size
          </p>
          <div className="space-y-1.5">
            {item.trays.map((tray) => {
              const isSelected = selectedTray === tray.size;
              const isRec = recommendedSize === tray.size;
              return (
                <button
                  key={tray.size}
                  onClick={() => setSelectedTray(tray.size)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md border-2 text-left transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30 bg-card"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {/* Radio dot */}
                    <div
                      className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 transition-colors ${
                        isSelected
                          ? "border-primary bg-primary"
                          : "border-muted-foreground/40"
                      }`}
                    >
                      {isSelected && (
                        <div className="w-full h-full rounded-full bg-primary-foreground scale-[0.4] m-auto" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-semibold leading-none ${isSelected ? "text-foreground" : "text-muted-foreground"}`}
                      >
                        {tray.label}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {tray.description} · {tray.servings}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    {isRec && (
                      <span className="text-[10px] font-bold uppercase tracking-wide text-primary bg-primary/10 border border-primary/20 rounded px-1.5 py-0.5">
                        Rec.
                      </span>
                    )}
                    <span
                      className={`font-bold text-sm ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                    >
                      ${tray.price}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity + Add to order */}
        <div className="flex items-center gap-2 mt-auto">
          {/* Quantity stepper */}
          <div className="flex items-center border-2 border-border rounded-md overflow-hidden">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-9 h-9 flex items-center justify-center hover:bg-secondary transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <span className="w-9 text-center text-sm font-semibold text-foreground tabular-nums">
              {qty}
            </span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="w-9 h-9 flex items-center justify-center hover:bg-secondary transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </div>

          {/* Add to order */}
          <Button
            onClick={handleAdd}
            className="flex-1 gap-1.5 font-semibold"
            variant={added ? "secondary" : "default"}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                Added!
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Add to Order —{" "}
                <span className="tabular-nums">
                  ${(selectedTrayOption.price * qty).toFixed(0)}
                </span>
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Category section header ────────────────────────────────────────
function CategoryHeader({ category }: { category: string }) {
  const meta = categoryMeta[category];
  if (!meta) return null;
  return (
    <div className="flex items-center gap-3 mb-5 mt-2">
      <span className="text-3xl">{meta.emoji}</span>
      <div>
        <h2 className="font-heading font-bold text-xl text-foreground leading-tight">
          {meta.label}
        </h2>
        <p className="text-sm text-muted-foreground">{meta.description}</p>
      </div>
      <div className="flex-1 h-px bg-border ml-2" />
    </div>
  );
}

// ─── Main menu content ──────────────────────────────────────────────
function MenuContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [guestCount, setGuestCount] = useState(0);
  const { totalItems, subtotal } = useCart();

  const recommendedSize: TraySize | null =
    guestCount > 0
      ? guestCount <= 15
        ? "small"
        : guestCount <= 30
          ? "medium"
          : "large"
      : null;

  const categories = [
    { key: "all", label: "Full Menu", emoji: "🍽️" },
    ...Object.entries(categoryMeta).map(([key, meta]) => ({
      key,
      label: meta.label,
      emoji: meta.emoji,
    })),
  ];

  const groupedItems =
    activeCategory === "all"
      ? Object.keys(categoryMeta).map((cat) => ({
          category: cat,
          items: menuItems.filter((m) => m.category === cat),
        }))
      : [
          {
            category: activeCategory,
            items: menuItems.filter((m) => m.category === activeCategory),
          },
        ];

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />

      {/* Page header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="font-heading text-3xl font-bold text-foreground mb-1">
            Catering Menu
          </h1>
          <p className="text-muted-foreground text-sm">
            All items available in small, medium, and large trays. Prices shown
            per tray. 48-hour advance notice required for all orders.
          </p>
        </div>
      </div>

      {/* Sticky category nav */}
      <div className="sticky top-[65px] z-40 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto py-3 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                  activeCategory === cat.key
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <span className="text-base leading-none">{cat.emoji}</span>
                <span>{cat.label}</span>
                {activeCategory === cat.key && cat.key !== "all" && (
                  <ChevronDown className="w-3 h-3 opacity-70" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Guest count helper */}
        <GuestBanner guestCount={guestCount} setGuestCount={setGuestCount} />

        {/* Menu sections */}
        <div className="space-y-12">
          {groupedItems.map(({ category, items }) => {
            if (items.length === 0) return null;
            return (
              <section key={category}>
                <CategoryHeader category={category} />
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {items.map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      recommendedSize={recommendedSize}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {/* Sticky order bar */}
      {totalItems > 0 && (
        <div className="sticky bottom-0 border-t-2 border-primary/20 bg-card shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {totalItems} tray{totalItems !== 1 ? "s" : ""} in your order
              </p>
              <p className="text-xs text-muted-foreground">
                Subtotal: ${subtotal.toFixed(2)} (before tax)
              </p>
            </div>
            <Link href="/cart">
              <Button className="gap-2 font-semibold px-6">
                <ShoppingBag className="w-4 h-4" />
                Review Order
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
          Loading menu…
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
