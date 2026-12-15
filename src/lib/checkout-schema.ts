import { z } from "zod";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required.").max(120),
  customerEmail: z.string().trim().email("Valid email address is required."),
  customerPhone: z
    .string()
    .trim()
    .transform((val) => val.replace(/[\s-]/g, ""))
    .refine(
      (val) => /^(?:\+91|91|0)?[6-9][0-9]{9}$/.test(val),
      "Enter a valid 10-digit Indian mobile number (e.g. +91 98450 12345)."
    ),
  addressLine1: z.string().trim().min(5, "Street address is required.").max(200),
  addressLine2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code."),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().nullable(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Your bag must contain at least one piece."),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
