"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { SectionHeading } from "@/components/ui/SectionHeading";

/* Types */
interface AboutPreviewData {
  id: number;
  badge: string;
  title: string;
  paragraph1: string;
  paragraph2: string;
  buttonText: string;
  buttonLink: string;
  imageUrl: string;
  imageAlt: string;
  isPublished: boolean;
}

/* API Config */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

const PUBLIC_ABOUT_PREVIEW_URL = `${API_BASE_URL}/api/v1/about-preview/public`;

function resolveImageUrl(imageUrl: string | undefined | null): string {
  if (!imageUrl) return "";
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  const base = API_BASE_URL.replace(/\/+$/, "");
  const path = imageUrl.replace(/^\/+/, "");
  return `${base}/${path}`;
}

export function AboutPreview() {
  const [data, setData] = useState<AboutPreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch(PUBLIC_ABOUT_PREVIEW_URL, {
          cache: "no-store",
        });

        if (res.status === 404) {
          if (isMounted) {
            setData(null);
            setError(null);
          }
          return;
        }

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const json = await res.json();

        if (isMounted) {
          setData(json.data ?? null);
          setError(null);
        }
      } catch (err) {
        console.error("[AboutPreview] Fetch failed:", err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Something went wrong");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  /* Loading skeleton: same layout as the real section */
  if (loading) {
    return (
      <Section className="bg-white">
        <Container>
          <div className="grid animate-pulse items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="h-[420px] rounded-xl bg-surface sm:h-[480px] lg:h-[520px]" />
            <div className="space-y-4">
              <div className="h-4 w-40 rounded bg-surface" />
              <div className="h-10 w-full rounded bg-surface" />
              <div className="h-4 w-full rounded bg-surface" />
              <div className="h-4 w-5/6 rounded bg-surface" />
              <div className="h-12 w-44 rounded bg-surface" />
            </div>
          </div>
        </Container>
      </Section>
    );
  }

  if (error || !data || !data.isPublished) return null;

  return (
    <Section className="bg-white">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Image with offset gold frame */}
          <Reveal direction="right">
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 hidden h-full w-full rounded-xl border-2 border-accent lg:block"
              />
              <div className="relative h-[420px] overflow-hidden rounded-xl bg-muted sm:h-[480px] lg:h-[520px]">
                <ParallaxImage
                  src={resolveImageUrl(data.imageUrl)}
                  alt={data.imageAlt || data.title}
                  className="h-full w-full"
                />
              </div>
            </div>
          </Reveal>

          {/* Text */}
          <Reveal direction="left">
            <SectionHeading
              spaced={false}
              eyebrow={data.badge}
              title={data.title}
            />

            <p className="mt-6 text-base leading-relaxed text-primary/75 sm:text-lg">
              {data.paragraph1}
            </p>
            <p className="mt-4 text-base leading-relaxed text-primary/75 sm:text-lg">
              {data.paragraph2}
            </p>

            <div className="mt-8">
              <Button href={data.buttonLink}>
                {data.buttonText}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
