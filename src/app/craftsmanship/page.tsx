import type { Metadata } from "next";
import Image from "next/image";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";
import { RevealBlock } from "@/components/ui/RevealBlock";

export const metadata: Metadata = {
  title: "Craftsmanship — VEDA ATELIER",
  description:
    "Seasoned Indian walnut, Burma teak joinery, honed Rajasthan travertine, and hand-loomed textiles crafted to endure across climates.",
};

const MATERIALS = [
  {
    origin: "Karnataka & Burma",
    title: "Air-Seasoned Walnut & Teak",
    detail:
      "Timber planks are air-dried for fourteen months before kiln stabilization to 8–10% moisture content—preventing seasonal warping across coastal Mumbai and dry Delhi winters.",
  },
  {
    origin: "Rajasthan Quarries",
    title: "Honed Beige Travertine",
    detail:
      "Vein-selected stone slabs finished by hand with diamond abrasives to a calm, chalk-matte texture and sealed with breathable food-safe mineral protection.",
  },
  {
    origin: "Panipat & Moradabad",
    title: "Hand-Loomed Bouclé & Unlacquered Brass",
    detail:
      "Breathable cotton-linen upholstery paired with solid sand-cast brass hardware that deepens gracefully into a living patina over decades.",
  },
] as const;

export default function CraftsmanshipPage() {
  return (
    <div className="bg-ivory text-charcoal">
      <SectionContainer className="py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <EditorialHeading
              eyebrow="Craftsmanship & Provenance"
              title="Honest joinery made to outlive trends."
              subtitle="Our pieces reject concealed staples and synthetic veneers. Every joint is cut to be repaired, refinished, and passed down."
              as="h1"
            />
          </div>
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
              <Image
                src="/images/craft-atelier.jpg"
                alt="VEDA ATELIER workshop bench featuring smoked walnut dovetails, Burma teak joinery, brass inlay, and travertine samples"
                fill
                preload={true}
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </SectionContainer>

      <section className="border-t border-charcoal/12 bg-beige/30 py-20 lg:py-28">
        <SectionContainer as="div">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {MATERIALS.map((item, idx) => (
              <RevealBlock key={item.title} delay={idx * 0.08} className="border-t border-charcoal/20 pt-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-olive">
                  {item.origin}
                </p>
                <h2 className="mt-3 font-display text-3xl text-charcoal">{item.title}</h2>
                <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
                  {item.detail}
                </p>
              </RevealBlock>
            ))}
          </div>
        </SectionContainer>
      </section>

      <SectionContainer className="py-20 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-beige">
              <Image
                src="/images/prod-floor-lamp.jpg"
                alt="Hampi brushed brass floor lamp turned by Moradabad artisans"
                fill
                sizes="(max-width: 1024px) 100vw, 38vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <EditorialHeading
              eyebrow="Small-Batch Production"
              title="Crafted to order in 3 to 6 weeks."
              subtitle="We never warehouse excess inventory. Commissioning each piece on demand eliminates material waste while letting you specify timber and textile finishes suited to your home."
            />
            <div className="mt-8 flex flex-wrap gap-4">
              <Button href="/collections" variant="primary" size="lg">
                Browse Objects
              </Button>
              <Button href="/contact" variant="secondary" size="lg">
                Request Material Swatches
              </Button>
            </div>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
