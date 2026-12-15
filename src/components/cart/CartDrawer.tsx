"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useAtelierStore } from "@/store/useAtelierStore";
import { extractIncludedGst, formatInr } from "@/lib/format";
import { useIsHydrated } from "@/hooks/useIsHydrated";

export function CartDrawer() {
  const mounted = useIsHydrated();
  const bag = useAtelierStore((s) => s.bag);
  const cartDrawerOpen = useAtelierStore((s) => s.cartDrawerOpen);
  const closeCartDrawer = useAtelierStore((s) => s.closeCartDrawer);
  const updateQuantity = useAtelierStore((s) => s.updateQuantity);
  const removeFromBag = useAtelierStore((s) => s.removeFromBag);

  useEffect(() => {
    if (!cartDrawerOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCartDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [cartDrawerOpen, closeCartDrawer]);

  if (!mounted || !cartDrawerOpen) return null;

  const subtotalInr = bag.reduce(
    (sum, item) => sum + item.unitPriceInr * item.quantity,
    0
  );
  const gstSplit = extractIncludedGst(subtotalInr, 18);

  return (
    <div
      id="cart-slide-over"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-charcoal/45"
        onClick={closeCartDrawer}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col justify-between bg-ivory px-6 py-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-charcoal/12 pb-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
              Your Selection
            </p>
            <h2 className="mt-1 font-display text-2xl text-charcoal">
              Shopping Bag ({bag.reduce((sum, i) => sum + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Close shopping bag"
            className="flex h-11 w-11 items-center justify-center text-charcoal hover:text-walnut cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto py-6">
          {bag.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl text-charcoal">Your bag is empty.</p>
              <p className="mt-2 text-sm text-charcoal/70">
                Explore solid timber and travertine pieces in our collection.
              </p>
              <Link
                href="/collections"
                onClick={closeCartDrawer}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center border border-charcoal bg-charcoal px-6 text-xs uppercase tracking-[0.16em] text-ivory hover:bg-walnut"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-6">
              {bag.map((item) => (
                <li
                  key={item.variantId}
                  className="flex gap-4 border-b border-charcoal/10 pb-6"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCartDrawer}
                    className="relative h-24 w-24 shrink-0 overflow-hidden bg-beige"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCartDrawer}
                          className="font-display text-xl text-charcoal hover:text-walnut"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromBag(item.variantId)}
                          aria-label={`Remove ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center text-charcoal/55 hover:text-walnut cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                      <p className="text-xs text-charcoal/70">{item.variantName}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-charcoal/25">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="flex h-9 w-9 items-center justify-center text-charcoal hover:bg-beige/40 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <span className="px-3 text-xs font-sans">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="flex h-9 w-9 items-center justify-center text-charcoal hover:bg-beige/40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>

                      <span className="text-sm font-medium text-charcoal">
                        {formatInr(item.unitPriceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {bag.length > 0 ? (
          <div className="border-t border-charcoal/15 pt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.16em] text-charcoal/75">
                Subtotal
              </span>
              <span className="text-lg font-medium text-charcoal">
                {formatInr(subtotalInr)}
              </span>
            </div>
            <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-olive">
              Inclusive of 18% GST ({formatInr(gstSplit.gstAmountInr)} included)
            </p>

            <div className="mt-5 flex flex-col gap-3">
              <Link
                href="/checkout"
                onClick={closeCartDrawer}
                className="flex min-h-[48px] w-full items-center justify-center bg-charcoal text-xs font-sans font-medium uppercase tracking-[0.18em] text-ivory hover:bg-walnut"
              >
                Proceed to Checkout
              </Link>
              <Link
                href="/cart"
                onClick={closeCartDrawer}
                className="flex min-h-[44px] w-full items-center justify-center border border-charcoal/30 text-xs font-sans uppercase tracking-[0.16em] text-charcoal hover:border-charcoal"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
