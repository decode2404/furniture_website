import type { Metadata } from "next";
import Image from "next/image";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "The Atelier — VEDA ATELIER",
  description:
    "The design philosophy and sustainable architectural principles behind VEDA ATELIER.",
};

export default function AboutPage() {
  return (
    <div className="bg-ivory text-charcoal">
      <SectionContainer className="py-16 lg:py-24">
        <EditorialHeading
          eyebrow="About VEDA ATELIER"
          title="Spaces That Speak. Furniture That Feels."
          subtitle="Born between Bengaluru's woodworking ateliers and Mumbai's architectural studios, VEDA ATELIER creates calm domestic anchors for modern Indian living."
          as="h1"
        />

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-beige sm:aspect-[4/3]">
              <Image
                src="/images/dining-sanctuary.jpg"
                alt="VEDA ATELIER sunlit architectural dining room with solid walnut table and woven cane seating"
                fill
                preload={true}
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6 text-sm leading-relaxed text-charcoal/80 sm:text-base">
            <p>
              Contemporary Indian apartments are filled with light, plaster, and movement—yet
              often furnished with pieces that feel overly ornate or disposable. We started
              VEDA ATELIER to bridge quiet Nordic-inspired restraint with India&apos;s deep heritage
              of timber, cane, brass, and stone craftsmanship.
            </p>
            <p>
              Every finish uses zero-VOC plant oils, FSC-certified or reclaimed timber, and
              unbleached natural upholstery. All listed INR prices are strictly transparent and
              inclusive of 18% GST.
            </p>

            <div className="border-t border-charcoal/15 pt-6">
              <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
                Salons (Demo Locations)
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="font-display text-xl text-charcoal">Bengaluru Atelier</p>
                  <p className="mt-1 text-xs text-charcoal/70">
                    100 Feet Road, Indiranagar · By Appointment (Demo)
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl text-charcoal">Mumbai Salon</p>
                  <p className="mt-1 text-xs text-charcoal/70">
                    Ropewalk Lane, Kala Ghoda · By Appointment (Demo)
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button href="/contact" variant="primary" size="lg">
                Schedule Private Consultation
              </Button>
            </div>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
