"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });

    if (!result || result.error) {
      setSubmitting(false);
      setError(
        result?.error && result.error !== "CredentialsSignin"
          ? result.error
          : "Invalid email or password."
      );
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  function fillDemoCredentials(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <EditorialHeading
          eyebrow="Client Access"
          title="Sign in to VEDA ATELIER."
          subtitle="Review residential orders, track lead times, and synchronize your saved architectural selections."
          as="h1"
        />

        {/* Transparent Demo Credentials Note */}
        <div className="mt-10 border border-charcoal/15 bg-beige/30 p-6">
          <p className="text-[11px] uppercase tracking-[0.18em] text-olive">
            Demo Accounts (Seeded Local SQLite)
          </p>
          <div className="mt-4 space-y-4 text-xs text-charcoal/80">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 pb-3">
              <div>
                <p className="font-medium text-charcoal">Client Demo</p>
                <p>aarav.mehta@example.in</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  fillDemoCredentials("aarav.mehta@example.in", "VedaGuest!2026")
                }
                className="min-h-[36px] border border-charcoal/30 px-3 text-[11px] uppercase tracking-[0.14em] text-charcoal hover:bg-charcoal hover:text-ivory cursor-pointer"
              >
                Use Demo Client
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-charcoal">Curator Admin Demo</p>
                <p>curator@vedaatelier.in</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  fillDemoCredentials("curator@vedaatelier.in", "VedaAtelierAdmin!2026")
                }
                className="min-h-[36px] border border-charcoal/30 px-3 text-[11px] uppercase tracking-[0.14em] text-charcoal hover:bg-charcoal hover:text-ivory cursor-pointer"
              >
                Use Demo Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 lg:col-start-7 border border-charcoal/15 bg-beige/20 p-6 sm:p-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="login-email"
              className="block text-[11px] uppercase tracking-[0.16em] text-olive"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.in"
              className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-[11px] uppercase tracking-[0.16em] text-olive"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="border border-walnut bg-beige/40 px-4 py-3 text-xs text-walnut"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full bg-charcoal text-xs font-sans font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-walnut disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 border-t border-charcoal/12 pt-6 text-sm text-charcoal/75">
          New to VEDA ATELIER?{" "}
          <Link
            href="/register"
            className="text-charcoal underline underline-offset-4 hover:text-walnut"
          >
            Create a client account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <SectionContainer className="py-16 lg:py-24">
      <Suspense fallback={<p className="font-display text-2xl">Loading sign-in...</p>}>
        <LoginForm />
      </Suspense>
    </SectionContainer>
  );
}
