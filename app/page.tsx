import Link from "next/link";
import { ArrowRight, Clock, Heart, Users, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Nav } from "@/components/nav";
import { categoryMeta } from "@/lib/data";

const features = [
  {
    icon: Heart,
    title: "Simplify catering orders",
    description:
      "Keep every request in one place so your bakery team stops tracking catering by phone and sticky notes.",
  },
  {
    icon: Users,
    title: "Built for real events",
    description:
      "From bridal showers to office lunches, the platform supports guest counts, delivery notes, and allergy details.",
  },
  {
    icon: Clock,
    title: "Prep-ready kitchen flow",
    description:
      "Orders move from customer checkout to admin review to kitchen prep, making every event easier to manage.",
  },
];

const testimonials = [
  {
    name: "Maria C.",
    event: "Family Reunion · Burlington, MA",
    quote:
      "We've ordered from LaCascia's for every family event for the past 20 years. The party trays are always perfect and the cannoli disappear in minutes.",
    rating: 5,
  },
  {
    name: "Tom R.",
    event: "Office Catering · Woburn",
    quote:
      "Our team looks forward to LaCascia's catering every quarter. The pastry spread is second to none — real neighborhood quality.",
    rating: 5,
  },
  {
    name: "Jennifer A.",
    event: "Wedding · Burlington",
    quote:
      "The wedding cake was stunning and tasted even better than it looked. Three generations of my family have ordered from LaCascia's.",
    rating: 5,
  },
];

const occasions = [
  { label: "Family Gatherings", emoji: "🏡" },
  { label: "Corporate Lunches", emoji: "💼" },
  { label: "Birthday Parties", emoji: "🎉" },
  { label: "Weddings & Receptions", emoji: "💐" },
  { label: "Holiday Celebrations", emoji: "🎄" },
  { label: "School & Church Events", emoji: "⛪" },
];

export default function HomePage() {
  const categories = Object.entries(categoryMeta);

  return (
    <div className="flex flex-col min-h-screen">
      <Nav />

      {/* Centennial Banner */}
      <div className="bg-primary text-primary-foreground text-center py-2.5 px-4">
        <p className="text-sm font-medium tracking-wide">
          🎉 &nbsp;
          <span className="font-heading font-semibold">
            Celebrating 100 Years
          </span>
          &nbsp;— Proudly serving Burlington, MA since 1924
        </p>
      </div>

      {/* Hero */}
      <section
        style={{
          background:
            "linear-gradient(160deg, oklch(0.95 0.022 82) 0%, oklch(0.92 0.025 78) 50%, oklch(0.94 0.018 85) 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-3 py-1.5 rounded-full mb-6 border border-primary/20">
              <span className="text-base">🥐</span>
              Burlington&apos;s neighborhood bakery &amp; deli
            </div>
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
              Catering from{" "}
              <span className="text-primary">Burlington&apos;s</span> most
              beloved bakery &amp; deli
            </h1>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-xl">
              LaCascia&apos;s has been a Burlington institution for 100 years.
              Order catering online, manage event details without phone tag, and let our kitchen handle the rest.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/menu">
                <Button size="lg" className="gap-2 text-base px-6">
                  Browse Catering Menu
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/admin">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base px-6 bg-white/60"
                >
                  Admin Dashboard
                </Button>
              </Link>
            </div>

            {/* Location + phone */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                326 Cambridge St., Burlington, MA
              </div>
              <div className="hidden sm:block w-px h-4 bg-border" />
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                781-272-5203
              </div>
              <div className="hidden sm:block w-px h-4 bg-border" />
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
                48hr notice for catering
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo pathway */}
      <section className="py-14 bg-secondary/50 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
              See the process in action
            </p>
            <h2 className="font-heading text-3xl font-bold text-foreground mb-3">
              From customer order to kitchen prep
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start with a catering request, then show the bakery dashboard and kitchen prep screen to highlight how every event is coordinated.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "1. Place a catering order",
                description:
                  "Customers choose trays, enter guest counts, allergies, and pickup or delivery details.",
              },
              {
                title: "2. Review in the bakery dashboard",
                description:
                  "The admin side surfaces new orders, revenue, and kitchen-ready notes instantly.",
              },
              {
                title: "3. Prep and complete the order",
                description:
                  "The kitchen screen helps staff track each tray, allergens, and order progress.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-border bg-card p-6 text-sm">
                <div className="font-semibold text-foreground mb-3">{item.title}</div>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we cater */}
      <section className="py-10 bg-primary/5 border-y border-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-6">
            We cater for
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {occasions.map((o) => (
              <div
                key={o.label}
                className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 text-sm font-medium text-foreground"
              >
                <span>{o.emoji}</span>
                {o.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-10">
          <h2 className="font-heading text-3xl font-bold text-foreground mb-2">
            Our Catering Menu
          </h2>
          <p className="text-muted-foreground">
            Party trays, pastries, cakes, and more — available in small, medium,
            and large sizes.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(([key, meta]) => (
            <Link key={key} href={`/menu?category=${key}`}>
              <Card className="card-hover cursor-pointer border-border hover:border-primary/40 transition-colors h-full">
                <CardContent className="p-6">
                  <div className="text-4xl mb-3">{meta.emoji}</div>
                  <h3 className="font-heading font-semibold text-lg text-foreground mb-1">
                    {meta.label}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {meta.description}
                  </p>
                  <div className="flex items-center gap-1 mt-4 text-primary text-sm font-medium">
                    View trays &amp; pricing <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Why LaCascia's */}
      <section className="py-16 bg-secondary/50 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-foreground mb-2">
              Why Burlington orders from LaCascia&apos;s
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              A hundred years of baking — and counting.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    {f.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-10">
          <h2 className="font-heading text-3xl font-bold text-foreground mb-2">
            Burlington families love us
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <Card key={t.name} className="border-border">
              <CardContent className="p-6">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i} className="text-amber-400 text-sm">
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-foreground text-sm leading-relaxed mb-4 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <div className="font-semibold text-sm text-foreground">
                    {t.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{t.event}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-heading text-3xl font-bold mb-3">
            Ready to place a catering order?
          </h2>
          <p className="text-primary-foreground/75 mb-8 max-w-md mx-auto leading-relaxed">
            Browse our full party tray and catering menu — then submit your
            request and our team will be in touch within 24 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/menu">
              <Button
                size="lg"
                variant="secondary"
                className="gap-2 text-base px-8"
              >
                Browse Menu &amp; Order <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <p className="mt-6 text-primary-foreground/60 text-sm">
            Or call us at{" "}
            <a
              href="tel:7812725203"
              className="underline text-primary-foreground hover:text-primary-foreground/80 transition-colors"
            >
              781-272-5203
            </a>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-secondary/30 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="font-heading font-bold text-lg text-foreground mb-1">
                LaCascia&apos;s Bakery &amp; Deli
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Burlington&apos;s neighborhood bakery and deli, proudly
                family-owned since 1924. Celebrating 100 years.
              </p>
            </div>
            <div>
              <div className="font-semibold text-sm text-foreground mb-3">
                Visit Us
              </div>
              <div className="space-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                  326 Cambridge St., Burlington, MA 01803
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  <a
                    href="tel:7812725203"
                    className="hover:text-foreground transition-colors"
                  >
                    781-272-5203
                  </a>
                </div>
                <div className="text-xs">Mon–Sat 7 AM – 6 PM · Sun 7 AM – 3 PM</div>
              </div>
            </div>
            <div>
              <div className="font-semibold text-sm text-foreground mb-3">
                Catering
              </div>
              <div className="space-y-1.5 text-sm text-muted-foreground">
                <div>Party Trays &amp; Platters</div>
                <div>Pastries &amp; Desserts</div>
                <div>Custom Cakes</div>
                <div>Fresh-Baked Breads</div>
                <div>Beverage Service</div>
              </div>
            </div>
          </div>
          <div className="border-t border-border pt-6 text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()} LaCascia&apos;s Bakery &amp; Deli ·
            326 Cambridge St., Burlington, MA · 781-272-5203
          </div>
        </div>
      </footer>
    </div>
  );
}
