import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";

const updateProductSchema = z.object({
  inStock: z.boolean().optional(),
  variantStock: z
    .object({
      variantId: z.string().min(1),
      stockCount: z.number().int().min(0).max(500),
    })
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product update." },
        { status: 400 }
      );
    }

    if (parsed.data.inStock !== undefined) {
      await prisma.product.update({
        where: { id },
        data: { inStock: parsed.data.inStock },
      });
    }

    if (parsed.data.variantStock) {
      await prisma.productVariant.update({
        where: { id: parsed.data.variantStock.variantId },
        data: { stockCount: parsed.data.variantStock.stockCount },
      });
    }

    const updated = await prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    });

    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product: updated });
  } catch (error: unknown) {
    console.error("Admin update product error:", error);
    return NextResponse.json(
      { error: "Unable to update catalog item." },
      { status: 500 }
    );
  }
}
