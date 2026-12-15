import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Box } from "lucide-react";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { getAllProducts } from "@/lib/catalog";

export default async function HomePage() {
  const products = await getAllProducts();
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const sofa = bySlug.get("aranya-modular-sofa");
  const diningTable = bySlug.get("kaveri-dining-table");
  const bed = bySlug.get("mandovi-platform-bed");
  const floorLamp = bySlug.get("hampi-brass-floor-lamp");
  const bench = bySlug.get("atelier-joinery-bench");

  return (
    <div className="bg-ivory text-charcoal">
      {/* 1. Full-Bleed Architectural Hero */}
      <section className="relative border-b border-charcoal/12">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="order-2 flex flex-col justify-between px-6 py-12 sm:px-10 lg:order-1 lg:col-span-5 lg:px-16 lg:py-20">
            <div>
              <p className="text-[11px] font-sans uppercase tracking-[0.22em] text-olive">
                Collection 01 · Architectural Living
              </p>
              <h1 className="mt-6 font-display text-5xl font-normal leading-[1.02] tracking-[-0.02em] text-charcoal sm:text-6xl xl:text-[4.75rem]">
                Spaces That Speak.
                <br />
                <span className="italic text-walnut">Furniture That Feels.</span>
              </h1>
              <p className="mt-8 max-w-md text-sm leading-relaxed text-charcoal/80 sm:text-base">
                Calm, proportion-led furniture crafted in India from kiln-dried teak,
                smoked walnut, honed Rajasthan travertine, and hand-loomed textiles.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Button href="/collections" variant="primary" size="lg">
                Explore Collection
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
              <Button href="/craftsmanship" variant="secondary" size="lg">
                Our Craftsmanship
              </Button>
            </div>
          </div>

          <div className="relative order-1 aspect-[4/3] w-full overflow-hidden bg-beige lg:order-2 lg:col-span-7 lg:aspect-auto lg:min-h-[680px]">
            <Image
              src="/images/hero-living.jpg"
              alt="Sun-drenched VEDA ATELIER living room featuring the Aranya smoked walnut and oatmeal bouclé sofa and honed travertine coffee table"
              fill
              preload={true}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. Architectural Manifesto Band (Charcoal / Ivory / Brass) */}
      <section className="bg-charcoal text-ivory py-20 lg:py-28">
        <SectionContainer as="div">
          <RevealBlock className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-[11px] font-sans uppercase tracking-[0.22em] text-brass">
                Architectural Discipline
              </p>
              <p className="mt-6 font-display text-3xl font-normal leading-[1.18] text-ivory sm:text-4xl lg:text-[2.75rem]">
                We design for urban Indian homes seeking quiet permanence—where raw
                timber grain, cool stone, and soft natural weave replace ornament.
              </p>
            </div>
            <div className="lg:col-span-3 lg:col-start-10">
              <p className="text-xs leading-relaxed text-beige/85">
                Every piece is crafted to order in small batches and priced transparently
                in INR (₹), inclusive of 18% GST.
              </p>
              <Link
                href="/about"
                className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ivory underline underline-offset-4 hover:text-brass"
              >
                Read Atelier Philosophy
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </RevealBlock>
        </SectionContainer>
      </section>

      {/* 3. Asymmetric Material & Joinery Diptych */}
      <SectionContainer className="py-20 lg:py-32">
        <RevealBlock className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Link href="/craftsmanship" className="group block">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
                <Image
                  src="/images/craft-atelier.jpg"
                  alt="Hand-rubbed smoked walnut dovetails, Burma teak joinery, brushed brass inlay, and travertine samples on the VEDA ATELIER workbench"
                  fill
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                />
              </div>
            </Link>
          </div>

          <div className="lg:col-span-5 lg:pb-6">
            <EditorialHeading
              eyebrow="Material Provenance"
              title="Quiet joinery built for Indian climates."
              subtitle="Every plank is air-seasoned for fourteen months and joined with wedged tenons and solid brass hardware—honoring natural expansion across monsoon and dry seasons."
            />
            {bench ? (
              <div className="mt-8 border-t border-charcoal/15 pt-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <Link
                      href={`/products/${bench.slug}`}
                      className="font-display text-2xl text-charcoal hover:text-walnut transition-colors"
                    >
                      {bench.name}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal/70">{bench.dimensionsCm}</p>
                  </div>
                  <PriceDisplay amountInr={bench.priceInr} size="sm" className="text-right" />
                </div>
                <div className="mt-6 flex flex-wrap gap-6">
                  <Button href={`/products/${bench.slug}`} variant="text">
                    Inspect Piece
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                  <Button href="/craftsmanship" variant="text">
                    Material Archive
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </RevealBlock>
      </SectionContainer>

      {/* 4. Staggered Room Narratives (Non-grid Editorial Layout) */}
      <section className="border-t border-charcoal/12 bg-beige/35 py-20 lg:py-32">
        <SectionContainer as="div">
          <div className="mb-14 flex flex-col justify-between gap-6 border-b border-charcoal/12 pb-8 sm:flex-row sm:items-end">
            <EditorialHeading
              eyebrow="Spatial Narratives"
              title="Objects composed for real rooms."
            />
            <Button href="/collections" variant="secondary">
              View All Ten Pieces
            </Button>
          </div>

          {/* Row 1: Dining Portrait + Living Feature */}
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
            {diningTable ? (
              <RevealBlock className="lg:col-span-6">
                <Link href={`/products/${diningTable.slug}`} className="group block">
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-beige">
                    <Image
                      src={diningTable.images[0]?.url ?? "/images/dining-sanctuary.jpg"}
                      alt={diningTable.images[0]?.alt ?? diningTable.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
                <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-olive">
                      Gathering Forms · {diningTable.category}
                    </p>
                    <Link
                      href={`/products/${diningTable.slug}`}
                      className="mt-2 block font-display text-3xl text-charcoal hover:text-walnut transition-colors"
                    >
                      {diningTable.name}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal/70">{diningTable.dimensionsCm}</p>
                  </div>
                  <PriceDisplay amountInr={diningTable.priceInr} size="sm" className="sm:text-right" />
                </div>
              </RevealBlock>
            ) : null}

            {sofa ? (
              <RevealBlock delay={0.1} className="lg:col-span-5 lg:col-start-8 lg:mt-24">
                <Link href={`/products/${sofa.slug}`} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
                    <Image
                      src={sofa.images[0]?.url ?? "/images/hero-living.jpg"}
                      alt={sofa.images[0]?.alt ?? sofa.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 38vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
                <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-olive">
                      Quiet Architecture · {sofa.category}
                    </p>
                    <Link
                      href={`/products/${sofa.slug}`}
                      className="mt-2 block font-display text-3xl text-charcoal hover:text-walnut transition-colors"
                    >
                      {sofa.name}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal/70">{sofa.dimensionsCm}</p>
                  </div>
                  <PriceDisplay amountInr={sofa.priceInr} size="sm" className="sm:text-right" />
                </div>
              </RevealBlock>
            ) : null}
          </div>

          {/* Row 2: Lighting Portrait + Bedroom Sanctuary */}
          <div className="mt-20 grid grid-cols-1 gap-16 lg:mt-28 lg:grid-cols-12">
            {floorLamp ? (
              <RevealBlock className="lg:col-span-4 lg:mt-16">
                <Link href={`/products/${floorLamp.slug}`} className="group block">
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-beige">
                    <Image
                      src={floorLamp.images[0]?.url ?? "/images/prod-floor-lamp.jpg"}
                      alt={floorLamp.images[0]?.alt ?? floorLamp.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 32vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
                <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-olive">
                      Luminous Objects
                    </p>
                    <Link
                      href={`/products/${floorLamp.slug}`}
                      className="mt-2 block font-display text-2xl text-charcoal hover:text-walnut transition-colors"
                    >
                      {floorLamp.name}
                    </Link>
                  </div>
                  <PriceDisplay amountInr={floorLamp.priceInr} size="sm" className="sm:text-right" />
                </div>
              </RevealBlock>
            ) : null}

            {bed ? (
              <RevealBlock delay={0.1} className="lg:col-span-7 lg:col-start-6">
                <Link href={`/products/${bed.slug}`} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
                    <Image
                      src={bed.images[0]?.url ?? "/images/bedroom-retreat.jpg"}
                      alt={bed.images[0]?.alt ?? bed.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
                <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-olive">
                      Sanctuary Series · {bed.category}
                    </p>
                    <Link
                      href={`/products/${bed.slug}`}
                      className="mt-2 block font-display text-3xl text-charcoal hover:text-walnut transition-colors"
                    >
                      {bed.name}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal/70">{bed.dimensionsCm}</p>
                  </div>
                  <PriceDisplay amountInr={bed.priceInr} size="sm" className="sm:text-right" />
                </div>
              </RevealBlock>
            ) : null}
          </div>
        </SectionContainer>
      </section>

      {/* 5. 3D / AR Spatial Preview & Private Consultation Band */}
      <SectionContainer className="py-20 lg:py-28">
        <RevealBlock className="grid grid-cols-1 gap-12 border border-charcoal/15 bg-ivory p-8 sm:p-12 lg:grid-cols-12 lg:items-center lg:p-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-charcoal/20 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-olive">
              <Box className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Spatial Scale · 3D & AR Demo</span>
            </div>
            <h2 className="mt-6 font-display text-3xl text-charcoal sm:text-5xl">
              Inspect proportion in 3D before commissioning.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-charcoal/75 sm:text-base">
              Preview architectural silhouettes in interactive 3D or place a representative
              scale demo model directly inside your apartment via mobile AR.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
            <Button href="/products/kaveri-dining-table#viewer-3d" variant="primary" size="lg">
              Launch 3D / AR Demo
            </Button>
            <Button href="/contact" variant="secondary" size="lg">
              Book Salon Visit
            </Button>
          </div>
        </RevealBlock>
      </SectionContainer>
    </div>
  );
}
