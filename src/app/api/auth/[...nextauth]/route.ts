import NextAuth from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { authOptions } from "@/lib/auth";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";

interface RouteContext {
  params: Promise<{ nextauth: string[] }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  return NextAuth(req, context, authOptions) as Promise<Response>;
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { nextauth } = await context.params;
  if (nextauth.includes("callback") && nextauth.includes("credentials")) {
    const ip = getClientIpFromHeaders(req.headers);
    const rate = checkRateLimit(`auth-post:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many authentication requests. Please try again shortly." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }
  }

  return NextAuth(req, context, authOptions) as Promise<Response>;
}
