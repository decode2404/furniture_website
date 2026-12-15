export type ProductCategory =
  | "Seating"
  | "Tables"
  | "Bedroom"
  | "Storage"
  | "Lighting";

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductVariantInput {
  name: string;
  finishHex: string;
  materialNote: string;
  sku: string;
  stockCount: number;
  priceDeltaInr: number;
}

export interface ProductSeedItem {
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  collectionName: string;
  description: string;
  craftStory: string;
  priceInr: number;
  gstRate: number;
  dimensionsCm: string;
  weightKg: number;
  materials: string[];
  careInstructions: string;
  leadTimeWeeks: number;
  featured: boolean;
  inStock: boolean;
  images: ProductImage[];
  model3dUrl: string | null;
  variants: ProductVariantInput[];
}

export interface CatalogProduct extends ProductSeedItem {
  id: string;
  variants: Array<ProductVariantInput & { id: string; productId: string }>;
}
