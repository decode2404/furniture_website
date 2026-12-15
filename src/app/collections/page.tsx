import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllProducts } from "@/lib/catalog";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { SectionContainer } from "@/components/ui/SectionContainer";

export const metadata: Metadata = {
  title: "Collections — VEDA ATELIER",
  description:
    "Explore solid walnut, seasoned Burma teak, travertine, and linen furniture crafted for contemporary Indian homes.",
};

interface CollectionsPageProps {
  searchParams: Promise<{ category?: string }>;
}

async function CollectionsContent({ searchParams }: CollectionsPageProps) {
  const [products, params] = await Promise.all([getAllProducts(), searchParams]);
  return <CollectionExplorer products={products} initialCategory={params.category} />;
}

export default function CollectionsPage({ searchParams }: CollectionsPageProps) {
  return (
    <Suspense
      fallback={
        <SectionContainer className="py-24">
          <p className="font-display text-2xl text-charcoal/70">Loading atelier archive...</p>
        </SectionContainer>
      }
    >
      <CollectionsContent searchParams={searchParams} />
    </Suspense>
  );
}
