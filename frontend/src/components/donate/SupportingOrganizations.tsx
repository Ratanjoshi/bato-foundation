"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/ui/Stagger";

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
/* Component                                                        */
/* --------------------------------------------------------------- */

export function SupportingOrganizations() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  /* ---------------- Image error handling ---------------- */

  const markFailed = (key: string) => {
    setFailedImages((previous) =>
      previous.includes(key) ? previous : [...previous, key],
    );
  };

  /* ---------------- Fetch partners ---------------- */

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
          console.error("[Supporting Organizations] Fetch failed:", error);
          setPartners([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchPartners();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------- Empty state ---------------- */

  if (!isLoading && partners.length === 0) {
    return null;
  }

  /* ---------------- Render ---------------- */

  return (
    <Section className="bg-muted">
      <Container>
        <Reveal className="text-center">
          <Badge className="justify-center">Our Supporting Organizations</Badge>

          <h2 className="mt-5 font-display text-3xl font-semibold text-primary md:text-4xl">
            Standing with us.
          </h2>
        </Reveal>

        {/* Loading skeleton */}
        {isLoading ? (
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex h-24 animate-pulse items-center gap-4 rounded-2xl border border-border bg-surface/60 p-4"
              >
                <div className="h-14 w-14 shrink-0 rounded-xl bg-muted" />

                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 rounded bg-muted" />
                  <div className="h-3 w-1/2 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <StaggerContainer
            key={partners.map((p) => p.id).join("|")}
            className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            {partners.map((partner) => {
              const key = String(partner.id);
              const imageUrl = resolveImage(partner.logo);
              const showImage =
                Boolean(imageUrl) && !failedImages.includes(key);

              const cardContent = (
                <>
                  {/* Logo */}
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-2 transition-colors duration-300 group-hover:border-accent sm:h-16 sm:w-16">
                    {showImage ? (
                      <img
                        src={imageUrl}
                        alt={`${partner.name} logo`}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
                        onError={() => {
                          console.error(
                            `[Supporting Organizations] Image failed for ${partner.name}:`,
                            imageUrl,
                          );
                          markFailed(key);
                        }}
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center rounded-lg bg-accent/30 font-display text-2xl font-bold text-primary">
                        {partner.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* Partner name */}
                  <div className="min-w-0 flex-1 text-left">
                    <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug text-primary transition-colors duration-300 group-hover:text-accent-dark sm:text-base">
                      {partner.name}
                    </h3>

                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary/45 transition-colors duration-300 group-hover:text-accent-dark">
                      {partner.website ? (
                        <>
                          Visit website
                          <ArrowUpRight className="h-3 w-3" />
                        </>
                      ) : (
                        "Our partner"
                      )}
                    </span>
                  </div>

                  {/* Hover accent */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-accent transition-transform duration-300 group-hover:scale-y-100"
                  />
                </>
              );

              const cardClass =
                "group relative flex h-24 items-center gap-3 overflow-hidden rounded-2xl border border-border bg-surface px-3 py-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-lg sm:gap-4 sm:px-4";

              return (
                <StaggerItem key={key}>
                  {partner.website ? (
                    <a
                      href={
                        /^https?:\/\//i.test(partner.website)
                          ? partner.website
                          : `https://${partner.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${partner.name} website`}
                      className={cardClass}
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <div className={cardClass}>{cardContent}</div>
                  )}
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}

        {/* Bottom text */}
        {!isLoading && partners.length > 0 && (
          <Reveal className="mt-10 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-border sm:w-16" />

            <p className="font-display text-sm font-medium text-primary/50 sm:text-base">
              Together, we make a difference.
            </p>

            <span className="h-px w-10 bg-border sm:w-16" />
          </Reveal>
        )}
      </Container>
    </Section>
  );
}
