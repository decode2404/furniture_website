import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please provide your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .refine(
      (val) => !val || /^[+\d\s-]{8,18}$/.test(val),
      "Please enter a valid phone number."
    ),
  projectType: z.enum([
    "Private Residence",
    "Architectural / Interior Trade",
    "Material Swatch Request",
    "Salon Appointment",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details about your space or inquiry.")
    .max(2000),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = inquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid inquiry details." },
        { status: 400 }
      );
    }

    const created = await prisma.inquiry.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        projectType: parsed.data.projectType,
        message: parsed.data.message,
      },
    });

    return NextResponse.json(
      {
        id: created.id,
        message:
          "Thank you. Your inquiry has been recorded by our Atelier desk (Demo).",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Inquiry submission error:", error);
    return NextResponse.json(
      { error: "Unable to submit inquiry right now." },
      { status: 500 }
    );
  }
}
