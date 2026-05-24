"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Nav() {
  const pathname = usePathname();
  const { totalItems } = useCart();

  const links = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Catering Menu" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-sm shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="flex flex-col leading-none">
              <span className="font-heading font-bold text-xl text-foreground tracking-tight">
                LaCascia&apos;s
              </span>
              <span className="text-[10px] font-medium text-primary uppercase tracking-[0.12em]">
                Bakery &amp; Deli · Est. 1924
              </span>
            </div>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-7">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Cart */}
          <div className="flex items-center gap-3">
            <Link href="/cart">
              <Button
                variant={totalItems > 0 ? "default" : "outline"}
                size="sm"
                className="relative gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Order</span>
                {totalItems > 0 && (
                  <Badge className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-primary-foreground text-primary">
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
