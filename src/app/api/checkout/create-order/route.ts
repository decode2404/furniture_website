import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import Razorpay from "razorpay";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/checkout-schema";
import { extractIncludedGst } from "@/lib/format";

function generateOrderNumber(): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `VA-2026-${random}`;
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout details." },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    const data = parsed.data;

    // Fetch authoritative products & variants from SQLite
    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { variants: true },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const resolvedItems: Array<{
      productId: string;
      variantId: string | null;
      productName: string;
      variantName: string;
      quantity: number;
      unitPriceInr: number;
    }> = [];

    let subtotalInr = 0;

    for (const reqItem of data.items) {
      const product = productMap.get(reqItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: "One or more selected products could not be found." },
          { status: 400 }
        );
      }

      const matchedVariant = reqItem.variantId
        ? product.variants.find((v) => v.id === reqItem.variantId)
        : product.variants[0];

      const unitPriceInr = product.priceInr + (matchedVariant?.priceDeltaInr ?? 0);
      subtotalInr += unitPriceInr * reqItem.quantity;

      resolvedItems.push({
        productId: product.id,
        variantId: matchedVariant?.id ?? null,
        productName: product.name,
        variantName: matchedVariant?.name ?? "Standard Edition",
        quantity: reqItem.quantity,
        unitPriceInr,
      });
    }

    const gstSplit = extractIncludedGst(subtotalInr, 18);
    const shippingInr = 0;
    const totalInr = subtotalInr + shippingInr;
    const orderNumber = generateOrderNumber();

    const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
    const hasRazorpayTestKeys =
      keyId.startsWith("rzp_test_") && keySecret.length > 0;

    if (hasRazorpayTestKeys) {
      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const rzpOrder = await razorpay.orders.create({
        amount: totalInr * 100,
        currency: "INR",
        receipt: orderNumber,
      });

      const order = await prisma.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id ?? null,
          customerName: data.customerName,
          customerEmail: data.customerEmail.toLowerCase(),
          customerPhone: data.customerPhone,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2 || null,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          subtotalInr,
          gstIncludedInr: gstSplit.gstAmountInr,
          shippingInr,
          totalInr,
          paymentMode: "RAZORPAY_TEST",
          paymentStatus: "PENDING",
          razorpayOrderId: rzpOrder.id,
          status: "PLACED",
          items: {
            create: resolvedItems,
          },
        },
      });

      return NextResponse.json(
        {
          mode: "RAZORPAY_TEST",
          orderId: order.id,
          orderNumber: order.orderNumber,
          razorpayOrderId: rzpOrder.id,
          amountPaise: totalInr * 100,
          keyId,
        },
        { status: 201 }
      );
    }

    // Explicit Demo mode when Razorpay test keys are not configured
    const demoOrder = await prisma.order.create({
      data: {
        orderNumber,
        userId: session?.user?.id ?? null,
        customerName: data.customerName,
        customerEmail: data.customerEmail.toLowerCase(),
        customerPhone: data.customerPhone,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2 || null,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        subtotalInr,
        gstIncludedInr: gstSplit.gstAmountInr,
        shippingInr,
        totalInr,
        paymentMode: "DEMO",
        paymentStatus: "PENDING",
        status: "PLACED",
        items: {
          create: resolvedItems,
        },
      },
    });

    return NextResponse.json(
      {
        mode: "DEMO",
        orderId: demoOrder.id,
        orderNumber: demoOrder.orderNumber,
        totalInr,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Unable to create order right now." },
      { status: 500 }
    );
  }
}
