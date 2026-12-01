"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  GraduationCap,
  Bot,
  Code2,
  FlaskConical,
  Users,
  Compass,
  Book,
  Lightbulb,
  Rocket,
  Globe,
  Heart,
  Star,
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Timing                                                             */
/* ------------------------------------------------------------------ */
const AUTOPLAY_MS = 5000;
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_WIPE: [number, number, number, number] = [0.76, 0, 0.24, 1];

/* ------------------------------------------------------------------ */
/*  Icon registry — mirrors admin's ICON_OPTIONS                       */
/* ------------------------------------------------------------------ */
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  Bot,
  Code2,
  FlaskConical,
  Users,
  Compass,
  Book,
  Lightbulb,
  Rocket,
  Globe,
  Heart,
  Star,
};

type IconCmp = React.ComponentType<{ className?: string }>;

interface DisplayItem {
  icon: IconCmp;
  title: string;
  desc: string;
  points: string[];
  image: string;
}

interface ApiItem {
  id: number;
  icon: string;
  title: string;
  slug: string;
  desc: string;
  points: string[];
  image: string | null;
  order: number;
  isActive: boolean;
}

/* ------------------------------------------------------------------ */
/*  Backend config (from .env.local)                                   */
/* ------------------------------------------------------------------ */
const API_ROOT =
  (process.env.NEXT_PUBLIC_API_URL as string) || "http://localhost:8080/api/v1";

const IMAGE_BASE =
  (process.env.NEXT_PUBLIC_IMAGE_BASE_URL as string) || "http://localhost:8080";

/* Safely join an image path with the backend origin */
function resolveImage(image: string | null): string {
  if (!image) return "/images/programs/placeholder.jpg";
  if (image.startsWith("http")) return image;

  const base = IMAGE_BASE.replace(/\/+$/, "");
  const path = image.replace(/^\/+/, "");
  return `${base}/${path}`;
}

/* ------------------------------------------------------------------ */
/*  Fallback — used while loading or if the API fails                  */
/* ------------------------------------------------------------------ */
const FALLBACK: DisplayItem[] = [
  {
    icon: GraduationCap,
    title: "STEM Education",
    desc: "Science, technology, engineering and math learning for schools without access.",
    points: [
      "Hands-on classroom learning",
      "Low-cost experiment kits",
      "Local-language curriculum",
    ],
    image: "/images/programs/stem-classroom.jpg",
  },
  {
    icon: Bot,
    title: "Robotics",
    desc: "Low-cost robotics kits that let students learn by building.",
    points: [
      "Kits from local materials",
      "Electronics & mechanics",
      "Guided by community mentors",
    ],
    image: "/images/programs/robotics.jpg",
  },
  {
    icon: Code2,
    title: "Coding & AI",
    desc: "Programming and artificial-intelligence literacy for the next generation.",
    points: [
      "Computational thinking",
      "Age-appropriate AI basics",
      "Software tools & curriculum",
    ],
    image: "/images/programs/coding-ai.jpg",
  },
  {
    icon: FlaskConical,
    title: "Research",
    desc: "Pilot programmes and impact assessment for technology in education.",
    points: [
      "Pilot before scaling",
      "Measure real outcomes",
      "Improve through evidence",
    ],
    image: "/images/programs/research.jpg",
  },
  {
    icon: Users,
    title: "Capacity Building",
    desc: "Training teachers and local facilitators to teach independently.",
    points: [
      "Teacher training",
      "Facilitator mentoring",
      "Skills that stay local",
    ],
    image: "/images/programs/teacher-training.jpg",
  },
  {
    icon: Compass,
    title: "Community Tech",
    desc: "Applied technology for development, disaster preparedness and resilience.",
    points: [
      "Drones & field technology",
      "Disaster preparedness",
      "Technology for development",
    ],
    image: "/images/programs/drones.jpg",
  },
];

/* ------------------------------------------------------------------ */
/*  Map API item → Display item                                        */
/* ------------------------------------------------------------------ */
function mapApiToDisplay(list: ApiItem[]): DisplayItem[] {
  return list
    .filter((it) => it.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((it) => ({
      icon: ICON_MAP[it.icon] ?? GraduationCap,
      title: it.title,
      desc: it.desc,
      points: it.points ?? [],
      image: resolveImage(it.image),
    }));
}

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export function WhatWeDo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();

  /* ------------------ Data ------------------ */
  const [items, setItems] = useState<DisplayItem[]>(FALLBACK);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const url = `${API_ROOT.replace(/\/+$/, "")}/what-we-do/public`;
        const res = await fetch(url, { cache: "no-store" });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json: { success?: boolean; items?: ApiItem[] } = await res.json();

        if (cancelled) return;
        if (!json.items?.length) return; // keep fallback

        const mapped = mapApiToDisplay(json.items);
        if (mapped.length) setItems(mapped);
      } catch (err) {
        console.error("[WhatWeDo] Fetch failed — using fallback:", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ------------------ Interaction state ------------------ */
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false); // real mouse hover only
  const [focused, setFocused] = useState(false); // keyboard focus only
  const [pageHidden, setPageHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (active >= items.length) setActive(0);
  }, [items.length, active]);

  const current = items[active] ?? items[0];

  // Keeps running after a click: the timer simply restarts on the new item.
  const autoOn = !reduce && items.length > 1;
  const paused = hover || focused || pageHidden || !inView;

  const choose = (i: number) => setActive(i);

  const goNext = () => setActive((a) => (a + 1) % items.length);

  /* ------------------ Motion variants ------------------ */
  const capParent = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
  };
  const capChild = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: EASE_OUT },
    },
  };

  if (!current) return null;

  return (
    // Tint background. If you change #F3F6FC, also change ring-[#F3F6FC]
    // on the moving yellow dot below.
    <Section className="bg-[#F3F6FC]">
      {/* Progress line animation (runs on the active row) */}
      <style>{`
        @keyframes bato-wwd-progress {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        .bato-wwd-progress {
          animation: bato-wwd-progress ${AUTOPLAY_MS}ms linear forwards;
        }
      `}</style>

      <Container>
        <SectionHeading
          eyebrow="What We Do"
          title="Turning access into ability."
          description="We work across education, technology and community, meeting people where they are and building skills that stay."
          action={
            <Button href="/programs" variant="outline">
              All Programs <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />

        {/* Interactive area */}
        <div
          ref={ref}
          className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHover(true);
          }}
          onPointerLeave={() => setHover(false)}
        >
          {/* Preview card (top on mobile, right on desktop) */}
          <Reveal className="lg:order-2">
            <div className="lg:sticky lg:top-28">
              <div className="relative h-[460px] overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-xl sm:h-[520px] lg:h-[580px]">
                {/* Images (wipe + settle) */}
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={active}
                    className="absolute inset-0"
                    initial={
                      reduce
                        ? { opacity: 0 }
                        : { clipPath: "inset(0 100% 0 0)" }
                    }
                    animate={
                      reduce ? { opacity: 1 } : { clipPath: "inset(0 0% 0 0)" }
                    }
                    exit={{
                      opacity: 0,
                      transition: { duration: 0.3, delay: 0.7 },
                    }}
                    transition={{ duration: 0.8, ease: EASE_WIPE }}
                  >
                    <motion.div
                      className="absolute inset-0"
                      initial={reduce ? false : { scale: 1.2 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 1.4, ease: EASE_OUT }}
                    >
                      <SmartImage
                        src={current.image}
                        alt={current.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>

                {/* Soft top shade so the counter stays readable */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-black/30 to-transparent" />

                {/* Counter pill */}
                <span className="absolute left-4 top-4 z-20 rounded-full bg-white/95 px-3.5 py-1.5 font-display text-xs font-bold tabular-nums text-primary shadow-md sm:left-6 sm:top-6">
                  {pad(active + 1)}{" "}
                  <span className="text-primary/40">/ {pad(items.length)}</span>
                </span>

                {/* Floating info card: website blue, yellow top edge */}
                <div className="absolute inset-x-4 bottom-4 z-20 sm:inset-x-6 sm:bottom-6">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`c-${active}`}
                      variants={capParent}
                      initial="hidden"
                      animate="show"
                      exit="exit"
                      className="rounded-xl border-t-4 border-accent bg-primary p-5 text-white shadow-2xl shadow-primary-dark/40 sm:p-6"
                    >
                      <motion.div
                        variants={capChild}
                        className="flex items-center gap-3"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                          <current.icon className="h-5 w-5" />
                        </span>
                        <h3 className="font-display text-xl font-semibold leading-snug text-white sm:text-2xl">
                          {current.title}
                        </h3>
                      </motion.div>

                      <motion.p
                        variants={capChild}
                        className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/75 sm:text-[0.95rem]"
                      >
                        {current.desc}
                      </motion.p>

                      {current.points.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-2">
                          {current.points.slice(0, 3).map((p) => (
                            <motion.li
                              key={p}
                              variants={capChild}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90"
                            >
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-accent"
                                strokeWidth={3}
                              />
                              {p}
                            </motion.li>
                          ))}
                        </ul>
                      )}

                      <motion.div variants={capChild}>
                        <Link
                          href="/programs"
                          className="group mt-5 inline-flex items-center gap-1.5 border-b border-accent pb-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent transition-colors hover:border-white hover:text-white"
                        >
                          See related programs
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </Link>
                      </motion.div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </Reveal>

          {/* The list ("road") */}
          <div className="lg:order-1">
            <ol
              className="relative ml-3"
              role="tablist"
              aria-label="What we do"
            >
              {/* Dashed vertical line */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-px"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, rgba(26,39,71,0.25) 0 6px, transparent 6px 12px)",
                }}
              />

              {items.map((it, i) => {
                const isActive = i === active;

                return (
                  <motion.li
                    key={it.title + i}
                    className="relative"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{
                      duration: 0.7,
                      delay: i * 0.08,
                      ease: EASE_OUT,
                    }}
                  >
                    {/* Moving yellow dot on the line */}
                    {isActive && (
                      <motion.span
                        layoutId="road-dot"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 28,
                        }}
                        className="absolute -left-[8px] top-1/2 z-10 h-[17px] w-[17px] -translate-y-1/2 rounded-full bg-accent ring-4 ring-[#F3F6FC]"
                      />
                    )}

                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => choose(i)}
                      onFocus={(e) => {
                        // Only keyboard focus pauses. A mouse click must not.
                        if (e.currentTarget.matches(":focus-visible")) {
                          setFocused(true);
                        }
                      }}
                      onBlur={() => setFocused(false)}
                      className={cn(
                        "group relative flex w-full items-center gap-4 py-4 pl-8 pr-2 text-left transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark sm:gap-5 sm:py-5",
                        isActive ? "translate-x-1" : "hover:translate-x-1",
                      )}
                    >
                      <span
                        className={cn(
                          "font-display text-sm font-semibold tabular-nums transition-colors",
                          isActive
                            ? "text-accent-dark"
                            : "text-primary/30 group-hover:text-primary/60",
                        )}
                      >
                        {pad(i + 1)}
                      </span>

                      <span
                        className={cn(
                          "flex-1 font-display text-xl font-semibold transition-colors duration-300 sm:text-2xl lg:text-[1.65rem]",
                          isActive
                            ? "text-primary"
                            : "text-primary/45 group-hover:text-primary/80",
                        )}
                      >
                        {it.title}
                      </span>

                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 sm:h-11 sm:w-11",
                          isActive
                            ? "border-accent bg-accent text-primary"
                            : "border-primary/10 bg-white text-primary/40 group-hover:border-accent group-hover:text-primary",
                        )}
                      >
                        <it.icon className="h-5 w-5" />
                      </span>
                    </button>

                    {/* Divider + progress line */}
                    <div className="ml-8 h-px bg-primary/10">
                      {isActive &&
                        (autoOn ? (
                          <span
                            key={`p-${active}`}
                            aria-hidden="true"
                            onAnimationEnd={goNext}
                            style={{
                              animationPlayState: paused ? "paused" : "running",
                            }}
                            className="bato-wwd-progress block h-px origin-left bg-accent-dark"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="block h-px bg-accent-dark"
                          />
                        ))}
                    </div>
                  </motion.li>
                );
              })}
            </ol>

            <p className="mt-8 pl-11 text-sm text-primary/50">
              Pick any area, or let the list move on its own.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
