"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { SectionContainer } from "@/components/ui/SectionContainer";

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Unable to subscribe right now.");
        return;
      }

      setStatus("success");
      setFeedback(data.message ?? "Thank you for joining our architectural journal.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Connection error. Please try again.");
    }
  }

  return (
    <footer className="bg-charcoal text-ivory border-t border-beige/15">
      <SectionContainer as="div" className="py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand Statement */}
          <div className="lg:col-span-5">
            <p className="font-display text-3xl tracking-[0.14em] uppercase text-ivory">
              VEDA ATELIER
            </p>
            <p className="mt-4 max-w-sm font-display text-xl italic text-beige">
              Spaces That Speak. Furniture That Feels.
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-beige/85">
              Architectural solid-wood and stone furniture crafted in small batches across India.
              All displayed prices in INR (₹) are inclusive of 18% GST.
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-brass">
                Objects
              </h2>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-beige">
                <li>
                  <Link href="/collections" className="hover:text-ivory transition-colors">
                    All Collections
                  </Link>
                </li>
                <li>
                  <Link href="/collections?category=Seating" className="hover:text-ivory transition-colors">
                    Seating
                  </Link>
                </li>
                <li>
                  <Link href="/collections?category=Tables" className="hover:text-ivory transition-colors">
                    Tables
                  </Link>
                </li>
                <li>
                  <Link href="/collections?category=Bedroom" className="hover:text-ivory transition-colors">
                    Bedroom
                  </Link>
                </li>
                <li>
                  <Link href="/collections?category=Lighting" className="hover:text-ivory transition-colors">
                    Lighting
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-brass">
                Atelier
              </h2>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-beige">
                <li>
                  <Link href="/about" className="hover:text-ivory transition-colors">
                    Philosophy
                  </Link>
                </li>
                <li>
                  <Link href="/craftsmanship" className="hover:text-ivory transition-colors">
                    Craftsmanship
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-ivory transition-colors">
                    Private Consultation
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-ivory transition-colors">
                    Client Account
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-brass">
                Studios (Demo)
              </h2>
              <div className="mt-4 flex flex-col gap-3 text-sm text-beige/90">
                <div>
                  <p className="text-ivory">Bengaluru Atelier</p>
                  <p className="text-xs text-beige/75">Indiranagar 100ft Rd</p>
                </div>
                <div>
                  <p className="text-ivory">Mumbai Salon</p>
                  <p className="text-xs text-beige/75">Kala Ghoda Precinct</p>
                </div>
              </div>
            </div>
          </div>

          {/* Newsletter Form */}
          <div className="lg:col-span-3">
            <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-brass">
              The Journal
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-beige/85">
              Seasonal material notes, studio openings, and numbered architectural editions.
            </p>
            <form onSubmit={handleSubscribe} className="mt-6 flex flex-col gap-3">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for VEDA ATELIER journal
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="min-h-[44px] w-full border border-beige/30 bg-transparent px-4 text-sm text-ivory placeholder:text-beige/55 focus:border-brass focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "submitting"}
                className="min-h-[44px] w-full border border-ivory bg-ivory px-6 text-xs font-sans font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-beige disabled:opacity-60 cursor-pointer"
              >
                {status === "submitting" ? "Joining..." : "Subscribe"}
              </button>
              {feedback ? (
                <p
                  role="status"
                  className={`text-xs ${
                    status === "error" ? "text-brass" : "text-beige"
                  }`}
                >
                  {feedback}
                </p>
              ) : null}
            </form>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-beige/15 pt-8 text-xs text-beige/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 VEDA ATELIER. Crafted in India. Demo Storefront.</p>
          <p>All pricing in INR (₹) · Inclusive of 18% GST</p>
        </div>
      </SectionContainer>
    </footer>
  );
}
