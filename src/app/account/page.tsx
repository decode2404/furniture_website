import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/format";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";
import { SignOutButton } from "@/components/auth/SignOutButton";

async function AccountContent() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <SectionContainer className="py-16 lg:py-24">
      <div className="flex flex-col justify-between gap-6 border-b border-charcoal/12 pb-10 sm:flex-row sm:items-end">
        <EditorialHeading
          eyebrow="Client Account"
          title={session.user.name ?? "VEDA ATELIER Client"}
          subtitle={`${session.user.email ?? ""} · Role: ${session.user.role}`}
          as="h1"
        />

        <div className="flex flex-wrap items-center gap-3">
          {session.user.role === "ADMIN" ? (
            <Button href="/admin" variant="primary">
              Open Admin Studio
            </Button>
          ) : null}
          <SignOutButton />
        </div>
      </div>

      {/* Order History */}
      <div className="mt-12">
        <h2 className="font-display text-3xl text-charcoal">Order History</h2>

        {orders.length === 0 ? (
          <div className="mt-6 border border-charcoal/15 bg-beige/20 p-8">
            <p className="text-sm text-charcoal/75">
              You have not placed any residential orders yet.
            </p>
            <div className="mt-6">
              <Button href="/collections" variant="secondary">
                Explore Collection
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="border border-charcoal/15 bg-beige/20 p-6 sm:p-8"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
                      Order {order.orderNumber}
                    </p>
                    <p className="mt-1 text-xs text-charcoal/70">
                      Placed {new Date(order.createdAt).toLocaleDateString("en-IN")} ·{" "}
                      {order.city}, {order.state} {order.pincode}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="border border-charcoal/25 bg-ivory px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-charcoal">
                      {order.paymentMode === "DEMO"
                        ? "Demo Order"
                        : "Razorpay Test"}
                      {" · "}
                      {order.paymentStatus}
                    </span>
                    <span className="font-sans text-base font-medium text-charcoal">
                      {formatInr(order.totalInr)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <ul className="space-y-1 text-sm text-charcoal/80">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.quantity} × {item.productName} ({item.variantName})
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-xs uppercase tracking-[0.16em] text-charcoal underline underline-offset-4 hover:text-walnut"
                  >
                    View GST Receipt
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </SectionContainer>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <SectionContainer className="py-24">
          <p className="font-display text-2xl text-charcoal/70">Loading client portal...</p>
        </SectionContainer>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
