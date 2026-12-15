import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/format";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

async function OrderContent({ params }: OrderPageProps) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const isDemo = order.paymentMode === "DEMO";

  return (
    <SectionContainer className="py-16 lg:py-24">
      <div className="border-b border-charcoal/12 pb-10">
        <div className="mb-4 inline-block border border-charcoal/25 bg-beige/40 px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-walnut">
          {isDemo
            ? "DEMO ORDER — NO LIVE PAYMENT PROCESSED"
            : `RAZORPAY TEST MODE · ${order.paymentStatus}`}
        </div>
        <EditorialHeading
          eyebrow={`Order Reference · ${order.orderNumber}`}
          title="Thank you for your VEDA ATELIER selection."
          subtitle="A GST-inclusive order summary is recorded below. White-glove dispatch details are coordinated prior to shipment."
          as="h1"
        />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-display text-3xl text-charcoal">Commissioned Pieces</h2>
          <ul className="divide-y divide-charcoal/12 border-y border-charcoal/12">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-4 py-5 text-sm"
              >
                <div>
                  <p className="font-display text-xl text-charcoal">
                    {item.productName}
                  </p>
                  <p className="mt-1 text-xs text-charcoal/70">
                    {item.variantName} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-medium text-charcoal">
                  {formatInr(item.unitPriceInr * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-4 pt-4">
            <Button href="/collections" variant="primary">
              Continue Exploring
            </Button>
            <Link
              href="/account"
              className="inline-flex min-h-[44px] items-center justify-center border border-charcoal/35 px-6 text-xs uppercase tracking-[0.16em] text-charcoal hover:border-charcoal"
            >
              Client Account
            </Link>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="border border-charcoal/15 bg-beige/25 p-6 sm:p-8">
            <h2 className="font-display text-2xl text-charcoal">
              Delivery & Tax Invoice Summary
            </h2>

            <div className="mt-5 border-b border-charcoal/12 pb-5 text-sm text-charcoal/80">
              <p className="font-medium text-charcoal">{order.customerName}</p>
              <p>{order.addressLine1}</p>
              {order.addressLine2 ? <p>{order.addressLine2}</p> : null}
              <p>
                {order.city}, {order.state} – {order.pincode}
              </p>
              <p className="mt-2 text-xs text-charcoal/70">
                {order.customerPhone} · {order.customerEmail}
              </p>
            </div>

            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal/75">Taxable Base</dt>
                <dd>{formatInr(order.subtotalInr - order.gstIncludedInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/75">Included GST (18%)</dt>
                <dd>{formatInr(order.gstIncludedInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/75">Payment Mode</dt>
                <dd className="uppercase">{order.paymentMode}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/75">Payment Status</dt>
                <dd className="uppercase">{order.paymentStatus}</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-baseline justify-between border-t border-charcoal/15 pt-5">
              <span className="text-xs uppercase tracking-[0.16em] text-charcoal">
                Total (INR)
              </span>
              <span className="text-2xl font-medium text-charcoal">
                {formatInr(order.totalInr)}
              </span>
            </div>
            <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-olive">
              Inclusive of 18% GST
            </p>
          </div>
        </aside>
      </div>
    </SectionContainer>
  );
}

export default function OrderConfirmationPage({ params }: OrderPageProps) {
  return (
    <Suspense
      fallback={
        <SectionContainer className="py-24">
          <p className="font-display text-2xl text-charcoal/70">Loading order receipt...</p>
        </SectionContainer>
      }
    >
      <OrderContent params={params} />
    </Suspense>
  );
}
