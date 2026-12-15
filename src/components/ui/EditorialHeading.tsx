interface EditorialHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  as?: "h1" | "h2" | "h3";
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function EditorialHeading({
  eyebrow,
  title,
  subtitle,
  as: HeadingTag = "h2",
  align = "left",
  tone = "dark",
  className = "",
}: EditorialHeadingProps) {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";
  const textColor = tone === "light" ? "text-ivory" : "text-charcoal";
  const subColor = tone === "light" ? "text-beige" : "text-charcoal/75";
  const eyebrowColor = tone === "light" ? "text-brass" : "text-olive";

  const sizeClass =
    HeadingTag === "h1"
      ? "text-4xl sm:text-6xl lg:text-[4.5rem] leading-[1.04]"
      : HeadingTag === "h2"
      ? "text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.08]"
      : "text-2xl sm:text-3xl leading-[1.14]";

  return (
    <div className={`max-w-3xl ${alignClass} ${className}`.trim()}>
      {eyebrow ? (
        <p className={`mb-4 text-[11px] font-sans uppercase tracking-[0.22em] ${eyebrowColor}`}>
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag className={`font-display font-normal tracking-[-0.02em] ${sizeClass} ${textColor}`}>
        {title}
      </HeadingTag>
      {subtitle ? (
        <p className={`mt-4 max-w-xl text-sm sm:text-base leading-relaxed font-sans ${subColor} ${align === "center" ? "mx-auto" : ""}`}>
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
