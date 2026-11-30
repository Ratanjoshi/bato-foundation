"use client";

import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/ui/Stagger";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

export function SupportingOrganizations() {
  const [partners, setPartners] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetch(`${API_BASE_URL}/api/v1/partners`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 304 || res.status === 204) return null;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!active || !json) return;
        const list = Array.isArray(json) ? json : (json.data ?? []);
        const names = list
          .map((p: unknown) =>
            typeof p === "string"
              ? p
              : ((p as { name?: string; title?: string })?.name ??
                (p as { name?: string; title?: string })?.title ??
                ""),
          )
          .filter(Boolean);
        setPartners(names);
      })
      .catch((err) =>
        console.error("Failed to fetch supporting organizations:", err),
      )
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <Section className="bg-muted">
      <Container>
        <Reveal className="text-center">
          <Badge className="justify-center">Our Supporting Organizations</Badge>
          <h2 className="mt-5 font-display text-3xl font-semibold text-primary md:text-4xl">
            Standing with us.
          </h2>
        </Reveal>

        {isLoading ? (
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-2xl border border-border bg-surface/60"
              />
            ))}
          </div>
        ) : partners.length === 0 ? (
          <p className="mt-14 text-center text-sm text-primary/60">
            Supporting organizations will be listed here soon.
          </p>
        ) : (
          <StaggerContainer
            key={partners.join("|")}
            className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            {partners.map((p, idx) => (
              <StaggerItem key={`${p}-${idx}`}>
                <div className="flex h-24 items-center justify-center rounded-2xl border border-border bg-surface px-5 text-center text-sm font-semibold text-primary/50 transition-all duration-300 hover:border-accent hover:text-primary hover:shadow-md">
                  {p}
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </Container>
    </Section>
  );
}
