import type { Metadata } from "next";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { InquiryForm } from "@/components/contact/InquiryForm";

export const metadata: Metadata = {
  title: "Private Consultations & Contact — VEDA ATELIER",
  description:
    "Book a private salon appointment in Bengaluru or Mumbai, or request timber and stone swatches.",
};

export default function ContactPage() {
  return (
    <div className="bg-ivory text-charcoal">
      <SectionContainer className="py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <EditorialHeading
              eyebrow="Private Appointments (Demo)"
              title="Begin a conversation about your space."
              subtitle="Our interior architects assist with custom sizing, timber sample boxes, and trade specifications across India."
              as="h1"
            />

            <div className="mt-12 space-y-8 border-t border-charcoal/15 pt-8 text-sm">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
                  Bengaluru Atelier (Demo)
                </p>
                <p className="mt-2 font-display text-2xl text-charcoal">
                  742, 100 Feet Road, Indiranagar
                </p>
                <p className="mt-1 text-charcoal/70">Bengaluru 560038 · Tue–Sun, 11am – 7pm</p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
                  Mumbai Salon (Demo)
                </p>
                <p className="mt-2 font-display text-2xl text-charcoal">
                  14 Ropewalk Lane, Kala Ghoda
                </p>
                <p className="mt-1 text-charcoal/70">Mumbai 400001 · By Appointment</p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
                  Direct Desk (Demo)
                </p>
                <p className="mt-2 text-charcoal">concierge@vedaatelier.in · +91 80 4120 0000</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border border-charcoal/15 bg-beige/20 p-6 sm:p-10">
            <h2 className="font-display text-3xl text-charcoal">
              Architectural & Client Inquiry
            </h2>
            <p className="mt-2 mb-8 text-xs uppercase tracking-[0.14em] text-olive">
              Stored locally in SQLite · Demo Consultation Desk
            </p>
            <InquiryForm />
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
