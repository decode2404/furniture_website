"use client";

import { useState } from "react";
import Link from "next/link";
import { formatInr } from "@/lib/format";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  city: string;
  state: string;
  pincode: string;
  totalInr: number;
  paymentMode: string;
  paymentStatus: string;
  status: string;
  createdAtIso: string;
  itemsSummary: string;
}

export interface AdminProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  priceInr: number;
  inStock: boolean;
  variants: Array<{
    id: string;
    name: string;
    sku: string;
    stockCount: number;
  }>;
}

export interface AdminInquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  projectType: string;
  message: string;
  status: string;
  createdAtIso: string;
}

export interface AdminSubscriberRow {
  id: string;
  email: string;
  createdAtIso: string;
}

interface AdminStudioClientProps {
  initialOrders: AdminOrderRow[];
  initialProducts: AdminProductRow[];
  initialInquiries: AdminInquiryRow[];
  subscribers: AdminSubscriberRow[];
}

type StudioTab = "orders" | "catalog" | "inquiries" | "journal";

const ORDER_STATUSES = [
  "PLACED",
  "CRAFTING",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
] as const;

const INQUIRY_STATUSES = ["NEW", "REVIEWED", "ARCHIVED"] as const;

export function AdminStudioClient({
  initialOrders,
  initialProducts,
  initialInquiries,
  subscribers,
}: AdminStudioClientProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>("orders");
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [products, setProducts] = useState<AdminProductRow[]>(initialProducts);
  const [inquiries, setInquiries] = useState<AdminInquiryRow[]>(initialInquiries);
  const [toast, setToast] = useState<string>("");

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3200);
  }

  async function handleOrderStatusChange(orderId: string, nextStatus: string) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (!res.ok) {
      showToast("Failed to update order status.");
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    showToast(`Order status updated to ${nextStatus}.`);
  }

  async function handleToggleInStock(productId: string, current: boolean) {
    const nextInStock = !current;
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: nextInStock }),
    });

    if (!res.ok) {
      showToast("Failed to update product availability.");
      return;
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, inStock: nextInStock } : p))
    );
    showToast(`Availability updated to ${nextInStock ? "In Stock" : "Paused"}.`);
  }

  async function handleVariantStockChange(
    productId: string,
    variantId: string,
    nextStock: number
  ) {
    const clamped = Math.max(0, nextStock);
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantStock: { variantId, stockCount: clamped },
      }),
    });

    if (!res.ok) {
      showToast("Failed to update variant stock.");
      return;
    }

    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, stockCount: clamped } : v
              ),
            }
          : p
      )
    );
    showToast(`Variant stock updated to ${clamped}.`);
  }

  async function handleInquiryStatusChange(inquiryId: string, nextStatus: string) {
    const res = await fetch(`/api/admin/inquiries/${inquiryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (!res.ok) {
      showToast("Failed to update inquiry status.");
      return;
    }

    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === inquiryId ? { ...inq, status: nextStatus } : inq
      )
    );
    showToast(`Inquiry marked as ${nextStatus}.`);
  }

  const totalRevenueInr = orders.reduce((sum, o) => sum + o.totalInr, 0);
  const openInquiriesCount = inquiries.filter((i) => i.status === "NEW").length;
  const activeProductsCount = products.filter((p) => p.inStock).length;

  return (
    <div>
      {/* KPI Strip */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-charcoal/15 bg-beige/25 p-6">
          <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
            Recorded Orders
          </p>
          <p className="mt-2 font-display text-4xl text-charcoal">{orders.length}</p>
        </div>
        <div className="border border-charcoal/15 bg-beige/25 p-6">
          <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
            Order Volume (Incl. 18% GST)
          </p>
          <p className="mt-2 font-display text-4xl text-charcoal">
            {formatInr(totalRevenueInr)}
          </p>
        </div>
        <div className="border border-charcoal/15 bg-beige/25 p-6">
          <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
            Open Inquiries
          </p>
          <p className="mt-2 font-display text-4xl text-charcoal">
            {openInquiriesCount}
          </p>
        </div>
        <div className="border border-charcoal/15 bg-beige/25 p-6">
          <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
            Active Catalog Pieces
          </p>
          <p className="mt-2 font-display text-4xl text-charcoal">
            {activeProductsCount} / {products.length}
          </p>
        </div>
      </div>

      {/* Status Toast */}
      {toast ? (
        <div
          role="status"
          className="mt-6 border border-olive/40 bg-beige/40 px-4 py-3 text-xs uppercase tracking-[0.14em] text-charcoal"
        >
          {toast}
        </div>
      ) : null}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Admin Studio sections"
        className="mt-10 flex flex-wrap gap-2 border-b border-charcoal/15 pb-4"
      >
        {(
          [
            ["orders", `Orders (${orders.length})`],
            ["catalog", `Catalog & Stock (${products.length})`],
            ["inquiries", `Inquiries (${inquiries.length})`],
            ["journal", `Journal (${subscribers.length})`],
          ] as const
        ).map(([key, label]) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(key)}
              className={`min-h-[44px] border px-5 text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                active
                  ? "border-charcoal bg-charcoal text-ivory"
                  : "border-charcoal/20 bg-transparent text-charcoal hover:border-charcoal"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Orders Panel */}
      {activeTab === "orders" ? (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-charcoal/70">No orders recorded yet.</p>
          ) : (
            orders.map((order) => (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-6 border border-charcoal/15 bg-ivory p-6 lg:flex-row lg:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-display text-2xl text-charcoal hover:text-walnut underline underline-offset-4"
                    >
                      {order.orderNumber}
                    </Link>
                    <span className="border border-charcoal/20 bg-beige/40 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-charcoal">
                      {order.paymentMode} · {order.paymentStatus}
                    </span>
                  </div>
                  <p className="text-sm text-charcoal/80">
                    {order.customerName} ({order.customerEmail}) · {order.city},{" "}
                    {order.state} {order.pincode}
                  </p>
                  <p className="text-xs text-charcoal/65">{order.itemsSummary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="text-left lg:text-right">
                    <p className="text-base font-medium text-charcoal">
                      {formatInr(order.totalInr)}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-olive">
                      Incl. 18% GST
                    </p>
                  </div>

                  <div>
                    <label htmlFor={`order-status-${order.id}`} className="sr-only">
                      Order status for {order.orderNumber}
                    </label>
                    <select
                      id={`order-status-${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        handleOrderStatusChange(order.id, e.target.value)
                      }
                      className="h-11 border border-charcoal/30 bg-ivory px-3 text-xs uppercase tracking-[0.12em] text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      ) : null}

      {/* Catalog Panel */}
      {activeTab === "catalog" ? (
        <div className="mt-8 space-y-6">
          {products.map((product) => (
            <article
              key={product.id}
              className="border border-charcoal/15 bg-ivory p-6"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-olive">
                    {product.category}
                  </p>
                  <Link
                    href={`/products/${product.slug}`}
                    className="mt-1 block font-display text-2xl text-charcoal hover:text-walnut"
                  >
                    {product.name}
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-sm font-medium text-charcoal">
                    {formatInr(product.priceInr)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleInStock(product.id, product.inStock)}
                    className={`min-h-[40px] border px-4 text-xs uppercase tracking-[0.14em] cursor-pointer ${
                      product.inStock
                        ? "border-olive bg-olive text-ivory"
                        : "border-charcoal/30 bg-beige/40 text-charcoal"
                    }`}
                  >
                    {product.inStock ? "In Stock" : "Paused"}
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {product.variants.map((variant) => (
                  <div
                    key={variant.id}
                    className="flex items-center justify-between border border-charcoal/12 bg-beige/20 px-4 py-3"
                  >
                    <div>
                      <p className="text-xs font-medium text-charcoal">
                        {variant.name}
                      </p>
                      <p className="text-[11px] text-charcoal/65">{variant.sku}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleVariantStockChange(
                            product.id,
                            variant.id,
                            variant.stockCount - 1
                          )
                        }
                        aria-label={`Decrease stock for ${variant.sku}`}
                        className="flex h-9 w-9 items-center justify-center border border-charcoal/25 bg-ivory text-xs hover:bg-beige/40 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-xs font-medium">
                        {variant.stockCount}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleVariantStockChange(
                            product.id,
                            variant.id,
                            variant.stockCount + 1
                          )
                        }
                        aria-label={`Increase stock for ${variant.sku}`}
                        className="flex h-9 w-9 items-center justify-center border border-charcoal/25 bg-ivory text-xs hover:bg-beige/40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {/* Inquiries Panel */}
      {activeTab === "inquiries" ? (
        <div className="mt-8 space-y-4">
          {inquiries.length === 0 ? (
            <p className="text-sm text-charcoal/70">No consultation inquiries yet.</p>
          ) : (
            inquiries.map((inq) => (
              <article
                key={inq.id}
                className="flex flex-col justify-between gap-6 border border-charcoal/15 bg-ivory p-6 lg:flex-row lg:items-start"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-2xl text-charcoal">{inq.name}</h3>
                    <span className="border border-charcoal/20 bg-beige/40 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-olive">
                      {inq.projectType}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal/70">
                    {inq.email}
                    {inq.phone ? ` · ${inq.phone}` : ""} ·{" "}
                    {new Date(inq.createdAtIso).toLocaleDateString("en-IN")}
                  </p>
                  <p className="text-sm leading-relaxed text-charcoal/85">
                    {inq.message}
                  </p>
                </div>

                <div>
                  <label htmlFor={`inq-status-${inq.id}`} className="sr-only">
                    Inquiry status for {inq.name}
                  </label>
                  <select
                    id={`inq-status-${inq.id}`}
                    value={inq.status}
                    onChange={(e) =>
                      handleInquiryStatusChange(inq.id, e.target.value)
                    }
                    className="h-11 border border-charcoal/30 bg-ivory px-3 text-xs uppercase tracking-[0.12em] text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
                  >
                    {INQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))
          )}
        </div>
      ) : null}

      {/* Journal Subscribers Panel */}
      {activeTab === "journal" ? (
        <div className="mt-8 border border-charcoal/15 bg-ivory p-6">
          {subscribers.length === 0 ? (
            <p className="text-sm text-charcoal/70">No journal subscribers yet.</p>
          ) : (
            <ul className="divide-y divide-charcoal/10">
              {subscribers.map((sub) => (
                <li
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
                >
                  <span className="text-charcoal">{sub.email}</span>
                  <span className="text-xs text-charcoal/60">
                    {new Date(sub.createdAtIso).toLocaleDateString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
