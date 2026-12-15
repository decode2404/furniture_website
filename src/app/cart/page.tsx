"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { useAtelierStore } from "@/store/useAtelierStore";
import { extractIncludedGst, formatInr } from "@/lib/format";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";

export default function CartPage() {
  const mounted = useIsHydrated();
  const bag = useAtelierStore((s) => s.bag);
  const updateQuantity = useAtelierStore((s) => s.updateQuantity);
  const removeFromBag = useAtelierStore((s) => s.removeFromBag);

  if (!mounted) {
    return (
      <SectionContainer className="py-24">
        <p className="font-display text-2xl text-charcoal/70">Loading your selection...</p>
      </SectionContainer>
    );
  }

  const subtotalInr = bag.reduce(
    (sum, item) => sum + item.unitPriceInr * item.quantity,
    0
  );
  const gstSplit = extractIncludedGst(subtotalInr, 18);

  return (
    <SectionContainer className="py-16 lg:py-24">
      <div className="border-b border-charcoal/12 pb-10">
        <EditorialHeading
          eyebrow="Your Selection"
          title="Shopping Bag"
          subtitle="White-glove metro delivery across India is complimentary. All displayed prices are inclusive of 18% GST."
          as="h1"
        />
      </div>

      {bag.length === 0 ? (
        <div className="py-20">
          <p className="font-display text-3xl text-charcoal">
            Your shopping bag is currently empty.
          </p>
          <p className="mt-3 text-sm text-charcoal/75">
            Explore our seating, dining tables, and lighting editions.
          </p>
          <div className="mt-8">
            <Button href="/collections" variant="primary" size="lg">
              Explore Collection
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-charcoal/12 border-b border-charcoal/12">
              {bag.map((item) => (
                <li
                  key={item.variantId}
                  className="flex flex-col gap-6 py-8 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-beige sm:h-32 sm:w-40 sm:shrink-0"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, 160px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          className="font-display text-2xl text-charcoal hover:text-walnut"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-charcoal/70">
                          {item.variantName} · SKU: {item.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBag(item.variantId)}
                        aria-label={`Remove ${item.name}`}
                        className="flex h-10 w-10 items-center justify-center text-charcoal/60 hover:text-walnut cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-charcoal/25">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="flex h-11 w-11 items-center justify-center text-charcoal hover:bg-beige/40 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <span className="px-4 text-xs font-sans">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="flex h-11 w-11 items-center justify-center text-charcoal hover:bg-beige/40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-medium text-charcoal">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </p>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-olive">
                          Inclusive of 18% GST
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4">
            <div className="border border-charcoal/15 bg-beige/25 p-6 sm:p-8">
              <h2 className="font-display text-2xl text-charcoal">Order Summary</h2>
              <dl className="mt-6 space-y-3 border-b border-charcoal/12 pb-6 text-sm">
                <div className="flex justify-between">
                  <dt className="text-charcoal/75">Taxable Value</dt>
                  <dd className="text-charcoal">{formatInr(gstSplit.baseAmountInr)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal/75">Included GST (18%)</dt>
                  <dd className="text-charcoal">{formatInr(gstSplit.gstAmountInr)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal/75">White-Glove Metro Delivery</dt>
                  <dd className="text-olive">Complimentary</dd>
                </div>
              </dl>

              <div className="mt-6 flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-[0.16em] text-charcoal">
                  Total (INR)
                </span>
                <span className="text-2xl font-medium text-charcoal">
                  {formatInr(subtotalInr)}
                </span>
              </div>
              <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-olive">
                Inclusive of 18% GST
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <Button href="/checkout" variant="primary" size="lg" className="w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Button>
                <Button href="/collections" variant="secondary" className="w-full">
                  Continue Exploring
                </Button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </SectionContainer>
  );
}
