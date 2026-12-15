"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="min-h-[44px] border border-charcoal/35 px-5 text-xs font-sans uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/40 cursor-pointer"
    >
      Sign Out
    </button>
  );
}
