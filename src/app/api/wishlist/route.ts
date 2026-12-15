import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ProductImage } from "@/types/catalog";

const wishlistBodySchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ items: [] }, { status: 200 });
  }

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  const items = rows.map((row) => {
    let firstImg: ProductImage = {
      url: "/images/hero-living.jpg",
      alt: row.product.name,
    };
    try {
      const parsed = JSON.parse(row.product.imagesJson) as ProductImage[];
      if (parsed[0]) firstImg = parsed[0];
    } catch {
      // keep fallback
    }
    return {
      productId: row.product.id,
      slug: row.product.slug,
      name: row.product.name,
      priceInr: row.product.priceInr,
      imageUrl: firstImg.url,
      imageAlt: firstImg.alt,
    };
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = wishlistBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid productId." }, { status: 400 });
  }

  await prisma.wishlistItem.upsert({
    where: {
      userId_productId: {
        userId: session.user.id,
        productId: parsed.data.productId,
      },
    },
    update: {},
    create: {
      userId: session.user.id,
      productId: parsed.data.productId,
    },
  });

  return NextResponse.json({ saved: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = wishlistBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid productId." }, { status: 400 });
  }

  await prisma.wishlistItem.deleteMany({
    where: {
      userId: session.user.id,
      productId: parsed.data.productId,
    },
  });

  return NextResponse.json({ removed: true });
}
