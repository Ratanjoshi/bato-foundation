"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { SectionHeading } from "@/components/ui/SectionHeading";

import { getPrograms } from "@/lib/api/programs";
import type { Program } from "@/types/program";

const AUTOPLAY_MS = 6000; // time each program stays on screen
const FADE_MS = 1000; // cross-fade length

export function FeaturedPrograms() {
  const viewRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(viewRef, { margin: "-10% 0px" });

  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // Autoplay only pauses for: mouse hover, keyboard focus,
  // section off-screen, or the browser tab being hidden.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const paused = hovered || focused || pageHidden || !inView;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await getPrograms();
        if (cancelled) return;

        const published = data
          .filter((p) => p.isPublished)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .slice(0, 6);

        setPrograms(published);
      } catch (err) {
        console.error("[FeaturedPrograms] Failed to load:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Keep the active tab centered in the tab strip.
  // Scrolls the strip sideways only, never the page.
  useEffect(() => {
    const box = tabsRef.current;
    const tab = tabRefs.current[activeIndex];
    if (!box || !tab) return;

    const left = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2;
    box.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [activeIndex]);

  const useCategoryLabels =
    programs.length > 0 &&
    new Set(programs.map((p) => p.category)).size === programs.length;

  const labelFor = (p: Program) => (useCategoryLabels ? p.category : p.title);

  const goNext = () => {
    setActiveIndex((i) => (i + 1) % Math.max(programs.length, 1));
  };

  // Nothing to show: hide the whole section
  if (!loading && programs.length === 0) return null;

  return (
    <Section className="bg-white">
      <style>{`
        @keyframes bato-progress {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .bato-progress {
            animation: bato-progress ${AUTOPLAY_MS}ms linear forwards;
          }
        }
      `}</style>

      <Container>
        <div ref={viewRef}>
          <SectionHeading
            align="center"
            eyebrow="Programs from BATO"
            title="Where our work meets communities."
          />

          {loading && (
            <div className="h-[460px] animate-pulse rounded-2xl bg-surface sm:h-[540px] lg:h-[620px]" />
          )}

          {!loading && programs.length > 0 && (
            <Reveal>
              <div
                className="relative h-[460px] overflow-hidden rounded-2xl bg-surface sm:h-[540px] lg:h-[620px]"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHovered(true);
                }}
                onPointerLeave={() => setHovered(false)}
                onFocusCapture={(e) => {
                  // Only keyboard focus pauses. A mouse click must not.
                  if ((e.target as HTMLElement).matches(":focus-visible")) {
                    setFocused(true);
                  }
                }}
                onBlurCapture={() => setFocused(false)}
              >
                {/* Stacked images: cross-fade + slow zoom */}
                {programs.map((p, i) => {
                  const isActive = i === activeIndex;

                  return (
                    <div
                      key={p.id}
                      role="tabpanel"
                      id={`program-panel-${p.id}`}
                      aria-labelledby={`program-tab-${p.id}`}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-opacity ease-out ${
                        isActive
                          ? "opacity-100"
                          : "pointer-events-none opacity-0"
                      }`}
                      style={{ transitionDuration: `${FADE_MS}ms` }}
                    >
                      {/* The zoom lives on its own layer.
                          Active: slow zoom in.
                          Inactive: keeps its zoom while fading out,
                          then resets after the fade (no visible snap). */}
                      <div
                        className="absolute inset-0 will-change-transform"
                        style={{
                          transform: isActive ? "scale(1.1)" : "scale(1)",
                          transition: isActive
                            ? `transform ${AUTOPLAY_MS + FADE_MS}ms linear`
                            : `transform 0s linear ${FADE_MS}ms`,
                        }}
                      >
                        <SmartImage
                          src={p.image}
                          alt={p.title}
                          fill
                          priority={i === 0}
                          className="object-cover"
                          sizes="(min-width: 1280px) 1200px, 100vw"
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Gradients for legibility */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/45 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/35 to-transparent sm:hidden" />

                {/* Pill tabs */}
                <div
                  ref={tabsRef}
                  role="tablist"
                  aria-label="Featured programs"
                  className="absolute inset-x-0 top-0 z-10 overflow-x-auto px-4 pt-4 [scrollbar-width:none] sm:px-6 sm:pt-6 [&::-webkit-scrollbar]:hidden"
                >
                  <div className="mx-auto flex w-max gap-2">
                    {programs.map((p, i) => {
                      const isActive = i === activeIndex;

                      return (
                        <button
                          key={p.id}
                          ref={(el) => {
                            tabRefs.current[i] = el;
                          }}
                          id={`program-tab-${p.id}`}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-controls={`program-panel-${p.id}`}
                          onClick={() => setActiveIndex(i)}
                          className={`relative shrink-0 overflow-hidden whitespace-nowrap rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-primary transition-all duration-300 sm:px-5 sm:text-[11px] ${
                            isActive
                              ? "scale-105 border-white bg-white shadow-lg"
                              : "border-white/80 bg-white/90 hover:-translate-y-0.5 hover:bg-white"
                          }`}
                        >
                          {/* Yellow progress fill. When it ends, the next
                              program shows. It restarts on every change. */}
                          {isActive && programs.length > 1 && (
                            <span
                              key={`progress-${activeIndex}`}
                              aria-hidden="true"
                              onAnimationEnd={goNext}
                              style={{
                                animationPlayState: paused
                                  ? "paused"
                                  : "running",
                              }}
                              className="bato-progress absolute inset-0 origin-left bg-accent"
                            />
                          )}

                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 -z-0 bg-accent/30"
                            />
                          )}

                          <span className="relative z-10">{labelFor(p)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Floating info card */}
                <div className="absolute inset-x-4 bottom-4 z-10 grid sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[340px] lg:bottom-8 lg:right-8 lg:w-[380px]">
                  {programs.map((p, i) => {
                    const isActive = i === activeIndex;

                    return (
                      <div
                        key={p.id}
                        aria-hidden={!isActive}
                        className={`col-start-1 row-start-1 rounded-xl border-t-4 border-accent bg-white p-5 shadow-2xl transition-all duration-700 ease-out sm:p-6 ${
                          isActive
                            ? "translate-y-0 opacity-100 delay-200"
                            : "pointer-events-none translate-y-6 opacity-0"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary/50">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{p.location}</span>
                        </span>

                        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-primary sm:text-xl">
                          {p.title}
                        </h3>

                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-primary/70">
                          {p.description}
                        </p>

                        <Link
                          href={`/programs/${p.slug}`}
                          tabIndex={isActive ? 0 : -1}
                          className="group mt-4 inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary transition-colors hover:border-accent-dark hover:text-accent-dark"
                        >
                          Learn about this program
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10 flex justify-center">
                <Button href="/programs" variant="outline">
                  View All Programs
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          )}
        </div>
      </Container>
    </Section>
  );
}
