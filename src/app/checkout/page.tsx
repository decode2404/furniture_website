"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { useAtelierStore } from "@/store/useAtelierStore";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { INDIAN_STATES } from "@/lib/checkout-schema";
import { extractIncludedGst, formatInr } from "@/lib/format";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpayResponse) => void;
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

type CreateOrderResponse =
  | {
      mode: "RAZORPAY_TEST";
      orderId: string;
      orderNumber: string;
      razorpayOrderId: string;
      amountPaise: number;
      keyId: string;
    }
  | {
      mode: "DEMO";
      orderId: string;
      orderNumber: string;
      totalInr: number;
    };

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const mounted = useIsHydrated();

  const bag = useAtelierStore((s) => s.bag);
  const clearBag = useAtelierStore((s) => s.clearBag);

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const customerName = nameInput ?? session?.user?.name ?? "";
  const customerEmail = emailInput ?? session?.user?.email ?? "";
  const [customerPhone, setCustomerPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState<string>("Karnataka");
  const [pincode, setPincode] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingDemoOrder, setPendingDemoOrder] = useState<{
    orderId: string;
    orderNumber: string;
    totalInr: number;
  } | null>(null);

  if (!mounted) {
    return (
      <SectionContainer className="py-24">
        <p className="font-display text-2xl text-charcoal/70">Preparing checkout...</p>
      </SectionContainer>
    );
  }

  const subtotalInr = bag.reduce(
    (sum, item) => sum + item.unitPriceInr * item.quantity,
    0
  );
  const gstSplit = extractIncludedGst(subtotalInr, 18);

  async function handleSubmitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          addressLine1,
          addressLine2,
          city,
          state: stateName,
          pincode,
          items: bag.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json()) as CreateOrderResponse & {
        error?: string;
      };

      if (!response.ok) {
        setSubmitting(false);
        setError(payload.error ?? "Please verify your shipping details.");
        return;
      }

      if (payload.mode === "DEMO") {
        setSubmitting(false);
        setPendingDemoOrder({
          orderId: payload.orderId,
          orderNumber: payload.orderNumber,
          totalInr: payload.totalInr,
        });
        return;
      }

      // Razorpay TEST MODE flow
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setSubmitting(false);
        setError(
          "Unable to load Razorpay Checkout script. Check network access or use Demo mode."
        );
        return;
      }

      const rzp = new window.Razorpay({
        key: payload.keyId,
        amount: payload.amountPaise,
        currency: "INR",
        name: "VEDA ATELIER (Test Mode)",
        description: `Order ${payload.orderNumber} — Inclusive of 18% GST`,
        order_id: payload.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#1F1E1C" },
        handler: async (rzpRes) => {
          const verifyRes = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: payload.orderId,
              ...rzpRes,
            }),
          });
          if (!verifyRes.ok) {
            setSubmitting(false);
            setError("Razorpay test payment signature verification failed.");
            return;
          }
          clearBag();
          router.push(`/orders/${payload.orderId}`);
        },
      });

      setSubmitting(false);
      rzp.open();
    } catch {
      setSubmitting(false);
      setError("Network error while creating checkout order.");
    }
  }

  async function handleConfirmDemoOrder() {
    if (!pendingDemoOrder) return;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/checkout/demo-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: pendingDemoOrder.orderId }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setSubmitting(false);
        setError(data.error ?? "Unable to confirm Demo order.");
        return;
      }

      const confirmedOrderId = pendingDemoOrder.orderId;
      clearBag();
      router.push(`/orders/${confirmedOrderId}`);
    } catch {
      setSubmitting(false);
      setError("Network error confirming Demo order.");
    }
  }

  if (bag.length === 0 && !pendingDemoOrder) {
    return (
      <SectionContainer className="py-24">
        <EditorialHeading
          eyebrow="Checkout"
          title="Your bag is empty."
          subtitle="Select a piece from our architectural catalog before proceeding to checkout."
          as="h1"
        />
        <div className="mt-8">
          <Button href="/collections" variant="primary" size="lg">
            Explore Collection
          </Button>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer className="py-16 lg:py-24">
      <div className="border-b border-charcoal/12 pb-10">
        <EditorialHeading
          eyebrow="Residential Checkout · India"
          title="Delivery & Payment"
          subtitle="Razorpay TEST MODE is supported when test keys are configured; otherwise orders enter an explicit Demo simulation (no live payment)."
          as="h1"
        />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {pendingDemoOrder ? (
            <div className="border border-walnut/40 bg-beige/35 p-6 sm:p-10">
              <div className="inline-flex items-center gap-2 border border-charcoal/25 bg-ivory px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-walnut">
                <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Demo Payment Simulation · No Live Charge</span>
              </div>
              <h2 className="mt-5 font-display text-3xl text-charcoal">
                Confirm Demo Order {pendingDemoOrder.orderNumber}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                <code>RAZORPAY_KEY_ID</code> (<code>rzp_test_...</code>) is not configured
                in <code>.env</code>. Rather than faking a payment success, VEDA ATELIER
                records this explicitly as a <strong>Demo Order</strong> with total{" "}
                <strong>{formatInr(pendingDemoOrder.totalInr)}</strong> (Inclusive of 18% GST).
              </p>

              {error ? (
                <p role="alert" className="mt-4 text-xs text-walnut">
                  {error}
                </p>
              ) : null}

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmDemoOrder}
                  className="min-h-[48px] bg-charcoal px-8 text-xs font-sans font-medium uppercase tracking-[0.18em] text-ivory hover:bg-walnut disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? "Recording Demo Order..."
                    : "Confirm Demo Order (No Charge)"}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDemoOrder(null)}
                  className="min-h-[48px] border border-charcoal/30 px-6 text-xs uppercase tracking-[0.16em] text-charcoal hover:border-charcoal cursor-pointer"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              <h2 className="font-display text-3xl text-charcoal">
                Shipping Address (India)
              </h2>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="chk-name"
                    className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                  >
                    Full Name *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="chk-email"
                    className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                  >
                    Email Address *
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="aarav@residence.in"
                    className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="chk-phone"
                    className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                  >
                    Indian Mobile Number *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98450 12345"
                    className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="chk-pincode"
                    className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                  >
                    6-Digit PIN Code *
                  </label>
                  <input
                    id="chk-pincode"
                    type="text"
                    required
                    maxLength={6}
                    pattern="[1-9][0-9]{5}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560038"
                    className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="chk-addr1"
                  className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                >
                  Residence / Street Address *
                </label>
                <input
                  id="chk-addr1"
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="42, 12th Main Road, HAL 2nd Stage"
                  className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-addr2"
                  className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                >
                  Apartment / Landmark (Optional)
                </label>
                <input
                  id="chk-addr2"
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Indiranagar"
                  className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="chk-city"
                    className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                  >
                    City *
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="chk-state"
                    className="block text-[11px] uppercase tracking-[0.16em] text-olive"
                  >
                    State / Union Territory *
                  </label>
                  <select
                    id="chk-state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-2 h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error ? (
                <p
                  role="alert"
                  className="border border-walnut bg-beige/40 px-4 py-3 text-xs text-walnut"
                >
                  {error}
                </p>
              ) : null}

              <div className="border-t border-charcoal/12 pt-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[48px] w-full bg-charcoal text-xs font-sans font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-walnut disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Creating Order..." : "Continue to Payment (Test / Demo)"}
                </button>
                <p className="mt-3 flex items-center gap-2 text-xs text-charcoal/70">
                  <ShieldCheck className="h-4 w-4 text-olive" strokeWidth={1.5} />
                  <span>
                    Supports Razorpay TEST MODE (<code>rzp_test_*</code>) or explicit Demo
                    confirmation. No live charges.
                  </span>
                </p>
              </div>
            </form>
          )}
        </div>

        {/* Summary Column */}
        <aside className="lg:col-span-5">
          <div className="border border-charcoal/15 bg-beige/25 p-6 sm:p-8">
            <div className="flex items-baseline justify-between border-b border-charcoal/12 pb-4">
              <h2 className="font-display text-2xl text-charcoal">Order Summary</h2>
              <Link
                href="/cart"
                className="text-xs uppercase tracking-[0.14em] text-charcoal/75 underline underline-offset-4"
              >
                Edit Bag
              </Link>
            </div>

            <ul className="divide-y divide-charcoal/10 py-2">
              {bag.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-start justify-between gap-4 py-4 text-sm"
                >
                  <div>
                    <p className="font-display text-lg text-charcoal">{item.name}</p>
                    <p className="text-xs text-charcoal/70">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium text-charcoal">
                    {formatInr(item.unitPriceInr * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-charcoal/12 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal/75">Taxable Base</dt>
                <dd>{formatInr(gstSplit.baseAmountInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/75">Included GST (18%)</dt>
                <dd>{formatInr(gstSplit.gstAmountInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/75">White-Glove Delivery</dt>
                <dd className="text-olive">Complimentary</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-charcoal/15 pt-5">
              <span className="text-xs uppercase tracking-[0.16em] text-charcoal">
                Total (INR)
              </span>
              <span className="text-2xl font-medium text-charcoal">
                {formatInr(subtotalInr)}
              </span>
            </div>
            <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-olive">
              Inclusive of 18% GST
            </p>
          </div>
        </aside>
      </div>
    </SectionContainer>
  );
}
