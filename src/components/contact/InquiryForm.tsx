"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";

const PROJECT_TYPES = [
  "Private Residence",
  "Architectural / Interior Trade",
  "Material Swatch Request",
  "Salon Appointment",
] as const;

export function InquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] =
    useState<(typeof PROJECT_TYPES)[number]>("Private Residence");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone.trim() || undefined,
          projectType,
          message,
        }),
      });

      const data = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Please check your inquiry fields.");
        return;
      }

      setStatus("success");
      setFeedback(
        data.message ?? "Thank you. Your inquiry has been received by VEDA ATELIER."
      );
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error while sending inquiry.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="inquiry-name"
            className="block text-[11px] uppercase tracking-[0.16em] text-olive"
          >
            Full Name *
          </label>
          <input
            id="inquiry-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ananya Sharma"
            className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-transparent px-4 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-charcoal focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="inquiry-email"
            className="block text-[11px] uppercase tracking-[0.16em] text-olive"
          >
            Email Address *
          </label>
          <input
            id="inquiry-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ananya@studio.in"
            className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-transparent px-4 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-charcoal focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="inquiry-phone"
            className="block text-[11px] uppercase tracking-[0.16em] text-olive"
          >
            Phone (Optional)
          </label>
          <input
            id="inquiry-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98200 00000"
            className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-transparent px-4 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-charcoal focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="inquiry-type"
            className="block text-[11px] uppercase tracking-[0.16em] text-olive"
          >
            Inquiry Type
          </label>
          <select
            id="inquiry-type"
            value={projectType}
            onChange={(e) =>
              setProjectType(e.target.value as (typeof PROJECT_TYPES)[number])
            }
            className="mt-2 min-h-[46px] w-full border border-charcoal/25 bg-ivory px-4 text-sm text-charcoal focus:border-charcoal focus:outline-none cursor-pointer"
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiry-message"
          className="block text-[11px] uppercase tracking-[0.16em] text-olive"
        >
          Project Notes *
        </label>
        <textarea
          id="inquiry-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your room dimensions, preferred timber or stone finishes, and delivery city..."
          className="mt-2 w-full border border-charcoal/25 bg-transparent p-4 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-charcoal focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="min-h-[48px] w-full sm:w-auto border border-charcoal bg-charcoal px-8 text-xs font-sans font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-walnut disabled:opacity-60 cursor-pointer"
      >
        {status === "submitting" ? "Submitting..." : "Send Inquiry"}
      </button>

      {feedback ? (
        <div
          role="status"
          className={`flex items-center gap-2 border px-4 py-3 text-sm ${
            status === "error"
              ? "border-walnut bg-beige/40 text-walnut"
              : "border-olive/40 bg-beige/30 text-charcoal"
          }`}
        >
          {status === "success" ? <Check className="h-4 w-4 text-olive" strokeWidth={1.5} /> : null}
          <span>{feedback}</span>
        </div>
      ) : null}
    </form>
  );
}
