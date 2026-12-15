"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setSubmitting(false);
        setError(data.error ?? "Unable to create account.");
        return;
      }

      const signInResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/account",
      });

      if (signInResult?.error) {
        router.push("/login");
        return;
      }

      router.push("/account");
      router.refresh();
    } catch {
      setSubmitting(false);
      setError("Network error while creating account.");
    }
  }

  return (
    <SectionContainer className="py-16 lg:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <EditorialHeading
            eyebrow="Private Client Registry"
            title="Create your Atelier account."
            subtitle="Save residential furniture pieces, manage delivery addresses across India, and follow custom timber fabrication."
            as="h1"
          />
        </div>

        <div className="lg:col-span-6 lg:col-start-7 border border-charcoal/15 bg-beige/20 p-6 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-[11px] uppercase tracking-[0.16em] text-olive"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vikramaditya Nair"
                className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-[11px] uppercase tracking-[0.16em] text-olive"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vikram@residence.in"
                className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-[11px] uppercase tracking-[0.16em] text-olive"
              >
                Password (Minimum 8 Characters)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a secure password"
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
              {submitting ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 border-t border-charcoal/12 pt-6 text-sm text-charcoal/75">
            Already registered?{" "}
            <Link
              href="/login"
              className="text-charcoal underline underline-offset-4 hover:text-walnut"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </SectionContainer>
  );
}
