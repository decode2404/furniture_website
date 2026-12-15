import { SectionContainer } from "@/components/ui/SectionContainer";
import { EditorialHeading } from "@/components/ui/EditorialHeading";
import { Button } from "@/components/ui/Button";

interface FoundationNoticeProps {
  eyebrow: string;
  title: string;
  description: string;
  phaseLabel: string;
  ctaHref?: string;
  ctaLabel?: string;
}

export function FoundationNotice({
  eyebrow,
  title,
  description,
  phaseLabel,
  ctaHref = "/",
  ctaLabel = "Return to Atelier Home",
}: FoundationNoticeProps) {
  return (
    <SectionContainer className="py-24 lg:py-36">
      <div className="max-w-2xl border-l border-charcoal/20 pl-6 sm:pl-10">
        <EditorialHeading eyebrow={eyebrow} title={title} subtitle={description} as="h1" />
        <p className="mt-6 inline-block border border-charcoal/20 bg-beige/40 px-3 py-1.5 text-[11px] font-sans uppercase tracking-[0.16em] text-charcoal">
          {phaseLabel}
        </p>
        <div className="mt-10">
          <Button href={ctaHref} variant="primary">
            {ctaLabel}
          </Button>
        </div>
      </div>
    </SectionContainer>
  );
}
