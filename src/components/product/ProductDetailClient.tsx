"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Heart, Check, ArrowLeft, ArrowRight, Box } from "lucide-react";
import type { CatalogProduct } from "@/types/catalog";
import { extractIncludedGst, formatInr } from "@/lib/format";
import { useAtelierStore } from "@/store/useAtelierStore";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { Button } from "@/components/ui/Button";
import { ProductModelViewer } from "@/components/product/ProductModelViewer";

interface ProductDetailClientProps {
  product: CatalogProduct;
  relatedProducts: CatalogProduct[];
}

type SpecTab = "dimensions" | "materials" | "craft" | "care";

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<SpecTab>("dimensions");
  const [addedFeedback, setAddedFeedback] = useState(false);
  const mounted = useIsHydrated();

  const { status } = useSession();
  const addToBag = useAtelierStore((state) => state.addToBag);
  const openCartDrawer = useAtelierStore((state) => state.openCartDrawer);
  const toggleWishlist = useAtelierStore((state) => state.toggleWishlist);
  const wishlist = useAtelierStore((state) => state.wishlist);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const finalPriceInr = product.priceInr + (activeVariant?.priceDeltaInr ?? 0);
  const gstSplit = extractIncludedGst(finalPriceInr, product.gstRate);
  const primaryImage = product.images[0] ?? {
    url: "/images/hero-living.jpg",
    alt: product.name,
  };

  const isSaved = mounted && wishlist.some((w) => w.productId === product.id);

  function handleAddToBag() {
    if (!activeVariant) return;
    addToBag({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantId: activeVariant.id,
      variantName: activeVariant.name,
      sku: activeVariant.sku,
      unitPriceInr: finalPriceInr,
      imageUrl: primaryImage.url,
      imageAlt: primaryImage.alt,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 3200);
  }

  function handleToggleWishlist() {
    const currentlySaved = wishlist.some((w) => w.productId === product.id);
    toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceInr: finalPriceInr,
      imageUrl: primaryImage.url,
      imageAlt: primaryImage.alt,
    });
    if (status === "authenticated") {
      void fetch("/api/wishlist", {
        method: currentlySaved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
    }
  }

  return (
    <div className="bg-ivory text-charcoal">
      <SectionContainer className="py-10 lg:py-16">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-charcoal/70">
          <Link href="/collections" className="inline-flex items-center gap-1.5 hover:text-charcoal">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Collections
          </Link>
          <span>/</span>
          <Link
            href={`/collections?category=${encodeURIComponent(product.category)}`}
            className="hover:text-charcoal"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-charcoal">{product.name}</span>
        </nav>

        {/* Asymmetric 2-Column PDP Layout */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Gallery Column */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt}
                fill
                preload={true}
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover"
              />
            </div>

            {product.model3dUrl ? (
              <div className="flex items-center justify-between border border-charcoal/15 bg-beige/25 px-5 py-4">
                <div className="flex items-center gap-3">
                  <Box className="h-4 w-4 text-walnut" strokeWidth={1.5} />
                  <span className="text-xs uppercase tracking-[0.14em] text-charcoal">
                    Interactive 3D / AR Spatial Preview (Demo)
                  </span>
                </div>
                <a
                  href="#viewer-3d"
                  className="text-xs uppercase tracking-[0.14em] text-walnut underline underline-offset-4 hover:text-charcoal"
                >
                  Open 3D View
                </a>
              </div>
            ) : null}
          </div>

          {/* Right Specification & Purchase Column */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-olive">
              {product.collectionName} · {product.category}
            </p>
            <h1 className="mt-3 font-display text-4xl font-normal leading-[1.08] text-charcoal sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-charcoal/80">
              {product.subtitle}
            </p>

            {/* GST-Inclusive INR Pricing */}
            <div className="mt-8 border-y border-charcoal/12 py-6">
              <PriceDisplay amountInr={finalPriceInr} size="lg" />
              <p className="mt-2 text-xs text-charcoal/65">
                Tax breakdown: {formatInr(gstSplit.baseAmountInr)} base +{" "}
                {formatInr(gstSplit.gstAmountInr)} (18% GST included)
              </p>
            </div>

            {/* Finish / Variant Selector */}
            {product.variants.length > 0 ? (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-olive">
                    Selected Finish
                  </span>
                  {activeVariant ? (
                    <span className="text-xs text-charcoal/65">SKU: {activeVariant.sku}</span>
                  ) : null}
                </div>
                <p className="mt-1 font-display text-xl text-charcoal">
                  {activeVariant?.name}
                </p>
                {activeVariant ? (
                  <p className="mt-1 text-xs text-charcoal/70">
                    {activeVariant.materialNote}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-3">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        aria-label={`Select finish ${variant.name}`}
                        aria-pressed={selected}
                        className={`flex min-h-[44px] items-center gap-3 border px-4 py-2 text-xs transition-colors cursor-pointer ${
                          selected
                            ? "border-charcoal bg-beige/40 text-charcoal"
                            : "border-charcoal/20 bg-transparent text-charcoal/80 hover:border-charcoal"
                        }`}
                      >
                        <span
                          className="h-4 w-4 border border-charcoal/30"
                          style={{ backgroundColor: variant.finishHex }}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Primary Actions */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                onClick={handleAddToBag}
                variant="primary"
                size="lg"
                className="flex-1"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                    Added to Bag
                  </>
                ) : (
                  "Add to Bag"
                )}
              </Button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={isSaved ? "Remove from saved pieces" : "Save piece to wishlist"}
                aria-pressed={isSaved}
                className={`flex min-h-[48px] items-center justify-center gap-2 border px-5 text-xs font-sans uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  isSaved
                    ? "border-walnut bg-walnut text-ivory"
                    : "border-charcoal/35 bg-transparent text-charcoal hover:border-charcoal"
                }`}
              >
                <Heart
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  fill={isSaved ? "currentColor" : "none"}
                />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>
            </div>

            {addedFeedback ? (
              <div
                role="status"
                className="mt-4 flex items-center justify-between border border-olive/40 bg-beige/40 px-4 py-3 text-xs text-charcoal"
              >
                <span>Added {product.name} to your selection.</span>
                <button
                  type="button"
                  onClick={openCartDrawer}
                  className="uppercase tracking-[0.14em] underline underline-offset-4 cursor-pointer"
                >
                  Open Bag
                </button>
              </div>
            ) : null}

            {/* Lead Time & Description */}
            <div className="mt-8 space-y-4 border-t border-charcoal/12 pt-6 text-sm leading-relaxed text-charcoal/80">
              <p>{product.description}</p>
              <p className="text-xs uppercase tracking-[0.14em] text-olive">
                Estimated Dispatch: {product.leadTimeWeeks} weeks · White-glove delivery across metro India
              </p>
            </div>

            {/* Specification Tabs */}
            <div className="mt-8 border-t border-charcoal/12 pt-6">
              <div role="tablist" aria-label="Product specifications" className="flex flex-wrap gap-2 border-b border-charcoal/12 pb-3">
                {(
                  [
                    ["dimensions", "Dimensions"],
                    ["materials", "Materials"],
                    ["craft", "Craftsmanship"],
                    ["care", "Care"],
                  ] as const
                ).map(([key, label]) => {
                  const active = activeTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(key)}
                      className={`min-h-[36px] px-3 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                        active
                          ? "bg-charcoal text-ivory"
                          : "text-charcoal/70 hover:text-charcoal"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 text-sm leading-relaxed text-charcoal/80">
                {activeTab === "dimensions" ? (
                  <dl className="grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-olive">
                        Dimensions
                      </dt>
                      <dd className="mt-1 text-charcoal">{product.dimensionsCm}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-olive">
                        Approximate Weight
                      </dt>
                      <dd className="mt-1 text-charcoal">{product.weightKg} kg</dd>
                    </div>
                  </dl>
                ) : null}

                {activeTab === "materials" ? (
                  <ul className="space-y-2">
                    {product.materials.map((mat) => (
                      <li key={mat} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 bg-walnut" />
                        <span>{mat}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {activeTab === "craft" ? <p>{product.craftStory}</p> : null}

                {activeTab === "care" ? <p>{product.careInstructions}</p> : null}
              </div>
            </div>
          </div>
        </div>

        {/* 3D / AR Model Viewer Section */}
        {product.model3dUrl ? (
          <div className="mt-20 lg:mt-28">
            <ProductModelViewer
              modelUrl={product.model3dUrl}
              productName={product.name}
            />
          </div>
        ) : null}

        {/* Paired Objects */}
        {relatedProducts.length > 0 ? (
          <div className="mt-20 border-t border-charcoal/12 pt-16 lg:mt-28">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-olive">
                  Complementary Architecture
                </p>
                <h2 className="mt-2 font-display text-3xl text-charcoal">
                  Paired in the Room
                </h2>
              </div>
              <Link
                href="/collections"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-charcoal underline underline-offset-4"
              >
                Full Archive
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
              {relatedProducts.map((rel) => {
                const relImg = rel.images[0] ?? {
                  url: "/images/hero-living.jpg",
                  alt: rel.name,
                };
                return (
                  <Link key={rel.id} href={`/products/${rel.slug}`} className="group block">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
                      <Image
                        src={relImg.url}
                        alt={relImg.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-2xl text-charcoal group-hover:text-walnut transition-colors">
                      {rel.name}
                    </h3>
                    <div className="mt-2">
                      <PriceDisplay amountInr={rel.priceInr} size="sm" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}
      </SectionContainer>
    </div>
  );
}
