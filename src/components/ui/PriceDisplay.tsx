import { formatInr } from "@/lib/format";

interface PriceDisplayProps {
  amountInr: number;
  className?: string;
  showGstNote?: boolean;
  size?: "sm" | "md" | "lg";
}

export function PriceDisplay({
  amountInr,
  className = "",
  showGstNote = true,
  size = "md",
}: PriceDisplayProps) {
  const sizeClass =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "sm"
      ? "text-base"
      : "text-lg sm:text-xl";

  return (
    <div className={`flex flex-col gap-0.5 ${className}`.trim()}>
      <span className={`font-sans font-normal tracking-tight text-charcoal ${sizeClass}`}>
        {formatInr(amountInr)}
      </span>
      {showGstNote ? (
        <span className="text-[11px] uppercase tracking-[0.12em] text-olive">
          Inclusive of 18% GST
        </span>
      ) : null}
    </div>
  );
}
