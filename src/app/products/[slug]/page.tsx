import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProducts, getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { SectionContainer } from "@/components/ui/SectionContainer";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Object Not Found — VEDA ATELIER" };
  }
  return {
    title: `${product.name} — VEDA ATELIER`,
    description: product.subtitle,
  };
}

async function ProductContent({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.category, product.slug);

  return <ProductDetailClient product={product} relatedProducts={related} />;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <SectionContainer className="py-24">
          <p className="font-display text-2xl text-charcoal/70">Loading piece details...</p>
        </SectionContainer>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
