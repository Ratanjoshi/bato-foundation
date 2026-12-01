import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  action?: ReactNode;
  spaced?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  action,
  spaced = true,
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  const centered = align === "center";

  return (
    <div
      className={cn(
        spaced && "mb-12 sm:mb-14 lg:mb-16",
        !centered &&
          Boolean(action) &&
          "sm:flex sm:items-end sm:justify-between sm:gap-8",
        className,
      )}
    >
      <Reveal className={cn("max-w-2xl", centered && "mx-auto text-center")}>
        <span
          className={cn(
            "inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em]",
            dark ? "text-accent" : "text-accent-dark",
          )}
        >
          <span className="h-0.5 w-8 rounded-full bg-accent" />
          {eyebrow}
        </span>

        <h2
          className={cn(
            "mt-4 font-display text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.6rem]",
            dark ? "text-white" : "text-primary",
          )}
        >
          {title}
        </h2>

        {description && (
          <p
            className={cn(
              "mt-4 text-base leading-7 sm:leading-8",
              dark ? "text-white/70" : "text-primary/65",
            )}
          >
            {description}
          </p>
        )}
      </Reveal>

      {!centered && action && (
        <Reveal className="mt-6 shrink-0 sm:mt-0">{action}</Reveal>
      )}
    </div>
  );
}
