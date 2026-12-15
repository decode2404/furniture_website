import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

const productSeedSchema = z.array(
  z.object({
    slug: z.string().min(1),
    name: z.string().min(1),
    subtitle: z.string().min(1),
    category: z.enum(["Seating", "Tables", "Bedroom", "Storage", "Lighting"]),
    collectionName: z.string().min(1),
    description: z.string().min(1),
    craftStory: z.string().min(1),
    priceInr: z.number().int().positive(),
    gstRate: z.number().int().default(18),
    dimensionsCm: z.string().min(1),
    weightKg: z.number().positive(),
    materials: z.array(z.string().min(1)),
    careInstructions: z.string().min(1),
    leadTimeWeeks: z.number().int().positive(),
    featured: z.boolean(),
    inStock: z.boolean(),
    images: z.array(
      z.object({
        url: z.string().min(1),
        alt: z.string().min(1),
      })
    ),
    model3dUrl: z.string().nullable(),
    variants: z.array(
      z.object({
        name: z.string().min(1),
        finishHex: z.string().min(4),
        materialNote: z.string().min(1),
        sku: z.string().min(1),
        stockCount: z.number().int().nonnegative(),
        priceDeltaInr: z.number().int(),
      })
    ),
  })
);

async function main() {
  const dataPath = path.join(process.cwd(), "data", "products.json");
  const raw = fs.readFileSync(dataPath, "utf-8");
  const parsedProducts = productSeedSchema.parse(JSON.parse(raw));

  for (const item of parsedProducts) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        subtitle: item.subtitle,
        category: item.category,
        collectionName: item.collectionName,
        description: item.description,
        craftStory: item.craftStory,
        priceInr: item.priceInr,
        gstRate: item.gstRate,
        dimensionsCm: item.dimensionsCm,
        weightKg: item.weightKg,
        materialsJson: JSON.stringify(item.materials),
        careInstructions: item.careInstructions,
        leadTimeWeeks: item.leadTimeWeeks,
        featured: item.featured,
        inStock: item.inStock,
        imagesJson: JSON.stringify(item.images),
        model3dUrl: item.model3dUrl,
      },
      create: {
        slug: item.slug,
        name: item.name,
        subtitle: item.subtitle,
        category: item.category,
        collectionName: item.collectionName,
        description: item.description,
        craftStory: item.craftStory,
        priceInr: item.priceInr,
        gstRate: item.gstRate,
        dimensionsCm: item.dimensionsCm,
        weightKg: item.weightKg,
        materialsJson: JSON.stringify(item.materials),
        careInstructions: item.careInstructions,
        leadTimeWeeks: item.leadTimeWeeks,
        featured: item.featured,
        inStock: item.inStock,
        imagesJson: JSON.stringify(item.images),
        model3dUrl: item.model3dUrl,
      },
    });

    for (const variant of item.variants) {
      await prisma.productVariant.upsert({
        where: { sku: variant.sku },
        update: {
          productId: product.id,
          name: variant.name,
          finishHex: variant.finishHex,
          materialNote: variant.materialNote,
          stockCount: variant.stockCount,
          priceDeltaInr: variant.priceDeltaInr,
        },
        create: {
          productId: product.id,
          name: variant.name,
          finishHex: variant.finishHex,
          materialNote: variant.materialNote,
          sku: variant.sku,
          stockCount: variant.stockCount,
          priceDeltaInr: variant.priceDeltaInr,
        },
      });
    }
  }

  // Demo Admin and Customer accounts (passwords hashed with bcryptjs)
  const adminPasswordHash = await bcrypt.hash("VedaAtelierAdmin!2026", 12);
  const customerPasswordHash = await bcrypt.hash("VedaGuest!2026", 12);

  await prisma.user.upsert({
    where: { email: "curator@vedaatelier.in" },
    update: {
      name: "Atelier Curator (Demo Admin)",
      role: "ADMIN",
      passwordHash: adminPasswordHash,
    },
    create: {
      email: "curator@vedaatelier.in",
      name: "Atelier Curator (Demo Admin)",
      role: "ADMIN",
      passwordHash: adminPasswordHash,
    },
  });

  await prisma.user.upsert({
    where: { email: "aarav.mehta@example.in" },
    update: {
      name: "Aarav Mehta (Demo Customer)",
      role: "CUSTOMER",
      passwordHash: customerPasswordHash,
    },
    create: {
      email: "aarav.mehta@example.in",
      name: "Aarav Mehta (Demo Customer)",
      role: "CUSTOMER",
      passwordHash: customerPasswordHash,
    },
  });

  console.log(`Seeded ${parsedProducts.length} products and demo accounts.`);
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
