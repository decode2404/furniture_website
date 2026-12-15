import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import {
  AdminStudioClient,
  type AdminInquiryRow,
  type AdminOrderRow,
  type AdminProductRow,
  type AdminSubscriberRow,
} from "@/components/admin/AdminStudioClient";

export const metadata: Metadata = {
  title: "Atelier Admin Studio — VEDA ATELIER",
  description: "Protected studio management for orders, catalog inventory, and inquiries.",
};

async function AdminStudioContent() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/account");
  }

  const [orders, products, inquiries, subscribers] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      include: { variants: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const orderRows: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    city: o.city,
    state: o.state,
    pincode: o.pincode,
    totalInr: o.totalInr,
    paymentMode: o.paymentMode,
    paymentStatus: o.paymentStatus,
    status: o.status,
    createdAtIso: o.createdAt.toISOString(),
    itemsSummary: o.items
      .map((i) => `${i.quantity}× ${i.productName} (${i.variantName})`)
      .join(", "),
  }));

  const productRows: AdminProductRow[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    priceInr: p.priceInr,
    inStock: p.inStock,
    variants: p.variants.map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku,
      stockCount: v.stockCount,
    })),
  }));

  const inquiryRows: AdminInquiryRow[] = inquiries.map((i) => ({
    id: i.id,
    name: i.name,
    email: i.email,
    phone: i.phone,
    projectType: i.projectType,
    message: i.message,
    status: i.status,
    createdAtIso: i.createdAt.toISOString(),
  }));

  const subscriberRows: AdminSubscriberRow[] = subscribers.map((s) => ({
    id: s.id,
    email: s.email,
    createdAtIso: s.createdAt.toISOString(),
  }));

  return (
    <SectionContainer className="py-16 lg:py-24">
      <div className="border-b border-charcoal/12 pb-10">
        <EditorialHeading
          eyebrow="Role-Protected Console · ADMIN"
          title="VEDA ATELIER Studio"
          subtitle={`Signed in as ${session.user.name ?? session.user.email}. Manage fulfillment statuses, catalog stock, and private consultation inquiries.`}
          as="h1"
        />
      </div>

      <AdminStudioClient
        initialOrders={orderRows}
        initialProducts={productRows}
        initialInquiries={inquiryRows}
        subscribers={subscriberRows}
      />
    </SectionContainer>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <SectionContainer className="py-24">
          <p className="font-display text-2xl text-charcoal/70">
            Verifying studio credentials...
          </p>
        </SectionContainer>
      }
    >
      <AdminStudioContent />
    </Suspense>
  );
}
