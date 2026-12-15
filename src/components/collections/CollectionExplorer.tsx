"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, ArrowUpRight } from "lucide-react";
import type { CatalogProduct, ProductCategory } from "@/types/catalog";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";

const CATEGORIES: Array<"All" | ProductCategory> = [
  "All",
  "Seating",
  "Tables",
  "Bedroom",
  "Storage",
  "Lighting",
];

const MATERIAL_FILTERS = [
  "All Materials",
  "Walnut",
  "Teak",
  "Travertine",
  "Linen & Bouclé",
  "Brass & Cane",
] as const;

type MaterialFilter = (typeof MATERIAL_FILTERS)[number];
type SortOption = "curated" | "price-asc" | "price-desc";

interface CollectionExplorerProps {
  products: CatalogProduct[];
  initialCategory?: string;
}

function matchesMaterial(materials: string[], filter: MaterialFilter): boolean {
  if (filter === "All Materials") return true;
  const joined = materials.join(" ").toLowerCase();
  switch (filter) {
    case "Walnut":
      return joined.includes("walnut");
    case "Teak":
      return joined.includes("teak");
    case "Travertine":
      return joined.includes("travertine") || joined.includes("limestone");
    case "Linen & Bouclé":
      return joined.includes("linen") || joined.includes("bouclé");
    case "Brass & Cane":
      return joined.includes("brass") || joined.includes("cane") || joined.includes("rattan");
  }
}

export function CollectionExplorer({
  products,
  initialCategory = "All",
}: CollectionExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlCategory = searchParams.get("category");
  const resolvedCategory: "All" | ProductCategory = CATEGORIES.includes(
    (urlCategory ?? initialCategory) as "All" | ProductCategory
  )
    ? ((urlCategory ?? initialCategory) as "All" | ProductCategory)
    : "All";

  const selectedCategory = resolvedCategory;
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialFilter>("All Materials");
  const [sortBy, setSortBy] = useState<SortOption>("curated");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFilterOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileFilterOpen]);

  function handleSelectCategory(cat: "All" | ProductCategory) {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "All") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    const query = params.toString();
    router.replace(query ? `/collections?${query}` : "/collections", { scroll: false });
  }

  function resetAllFilters() {
    setSelectedMaterial("All Materials");
    setSortBy("curated");
    handleSelectCategory("All");
  }

  const filteredProducts = useMemo(() => {
    const list = products.filter((product) => {
      const catOk = selectedCategory === "All" || product.category === selectedCategory;
      const matOk = matchesMaterial(product.materials, selectedMaterial);
      return catOk && matOk;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return list;
  }, [products, selectedCategory, selectedMaterial, sortBy]);

  return (
    <>
      <SectionContainer className="py-16 lg:py-24">
        <div className="border-b border-charcoal/12 pb-10">
          <EditorialHeading
            eyebrow="Archive & Objects"
            title="The VEDA ATELIER Collection"
            subtitle="Crafted to order in seasoned Indian timber, honed Rajasthan travertine, and hand-loomed natural textiles. All prices include 18% GST."
            as="h1"
          />
        </div>

        {/* Desktop Filter Bar */}
        <div className="mt-8 flex flex-col gap-6 border-b border-charcoal/12 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Category Tabs */}
            <div role="tablist" aria-label="Furniture categories" className="hidden md:flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectCategory(category)}
                    className={`min-h-[40px] border px-4 py-2 text-xs font-sans uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                      active
                        ? "border-charcoal bg-charcoal text-ivory"
                        : "border-charcoal/20 bg-transparent text-charcoal hover:border-charcoal"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Mobile Filter Trigger */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="flex min-h-[44px] items-center gap-2 border border-charcoal/30 px-4 text-xs font-sans uppercase tracking-[0.16em] text-charcoal md:hidden cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
              <span>Filter & Sort</span>
            </button>

            {/* Sort & Count */}
            <div className="flex items-center gap-4">
              <span className="text-xs text-charcoal/70">
                {filteredProducts.length} object{filteredProducts.length === 1 ? "" : "s"}
              </span>
              <label htmlFor="collection-sort" className="sr-only">
                Sort collection
              </label>
              <select
                id="collection-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 border border-charcoal/25 bg-ivory px-3 py-1.5 text-xs font-sans uppercase leading-tight tracking-[0.12em] text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
              >
                <option value="curated">Curated Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Desktop Material Chips */}
          <div className="hidden md:flex flex-wrap items-center gap-2">
            <span className="mr-2 text-[11px] font-sans uppercase tracking-[0.18em] text-olive">
              Material:
            </span>
            {MATERIAL_FILTERS.map((material) => {
              const active = selectedMaterial === material;
              return (
                <button
                  key={material}
                  type="button"
                  onClick={() => setSelectedMaterial(material)}
                  className={`min-h-[36px] border px-3 py-1 text-[11px] font-sans uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    active
                      ? "border-walnut bg-walnut text-ivory"
                      : "border-charcoal/15 bg-transparent text-charcoal/80 hover:border-charcoal/40"
                  }`}
                >
                  {material}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display text-3xl text-charcoal">
              No pieces match this exact combination.
            </p>
            <p className="mt-2 text-sm text-charcoal/70">
              Try clearing a material or category filter to view the full atelier archive.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 min-h-[44px] border border-charcoal bg-charcoal px-6 text-xs font-sans uppercase tracking-[0.16em] text-ivory hover:bg-walnut cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const primaryImage = product.images[0] ?? {
                url: "/images/hero-living.jpg",
                alt: product.name,
              };

              return (
                <article key={product.id} className="group flex flex-col justify-between">
                  <div>
                    <Link href={`/products/${product.slug}`} className="block">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
                        <Image
                          src={primaryImage.url}
                          alt={primaryImage.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                    </Link>

                    <div className="mt-5 flex items-center justify-between gap-2">
                      <p className="text-[11px] font-sans uppercase tracking-[0.18em] text-olive">
                        {product.category} · {product.collectionName}
                      </p>
                      <div className="flex items-center gap-1.5" aria-label="Available finishes">
                        {product.variants.map((variant) => (
                          <span
                            key={variant.id}
                            title={variant.name}
                            className="h-3 w-3 border border-charcoal/30"
                            style={{ backgroundColor: variant.finishHex }}
                          />
                        ))}
                      </div>
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      className="mt-2 flex items-start justify-between gap-2"
                    >
                      <h2 className="font-display text-2xl text-charcoal group-hover:text-walnut transition-colors">
                        {product.name}
                      </h2>
                      <ArrowUpRight
                        className="mt-1 h-4 w-4 shrink-0 text-charcoal/50 group-hover:text-charcoal transition-colors"
                        strokeWidth={1.5}
                      />
                    </Link>

                    <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                      {product.subtitle}
                    </p>
                    <p className="mt-2 text-xs text-charcoal/60">{product.dimensionsCm}</p>
                  </div>

                  <div className="mt-6 flex items-end justify-between border-t border-charcoal/12 pt-4">
                    <PriceDisplay amountInr={product.priceInr} size="sm" />
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-xs font-sans uppercase tracking-[0.14em] text-charcoal underline underline-offset-4 hover:text-walnut"
                    >
                      Inspect
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </SectionContainer>

      {/* Mobile Touch Filter Drawer */}
      {mobileFilterOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter and sort collection"
          className="fixed inset-0 z-50 flex md:hidden"
        >
          <div
            className="fixed inset-0 bg-charcoal/45"
            onClick={() => setMobileFilterOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto bg-ivory px-6 py-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-charcoal/12 pb-4">
                <span className="font-display text-2xl text-charcoal">Filter & Sort</span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="flex h-11 w-11 items-center justify-center text-charcoal cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.18em] text-olive">Category</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => handleSelectCategory(category)}
                        className={`min-h-[44px] border px-3 text-xs uppercase tracking-[0.14em] cursor-pointer ${
                          active
                            ? "border-charcoal bg-charcoal text-ivory"
                            : "border-charcoal/20 text-charcoal"
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8">
                <p className="text-[11px] uppercase tracking-[0.18em] text-olive">Material</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MATERIAL_FILTERS.map((material) => {
                    const active = selectedMaterial === material;
                    return (
                      <button
                        key={material}
                        type="button"
                        onClick={() => setSelectedMaterial(material)}
                        className={`min-h-[44px] border px-3 text-xs uppercase tracking-[0.12em] cursor-pointer ${
                          active
                            ? "border-walnut bg-walnut text-ivory"
                            : "border-charcoal/20 text-charcoal"
                        }`}
                      >
                        {material}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-charcoal/12 pt-5">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="min-h-[48px] w-full bg-charcoal text-xs uppercase tracking-[0.18em] text-ivory cursor-pointer"
              >
                Show {filteredProducts.length} Object{filteredProducts.length === 1 ? "" : "s"}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllFilters();
                  setMobileFilterOpen(false);
                }}
                className="min-h-[44px] w-full border border-charcoal/30 text-xs uppercase tracking-[0.16em] text-charcoal cursor-pointer"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
