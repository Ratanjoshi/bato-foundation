"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/ui/Stagger";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

/* --------------------------------------------------------------- */
/* Backend configuration                                            */
/* --------------------------------------------------------------- */

const API_ROOT =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

const IMAGE_BASE =
  process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "http://localhost:8080";

/* --------------------------------------------------------------- */
/* Resolve backend image URL                                        */
/* --------------------------------------------------------------- */

function resolveImage(image: string | null | undefined): string {
  if (!image) return "";

  if (image.startsWith("http")) return image;

  const base = IMAGE_BASE.replace(/\/+$/, "");
  const path = image.replace(/^\/+/, "");

  return `${base}/${path}`;
}

/* --------------------------------------------------------------- */
/* Types                                                            */
/* --------------------------------------------------------------- */

interface Partner {
  id: number | string;
  name: string;
  logo: string;
  website?: string;
  isActive?: boolean;
}

/* --------------------------------------------------------------- */
/* Settings                                                         */
/* --------------------------------------------------------------- */

// Scrolling strip is used from this many partners. Fewer = static cards.
const MARQUEE_MIN = 5;
// From this many partners, the strip splits into two opposite rows.
const TWO_ROWS_MIN = 8;
// Seconds each card takes to pass by. Bigger number = slower strip.
const SECONDS_PER_CARD = 6;

// Static layout: 1 per row on mobile, 2 on tablet, 3 on desktop.
const STATIC_WIDTH =
  "w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]";

/* --------------------------------------------------------------- */
/* Partner card: logo tile + name                                   */
/* --------------------------------------------------------------- */

interface PartnerCardProps {
  partner: Partner;
  failed: boolean;
  onImageError: (key: string) => void;
  /** Repeated copy used to make the strip loop: hidden from screen readers
      and keyboard. */
  decorative?: boolean;
  className?: string;
}

function PartnerCard({
  partner,
  failed,
  onImageError,
  decorative = false,
  className,
}: PartnerCardProps) {
  const key = String(partner.id);
  const imageUrl = resolveImage(partner.logo);
  const showImage = Boolean(imageUrl) && !failed;

  const rootClass = cn(
    "group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:p-5",
    className,
  );

  const body = (
    <>
      {/* Yellow bar that grows in on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-accent transition-transform duration-300 group-hover:scale-y-100"
      />

      {/* Logo tile */}
      <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-2 transition-colors duration-300 group-hover:border-accent sm:h-[4.5rem] sm:w-[4.5rem]">
        {showImage ? (
          <img
            src={imageUrl}
            alt={decorative ? "" : `${partner.name} logo`}
            decoding="async"
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
            onError={() => {
              console.error(
                `[Partners] Image failed for ${partner.name}:`,
                imageUrl,
              );
              onImageError(key);
            }}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-lg bg-accent/30 font-display text-2xl font-bold text-primary transition-colors duration-300 group-hover:bg-accent">
            {partner.name.charAt(0).toUpperCase()}
          </span>
        )}
      </span>

      {/* Name + link hint */}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block font-display text-base font-semibold leading-snug text-primary">
          {partner.name}
        </span>

        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary/45 transition-colors duration-300 group-hover:text-accent-dark">
          {partner.website ? (
            <>
              Visit website
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </>
          ) : (
            "Our partner"
          )}
        </span>
      </span>
    </>
  );

  if (partner.website) {
    return (
      <a
        href={partner.website}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${partner.name} website`}
        tabIndex={decorative ? -1 : undefined}
        className={rootClass}
      >
        {body}
      </a>
    );
  }

  return <div className={rootClass}>{body}</div>;
}

/* --------------------------------------------------------------- */
/* One row of the scrolling strip                                   */
/* --------------------------------------------------------------- */

interface MarqueeRowProps {
  items: Partner[];
  reverse?: boolean;
  paused: boolean;
  failedImages: string[];
  onImageError: (key: string) => void;
}

function MarqueeRow({
  items,
  reverse = false,
  paused,
  failedImages,
  onImageError,
}: MarqueeRowProps) {
  // Repeat the list until one set is wider than a big screen,
  // then use two identical sets so the loop has no jump.
  const reps = Math.max(1, Math.ceil(8 / items.length));
  const base = Array.from({ length: reps }, () => items).flat();
  const track = [...base, ...base];

  return (
    // py-4 / -my-4: room for the hover lift and shadow without changing the layout
    <div className="bato-marquee bato-marquee-mask -my-4 overflow-clip py-4">
      <div
        className="bato-marquee-track flex w-max"
        style={{
          animationDuration: `${base.length * SECONDS_PER_CARD}s`,
          animationDirection: reverse ? "reverse" : "normal",
          animationPlayState: paused ? "paused" : "running",
        }}
      >
        {track.map((partner, k) => {
          // Only the first copy of each partner is "real"
          const decorative = k >= items.length;

          return (
            <div
              key={`${partner.id}-${k}`}
              aria-hidden={decorative ? true : undefined}
              className="shrink-0 pr-4"
            >
              <PartnerCard
                partner={partner}
                failed={failedImages.includes(String(partner.id))}
                onImageError={onImageError}
                decorative={decorative}
                className="w-[17.5rem] sm:w-[19rem]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- */
/* Component                                                        */
/* --------------------------------------------------------------- */

export function Partners() {
  const reduce = useReducedMotion();
  const viewRef = useRef<HTMLDivElement>(null);
  const inView = useInView(viewRef);

  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  const markFailed = (key: string) =>
    setFailedImages((previous) =>
      previous.includes(key) ? previous : [...previous, key],
    );

  /* ---------------- Fetch partners from backend ---------------- */

  useEffect(() => {
    let cancelled = false;

    const fetchPartners = async () => {
      try {
        const url = `${API_ROOT.replace(/\/+$/, "")}/partners`;

        const response = await fetch(url, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        if (response.status === 204) {
          if (!cancelled) setPartners([]);
          return;
        }

        const json = await response.json();

        // Handle different API response structures.
        const list = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
            ? json.data
            : Array.isArray(json?.items)
              ? json.items
              : Array.isArray(json?.data?.items)
                ? json.data.items
                : [];

        if (cancelled) return;

        const formattedPartners: Partner[] = list
          .map((item: any, index: number) => ({
            id: item.id ?? index,
            name: item.name ?? item.title ?? "",
            logo: item.logo ?? item.image ?? item.logoUrl ?? "",
            website: item.website ?? item.websiteUrl ?? "",
            isActive: item.isActive,
          }))
          .filter(
            (partner: Partner) =>
              partner.name.trim() && partner.isActive !== false,
          );

        setPartners(formattedPartners);
      } catch (error) {
        if (!cancelled) {
          console.error("[Partners] Fetch failed:", error);
          setPartners([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchPartners();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------- Empty state: hide the section ---------------- */

  if (!loading && partners.length === 0) {
    return null;
  }

  const useMarquee = !reduce && partners.length >= MARQUEE_MIN;

  // 8+ partners: two rows (even / odd), moving in opposite directions
  const rows: Partner[][] =
    partners.length >= TWO_ROWS_MIN
      ? [
          partners.filter((_, i) => i % 2 === 0),
          partners.filter((_, i) => i % 2 === 1),
        ]
      : [partners];

  return (
    <Section className="overflow-clip bg-surface">
      <style>{`
        @keyframes bato-marquee {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-50%, 0, 0); }
        }
        .bato-marquee-track {
          animation: bato-marquee 60s linear infinite;
          will-change: transform;
        }
        /* Soft fade on the left and right edges */
        .bato-marquee-mask {
          -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
          mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
        }
        /* Pause on mouse hover or keyboard focus.
           Mouse only, so a tap on a phone never freezes the strip. */
        @media (hover: hover) {
          .bato-marquee:hover .bato-marquee-track {
            animation-play-state: paused !important;
          }
        }
        .bato-marquee:focus-within .bato-marquee-track {
          animation-play-state: paused !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .bato-marquee-track { animation: none !important; }
        }
      `}</style>

      <Container>
        <SectionHeading
          align="center"
          eyebrow="Our Network"
          title="Our Partner Organizations"
          description="Strong partnerships create lasting impact. We work alongside organizations that share our vision of empowering communities through education and technology."
        />
      </Container>

      <div ref={viewRef}>
        {loading ? (
          /* Skeleton: same shape as the real cards */
          <Container>
            <div className="flex flex-wrap justify-center gap-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    STATIC_WIDTH,
                    "flex animate-pulse items-center gap-4 rounded-2xl border border-border bg-white p-4 sm:p-5",
                  )}
                >
                  <div className="h-16 w-16 shrink-0 rounded-xl bg-surface sm:h-[4.5rem] sm:w-[4.5rem]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-surface" />
                    <div className="h-3 w-1/3 rounded bg-surface" />
                  </div>
                </div>
              ))}
            </div>
          </Container>
        ) : useMarquee ? (
          /* Full-width scrolling strip */
          <Reveal>
            <div className="flex flex-col gap-4">
              {rows.map((row, index) => (
                <MarqueeRow
                  key={index}
                  items={row}
                  reverse={index === 1}
                  paused={!inView}
                  failedImages={failedImages}
                  onImageError={markFailed}
                />
              ))}
            </div>
          </Reveal>
        ) : (
          /* Few partners (or reduced motion): centered static cards */
          <Container>
            <StaggerContainer className="flex flex-wrap justify-center gap-4">
              {partners.map((partner) => (
                <StaggerItem key={String(partner.id)} className={STATIC_WIDTH}>
                  <PartnerCard
                    partner={partner}
                    failed={failedImages.includes(String(partner.id))}
                    onImageError={markFailed}
                    className="w-full"
                  />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </Container>
        )}
      </div>

      {!loading && partners.length > 0 && (
        <Container>
          <Reveal className="mt-10 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-border sm:w-16" />

            <p className="font-display text-sm font-medium text-primary/50 sm:text-base">
              Together, we make a difference.
            </p>

            <span className="h-px w-10 bg-border sm:w-16" />
          </Reveal>
        </Container>
      )}
    </Section>
  );
}
