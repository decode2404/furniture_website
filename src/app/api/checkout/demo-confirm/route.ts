import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const demoConfirmSchema = z.object({
  orderId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = demoConfirmSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order identifier." }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({
      where: { id: parsed.data.orderId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (existing.paymentMode !== "DEMO") {
      return NextResponse.json(
        { error: "Demo confirmation is only allowed for Demo-mode orders." },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        paymentStatus: "DEMO_CONFIRMED",
        status: "PLACED",
      },
    });

    return NextResponse.json({
      confirmed: true,
      orderId: updated.id,
      paymentStatus: updated.paymentStatus,
    });
  } catch (error: unknown) {
    console.error("Demo confirm error:", error);
    return NextResponse.json(
      { error: "Unable to confirm demo order." },
      { status: 500 }
    );
  }
}
