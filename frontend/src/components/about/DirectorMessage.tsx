"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

const BACKEND_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, "");

type DirectorData = {
  id?: number;
  name: string;
  role: string;
  org: string;
  photo: string | null;
  message: string[];
};

export function DirectorMessage() {
  const [data, setData] = useState<DirectorData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDirectorMessage = async () => {
      try {
        const res = await fetch(`${API_URL}/directormessage/active`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch Director Message: ${res.status}`);
        }

        const json = await res.json();

        if (json.success && json.data) {
          setData(json.data);
        } else {
          setData(null);
        }
      } catch (err) {
        console.error("Failed to load director message:", err);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDirectorMessage();
  }, []);

  // Loading state
  if (loading) {
    return (
      <Section className="bg-primary text-white">
        <Container>
          <div className="flex h-64 items-center justify-center">
            <p className="text-white/50 animate-pulse">Loading message...</p>
          </div>
        </Container>
      </Section>
    );
  }

  // No active Director Message
  if (!data) return null;

  // Handle relative and absolute image URLs
  const photoSrc = data.photo
    ? data.photo.startsWith("http")
      ? data.photo
      : `${BACKEND_ORIGIN}/${data.photo.replace(/^\/+/, "")}`
    : null;

  // Generate director initials
  const initials = data.name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <Section className="bg-primary text-white">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[360px_1fr] lg:gap-20">
          {/* Director Photo */}
          <Reveal direction="right">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-2xl bg-primary-light">
              {photoSrc ? (
                <Image
                  src={photoSrc}
                  alt={`${data.name}, ${data.role}`}
                  fill
                  sizes="(min-width: 1024px) 360px, 90vw"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span className="font-display text-7xl font-semibold text-white/15">
                    {initials}
                  </span>
                </div>
              )}
            </div>
          </Reveal>

          {/* Director Message */}
          <Reveal direction="left">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">
              A message from our {data.role}
            </p>

            <div className="mt-6 space-y-5 text-lg leading-relaxed text-white/80">
              {Array.isArray(data.message) &&
                data.message.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </div>

            <div className="mt-10 border-t border-white/15 pt-6">
              <p className="font-display text-xl font-semibold">{data.name}</p>

              <p className="mt-1 text-sm text-white/60">
                {data.role}, {data.org}
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
