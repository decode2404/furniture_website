"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ShoppingBag, Heart, User } from "lucide-react";
import { useAtelierStore } from "@/store/useAtelierStore";
import { useIsHydrated } from "@/hooks/useIsHydrated";

const PRIMARY_NAV = [
  { label: "Collections", href: "/collections" },
  { label: "Seating", href: "/collections?category=Seating" },
  { label: "Tables", href: "/collections?category=Tables" },
  { label: "Bedroom", href: "/collections?category=Bedroom" },
  { label: "Craftsmanship", href: "/craftsmanship" },
  { label: "Atelier", href: "/about" },
] as const;

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useIsHydrated();
  const bag = useAtelierStore((state) => state.bag);
  const wishlist = useAtelierStore((state) => state.wishlist);
  const openCartDrawer = useAtelierStore((state) => state.openCartDrawer);

  const bagCount = mounted ? bag.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const wishlistCount = mounted ? wishlist.length : 0;

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-charcoal/12 bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-16">
        {/* Mobile Menu Trigger (44x44 touch target) */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className="flex h-11 w-11 -ml-2 items-center justify-center text-charcoal transition-colors hover:text-walnut cursor-pointer"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Left Desktop Nav */}
        <nav aria-label="Primary catalog navigation" className="hidden lg:flex items-center gap-8">
          {PRIMARY_NAV.slice(0, 4).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-sans uppercase tracking-[0.16em] text-charcoal/85 transition-colors hover:text-walnut"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Center Wordmark */}
        <Link
          href="/"
          className="whitespace-nowrap font-display text-lg sm:text-2xl font-medium tracking-[0.14em] sm:tracking-[0.18em] uppercase text-charcoal"
        >
          VEDA ATELIER
        </Link>

        {/* Right Desktop Nav + Actions */}
        <div className="flex items-center gap-6 sm:gap-8">
          <nav aria-label="Editorial navigation" className="hidden lg:flex items-center gap-8">
            {PRIMARY_NAV.slice(4).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs font-sans uppercase tracking-[0.16em] text-charcoal/85 transition-colors hover:text-walnut"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/wishlist"
              aria-label={`Saved pieces (${wishlistCount})`}
              className="relative hidden sm:flex h-11 w-11 items-center justify-center text-charcoal transition-colors hover:text-walnut"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 ? (
                <span className="absolute right-1.5 top-2 flex h-4 min-w-[16px] items-center justify-center bg-charcoal px-1 text-[10px] font-sans text-ivory">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>
            <Link
              href="/account"
              aria-label="Account"
              className="flex h-11 w-11 items-center justify-center text-charcoal transition-colors hover:text-walnut"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Open shopping bag (${bagCount} items)`}
              aria-controls="cart-slide-over"
              className="flex h-11 items-center gap-1.5 whitespace-nowrap px-1 text-charcoal transition-colors hover:text-walnut cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
              <span className="text-xs font-sans tracking-[0.1em] uppercase">Bag ({bagCount})</span>
            </button>
          </div>
        </div>
        </div>
      </header>

      {/* Mobile Touch Drawer (rendered outside <header> so backdrop-blur does not trap fixed positioning) */}
      {mobileOpen ? (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-charcoal/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto bg-ivory px-6 py-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-charcoal/12 pb-5">
                <span className="font-display text-xl tracking-[0.16em] uppercase text-charcoal">
                  VEDA ATELIER
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-11 w-11 items-center justify-center text-charcoal cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>

              <nav aria-label="Mobile links" className="mt-8 flex flex-col">
                {PRIMARY_NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[52px] items-center justify-between border-b border-charcoal/10 font-display text-2xl text-charcoal transition-colors hover:text-walnut"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs font-sans uppercase tracking-[0.14em] text-olive">
                      Explore
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="border-t border-charcoal/12 pt-6 flex flex-col gap-3">
              <div className="flex items-center gap-6">
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs font-sans uppercase tracking-[0.16em] text-charcoal"
                >
                  Saved Pieces
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs font-sans uppercase tracking-[0.16em] text-charcoal"
                >
                  Private Appointments
                </Link>
              </div>
              <p className="text-xs text-charcoal/70">
                Prices in INR (₹) · Inclusive of 18% GST
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
