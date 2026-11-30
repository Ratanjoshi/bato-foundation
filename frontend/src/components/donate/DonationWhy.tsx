"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";

import { Check } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";

/* =========================================================
   API CONFIGURATION
========================================================= */

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

const IMAGE_BASE_URL = (
  process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");

/* =========================================================
   TYPES
========================================================= */

type Reason = {
  id: number;
  tag: string;
  title: string;
  desc: string;
  points: string[];
  image: string;
  alt: string;
  isPublished?: boolean;
  order?: number;
};

type DonationWhyResponse = {
  success: boolean;
  data?:
    | Reason[]
    | {
        items?: Reason[];
        rows?: Reason[];
      };
  msg?: string;
};

/* =========================================================
   STATIC CONTENT
========================================================= */

const statement =
  "BATO Foundation is a non-profit-distributing organization. By law, no profits are distributed to members, so every contribution goes directly toward education, technology and community programmes.";

const EASE = [0.16, 1, 0.3, 1] as const;

const GRID_BG =
  "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)";

/* Shared height so image + right content line up perfectly */

const STAGE_H = "h-[min(600px,calc(100svh-8rem))]";

const ITEM_MIN_H = "min-h-[min(600px,calc(100svh-8rem))]";

/* =========================================================
   IMAGE URL HELPER
========================================================= */

function resolveImageUrl(image?: string | null): string {
  if (!image) return "";

  // Already a complete URL
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  // Remove starting slashes
  const cleanPath = image.replace(/^\/+/, "");

  return `${IMAGE_BASE_URL}/${cleanPath}`;
}

/* =========================================================
   FETCH DONATION WHY DATA FROM BACKEND
========================================================= */

function useDonationWhy() {
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchDonationWhy = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/donation-why/list`, {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch donation information. Status: ${response.status}`,
          );
        }

        const result: DonationWhyResponse = await response.json();

        if (!result.success) {
          throw new Error(
            result.msg || "Unable to fetch donation information.",
          );
        }

        const responseData = result.data;

        const items: Reason[] = Array.isArray(responseData)
          ? responseData
          : responseData?.items || responseData?.rows || [];

        const formattedData = items
          .filter((item) => item.isPublished !== false)
          .map((item) => ({
            ...item,
            points: Array.isArray(item.points) ? item.points : [],
            image: resolveImageUrl(item.image),
          }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

        setReasons(formattedData);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        console.error("Donation Why API Error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading donation information.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDonationWhy();

    return () => {
      controller.abort();
    };
  }, []);

  return {
    reasons,
    loading,
    error,
  };
}

/* =========================================================
   PHOTO — IMAGE ONLY, NO ICONS
========================================================= */

function Photo({
  reason,
  sizes,
  priority = false,
}: {
  reason: Reason;
  sizes: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="absolute inset-0 bg-primary">
      {reason.image && !failed ? (
        <Image
          src={reason.image}
          alt={reason.alt || reason.title}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        // Plain fallback if the image is missing
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: GRID_BG,
            backgroundSize: "44px 44px",
          }}
        />
      )}

      {/* Readability overlay for caption text */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent" />
    </div>
  );
}

/* =========================================================
   SCROLL-REVEALED STATEMENT
========================================================= */

function Word({
  word,
  range,
  progress,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.2, 1]);

  return (
    <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">
      {word}
    </motion.span>
  );
}

function ScrollStatement() {
  const ref = useRef<HTMLParagraphElement>(null);

  const reduceMotion = useReducedMotion();

  const full = useMotionValue(1);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 55%"],
  });

  const words = statement.split(" ");

  return (
    <p
      ref={ref}
      className="max-w-3xl font-display text-lg font-medium leading-relaxed text-primary sm:text-xl lg:text-[1.55rem]"
    >
      {words.map((word, index) => (
        <Word
          key={`${word}-${index}`}
          word={word}
          progress={reduceMotion ? full : scrollYProgress}
          range={[
            index / words.length,
            Math.min((index + 1.8) / words.length, 1),
          ]}
        />
      ))}
    </p>
  );
}

/* =========================================================
   COUNT UP
========================================================= */

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  const inView = useInView(ref, {
    once: true,
    margin: "-80px",
  });

  const reduceMotion = useReducedMotion();

  const value = useMotionValue(reduceMotion ? to : 0);

  const rounded = useTransform(value, (v) => Math.round(v));

  useEffect(() => {
    if (!inView || reduceMotion) return;

    const controls = animate(value, to, {
      duration: 1.8,
      ease: EASE,
    });

    return () => controls.stop();
  }, [inView, reduceMotion, to, value]);

  return (
    <span ref={ref} className="tabular-nums">
      <motion.span>{rounded}</motion.span>%
    </span>
  );
}

/* =========================================================
   DESKTOP — FIXED IMAGE + SCROLLING CONTENT
========================================================= */

const listVariants: Variants = {
  hidden: {},

  show: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -14,
  },

  show: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      ease: EASE,
    },
  },
};

/* =========================================================
   DESKTOP STORY ITEM
========================================================= */

function StoryItem({
  reason,
  index,
  onActive,
}: {
  reason: Reason;
  index: number;
  onActive: (index: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const reduceMotion = useReducedMotion();

  // Becomes active when it crosses the middle band
  const isCentered = useInView(ref, {
    margin: "-40% 0px -40% 0px",
  });

  useEffect(() => {
    if (isCentered) {
      onActive(index);
    }
  }, [isCentered, index, onActive]);

  // Scroll-linked fade and slide
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const opacity = useTransform(
    scrollYProgress,
    [0.08, 0.3, 0.72, 0.92],
    [0, 1, 1, 0],
  );

  const y = useTransform(
    scrollYProgress,
    [0.08, 0.3, 0.72, 0.92],
    [50, 0, 0, -50],
  );

  return (
    <div ref={ref} className={`flex items-center ${ITEM_MIN_H}`}>
      <motion.div
        style={reduceMotion ? undefined : { opacity, y }}
        className="w-full"
      >
        <p className="text-sm font-semibold text-accent-dark">{reason.tag}</p>

        <h3 className="mt-3 font-display text-4xl font-semibold leading-[1.05] text-primary xl:text-[2.9rem]">
          {reason.title}
        </h3>

        <p className="mt-5 max-w-xl text-base leading-7 text-primary/65 xl:text-lg xl:leading-8">
          {reason.desc}
        </p>

        <motion.ul
          variants={listVariants}
          initial="hidden"
          whileInView="show"
          viewport={{
            margin: "-35% 0px -35% 0px",
          }}
          className="mt-8 space-y-3.5"
        >
          {reason.points.map((point) => (
            <motion.li
              key={point}
              variants={itemVariants}
              className="flex items-center gap-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-dark">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>

              <span className="text-base font-medium text-primary">
                {point}
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </div>
  );
}

/* =========================================================
   DESKTOP STORY
========================================================= */

function DesktopStory({ reasons }: { reasons: Reason[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);

  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setActive(0);
  }, [reasons]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 30%", "end 70%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  const current = reasons[active];

  if (!current) return null;

  return (
    <div className="grid grid-cols-2 items-start gap-12 xl:gap-20">
      {/* LEFT — FIXED IMAGE */}

      <div className="sticky top-24">
        <div
          className={`relative w-full overflow-hidden rounded-[2rem] bg-primary shadow-[0_30px_80px_rgba(39,40,60,0.2)] ${STAGE_H}`}
        >
          {reasons.map((reason, index) => {
            const isActive = index === active;

            return (
              <motion.div
                key={reason.id}
                aria-hidden={!isActive}
                initial={false}
                animate={{
                  opacity: isActive ? 1 : 0,
                  scale: isActive ? 1 : 1.06,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.8,
                  ease: EASE,
                }}
                className="absolute inset-0"
              >
                <Photo
                  reason={reason}
                  priority={index === 0}
                  sizes="(min-width: 1280px) 50vw, 48vw"
                />
              </motion.div>
            );
          })}

          {/* Caption */}

          <div className="absolute inset-x-0 bottom-0 z-10 p-8 xl:p-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{
                  opacity: 0,
                  y: 16,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                  ease: EASE,
                }}
              >
                <p className="text-sm font-medium text-white/70">
                  {current.tag}
                </p>

                <p className="mt-1 font-display text-3xl font-semibold text-white">
                  {current.title}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Counter */}

          <div className="absolute right-6 top-6 z-20 rounded-full border border-white/15 bg-black/25 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md">
            {active + 1}

            <span className="mx-1.5 text-white/40">/</span>

            <span className="text-white/60">{reasons.length}</span>
          </div>

          {/* Overall progress */}

          <div className="absolute inset-x-0 bottom-0 z-20 h-1 bg-white/15">
            <motion.div
              style={{
                scaleX: smooth,
                transformOrigin: "left",
              }}
              className="h-full bg-accent"
            />
          </div>
        </div>
      </div>

      {/* RIGHT — SCROLLING CONTENT */}

      <div ref={trackRef} className="pt-0">
        {reasons.map((reason, index) => (
          <StoryItem
            key={reason.id}
            reason={reason}
            index={index}
            onActive={setActive}
          />
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   MOBILE / TABLET — STACKED CARDS
========================================================= */

function MobileStory({ reasons }: { reasons: Reason[] }) {
  return (
    <div className="space-y-6 sm:space-y-8">
      {reasons.map((reason, index) => (
        <motion.article
          key={reason.id}
          initial={{
            opacity: 0,
            y: 32,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            margin: "-60px",
          }}
          transition={{
            duration: 0.75,
            ease: EASE,
          }}
          className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_18px_50px_rgba(39,40,60,0.1)] ring-1 ring-primary/5"
        >
          {/* Image */}

          <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/8]">
            <Photo
              reason={reason}
              sizes="(min-width: 640px) 90vw, 100vw"
              priority={index === 0}
            />

            <div className="absolute bottom-4 left-4 right-4 z-10 sm:bottom-6 sm:left-6">
              <p className="text-xs font-medium text-white/70">{reason.tag}</p>

              <p className="mt-0.5 truncate font-display text-xl font-semibold text-white sm:text-2xl">
                {reason.title}
              </p>
            </div>
          </div>

          {/* Card Content */}

          <div className="p-6 sm:p-8">
            <p className="text-base leading-7 text-primary/70 sm:text-lg sm:leading-8">
              {reason.desc}
            </p>

            <ul className="mt-6 space-y-3">
              {reason.points.map((point) => (
                <li key={point} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-dark">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>

                  <span className="text-sm font-medium text-primary sm:text-base">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </motion.article>
      ))}
    </div>
  );
}

/* =========================================================
   MAIN DONATION WHY SECTION
========================================================= */

export function DonationWhy() {
  const { reasons, loading, error } = useDonationWhy();

  return (
    /*
      Do NOT add overflow-hidden to this Section or its parents.
      It can break position: sticky.
    */

    <Section className="relative bg-[#f8f9fa] py-14 sm:py-16 lg:py-20">
      {/* Decorative background */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-48 top-20 h-96 w-96 rounded-full bg-accent/10 blur-[120px]" />

        <div className="absolute -right-48 top-[45%] h-96 w-96 rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <Container className="relative z-10">
        {/* Static Header */}

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: 0.75,
            ease: EASE,
          }}
          className="max-w-4xl"
        >
          <Badge>Why Donate?</Badge>

          <h2 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-primary sm:text-5xl lg:text-6xl">
            100% of your gift{" "}
            <span className="text-accent-dark">funds the mission.</span>
          </h2>

          <div className="mt-6 sm:mt-8">
            <ScrollStatement />
          </div>
        </motion.div>
      </Container>

      <Container className="relative z-10">
        <div className="mt-10 sm:mt-12 lg:mt-10">
          {/* Loading State */}

          {loading && (
            <div className="flex min-h-64 items-center justify-center">
              <p className="text-primary/60">Loading donation information...</p>
            </div>
          )}

          {/* Error State */}

          {!loading && error && (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {/* Empty State */}

          {!loading && !error && reasons.length === 0 && (
            <div className="flex min-h-64 items-center justify-center">
              <p className="text-primary/60">
                No donation information available at the moment.
              </p>
            </div>
          )}

          {/* Dynamic Donation Cards */}

          {!loading && !error && reasons.length > 0 && (
            <>
              {/* Desktop */}

              <div className="hidden lg:block">
                <DesktopStory reasons={reasons} />
              </div>

              {/* Mobile / Tablet */}

              <div className="lg:hidden">
                <MobileStory reasons={reasons} />
              </div>
            </>
          )}
        </div>

        {/* Static 100% Band */}

        <motion.div
          initial={{
            opacity: 0,
            y: 35,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            margin: "-80px",
          }}
          transition={{
            duration: 0.8,
            ease: EASE,
          }}
          className="relative mt-10 overflow-hidden rounded-[1.75rem] bg-primary px-6 py-9 shadow-[0_20px_60px_rgba(39,40,60,0.14)] sm:px-10 sm:py-11 lg:mt-6 lg:px-14 lg:py-12"
        >
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: GRID_BG,
              backgroundSize: "44px 44px",
            }}
          />

          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-[100px]" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
            <div className="font-display text-6xl font-semibold leading-none text-accent sm:text-7xl lg:text-8xl">
              <CountUp to={100} />
            </div>

            <p className="max-w-2xl text-sm leading-6 text-white/70 sm:text-base sm:leading-7 lg:text-lg">
              of every contribution goes directly toward education, technology
              and community programmes.
            </p>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}
