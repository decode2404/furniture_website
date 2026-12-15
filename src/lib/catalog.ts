import { prisma } from "@/lib/prisma";
import type { CatalogProduct, ProductCategory, ProductImage } from "@/types/catalog";

function parseJsonArray<T>(raw: string, fallback: T[]): T[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

interface PrismaProductWithVariants {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  collectionName: string;
  description: string;
  craftStory: string;
  priceInr: number;
  gstRate: number;
  dimensionsCm: string;
  weightKg: number;
  materialsJson: string;
  careInstructions: string;
  leadTimeWeeks: number;
  featured: boolean;
  inStock: boolean;
  imagesJson: string;
  model3dUrl: string | null;
  variants: Array<{
    id: string;
    productId: string;
    name: string;
    finishHex: string;
    materialNote: string;
    sku: string;
    stockCount: number;
    priceDeltaInr: number;
  }>;
}

function mapProductRow(row: PrismaProductWithVariants): CatalogProduct {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category as ProductCategory,
    collectionName: row.collectionName,
    description: row.description,
    craftStory: row.craftStory,
    priceInr: row.priceInr,
    gstRate: row.gstRate,
    dimensionsCm: row.dimensionsCm,
    weightKg: row.weightKg,
    materials: parseJsonArray<string>(row.materialsJson, []),
    careInstructions: row.careInstructions,
    leadTimeWeeks: row.leadTimeWeeks,
    featured: row.featured,
    inStock: row.inStock,
    images: parseJsonArray<ProductImage>(row.imagesJson, [
      { url: "/images/hero-living.jpg", alt: row.name },
    ]),
    model3dUrl: row.model3dUrl,
    variants: row.variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      name: v.name,
      finishHex: v.finishHex,
      materialNote: v.materialNote,
      sku: v.sku,
      stockCount: v.stockCount,
      priceDeltaInr: v.priceDeltaInr,
    })),
  };
}

export async function getFeaturedProducts(): Promise<CatalogProduct[]> {
  "use cache";
  const rows = await prisma.product.findMany({
    where: { featured: true },
    include: { variants: true },
    orderBy: { createdAt: "asc" },
    take: 6,
  });

  return rows.map(mapProductRow);
}

export async function getAllProducts(): Promise<CatalogProduct[]> {
  "use cache";
  const rows = await prisma.product.findMany({
    include: { variants: true },
    orderBy: { createdAt: "asc" },
  });

  return rows.map(mapProductRow);
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  "use cache";
  const row = await prisma.product.findUnique({
    where: { slug },
    include: { variants: true },
  });

  return row ? mapProductRow(row) : null;
}

export async function getRelatedProducts(
  category: ProductCategory,
  excludeSlug: string
): Promise<CatalogProduct[]> {
  "use cache";
  const sameCategory = await prisma.product.findMany({
    where: {
      category,
      slug: { not: excludeSlug },
    },
    include: { variants: true },
    take: 3,
  });

  if (sameCategory.length >= 2) {
    return sameCategory.map(mapProductRow);
  }

  const fallback = await prisma.product.findMany({
    where: { slug: { not: excludeSlug } },
    include: { variants: true },
    take: 3,
  });

  return fallback.map(mapProductRow);
}
