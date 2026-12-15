"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Trash2 } from "lucide-react";
import { useAtelierStore, type WishlistEntry } from "@/store/useAtelierStore";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { Button } from "@/components/ui/Button";

export default function WishlistPage() {
  const { status } = useSession();
  const mounted = useIsHydrated();
  const wishlist = useAtelierStore((s) => s.wishlist);
  const toggleWishlist = useAtelierStore((s) => s.toggleWishlist);
  const setWishlist = useAtelierStore((s) => s.setWishlist);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/wishlist")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: WishlistEntry[] } | null) => {
        if (data?.items && data.items.length > 0 && wishlist.length === 0) {
          setWishlist(data.items);
        }
      })
      .catch(() => {
        // ignore background sync error
      });
  }, [status, setWishlist, wishlist.length]);

  async function handleRemove(entry: WishlistEntry) {
    toggleWishlist(entry);
    if (status === "authenticated") {
      await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: entry.productId }),
      });
    }
  }

  if (!mounted) {
    return (
      <SectionContainer className="py-24">
        <p className="font-display text-2xl text-charcoal/70">Loading saved objects...</p>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer className="py-16 lg:py-24">
      <div className="border-b border-charcoal/12 pb-10">
        <EditorialHeading
          eyebrow="Saved Objects"
          title="Your Atelier Wishlist"
          subtitle="Keep shortlist selections for residential rooms. Sign in to preserve saved objects across devices."
          as="h1"
        />
      </div>

      {wishlist.length === 0 ? (
        <div className="py-20">
          <p className="font-display text-3xl text-charcoal">No saved pieces yet.</p>
          <p className="mt-3 text-sm text-charcoal/75">
            Tap Save on any furniture piece to curate your room shortlist.
          </p>
          <div className="mt-8">
            <Button href="/collections" variant="primary" size="lg">
              Explore Collection
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((entry) => (
            <article key={entry.productId} className="flex flex-col justify-between border border-charcoal/12 p-5">
              <div>
                <Link href={`/products/${entry.slug}`} className="block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
                    <Image
                      src={entry.imageUrl}
                      alt={entry.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                </Link>
                <Link
                  href={`/products/${entry.slug}`}
                  className="mt-5 block font-display text-2xl text-charcoal hover:text-walnut"
                >
                  {entry.name}
                </Link>
                <div className="mt-2">
                  <PriceDisplay amountInr={entry.priceInr} size="sm" />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-charcoal/12 pt-4">
                <Button href={`/products/${entry.slug}`} variant="primary" className="flex-1">
                  Select Finish & Add
                </Button>
                <button
                  type="button"
                  onClick={() => handleRemove(entry)}
                  aria-label={`Remove ${entry.name} from saved pieces`}
                  className="flex h-11 w-11 items-center justify-center border border-charcoal/25 text-charcoal hover:border-walnut hover:text-walnut cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </SectionContainer>
  );
}
