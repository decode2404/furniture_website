import type { ReactNode } from "react";

interface SectionContainerProps {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
  id?: string;
}

export function SectionContainer({
  children,
  className = "",
  as: Component = "section",
  id,
}: SectionContainerProps) {
  return (
    <Component
      id={id}
      className={`mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16 ${className}`.trim()}
    >
      {children}
    </Component>
  );
}
