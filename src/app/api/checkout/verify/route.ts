import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
    if (!secret) {
      return NextResponse.json(
        { error: "Razorpay secret is not configured." },
        { status: 503 }
      );
    }

    const expectedHex = crypto
      .createHmac("sha256", secret)
      .update(`${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedHex, "utf8");
    const receivedBuf = Buffer.from(parsed.data.razorpay_signature, "utf8");

    const signatureValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!signatureValid) {
      await prisma.order.update({
        where: { id: parsed.data.orderId },
        data: { paymentStatus: "FAILED" },
      });
      return NextResponse.json(
        { error: "Razorpay payment signature verification failed." },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: parsed.data.orderId },
      data: {
        paymentStatus: "PAID_TEST",
        razorpayPaymentId: parsed.data.razorpay_payment_id,
      },
    });

    return NextResponse.json({
      verified: true,
      orderId: updated.id,
      paymentStatus: updated.paymentStatus,
    });
  } catch (error: unknown) {
    console.error("Verify payment error:", error);
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
