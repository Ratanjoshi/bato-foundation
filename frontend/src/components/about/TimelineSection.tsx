"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { RotateCw } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { getTimeline, type TimelineItem } from "@/services/timeline-service";

const ease = [0.22, 1, 0.36, 1] as const;

/* -------------------------------------------------------------------------- */
/* Backend Image Configuration                                               */
/* -------------------------------------------------------------------------- */

const BACKEND_ORIGIN = (
  process.env.NEXT_PUBLIC_IMAGE_BASE_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:8080"
).replace(/\/+$/, "");

/* -------------------------------------------------------------------------- */
/* Image URL Helper                                                           */
/* -------------------------------------------------------------------------- */

function getTimelineImageSrc(image: string): string {
  if (!image) return "";

  // Keep frontend public-folder images unchanged.
  if (image.startsWith("/images/")) {
    return image;
  }

  // Handle absolute image URLs.
  if (image.startsWith("http://") || image.startsWith("https://")) {
    try {
      const url = new URL(image);

      // Replace localhost with the configured backend origin.
      if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
        return `${BACKEND_ORIGIN}${url.pathname}${url.search}`;
      }

      return image;
    } catch {
      return "";
    }
  }

  // Handle relative backend-uploaded image paths.
  return `${BACKEND_ORIGIN}/${image.replace(/^\/+/, "")}`;
}

/* -------------------------------------------------------------------------- */
/* Reusable State Components                                                  */
/* -------------------------------------------------------------------------- */

function StatePanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[240px] w-full max-w-xl flex-col items-center justify-center gap-4 rounded-3xl bg-white p-8 text-center shadow-[0_24px_60px_-30px_rgba(39,40,60,0.25)]">
      {children}
    </div>
  );
}

function TimelineSkeleton() {
  return (
    <div className="space-y-16" aria-hidden="true">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="grid animate-pulse gap-8 pl-12 lg:grid-cols-2 lg:gap-24 lg:pl-0"
        >
          <div className="aspect-[4/3] rounded-3xl bg-primary/10" />

          <div className="space-y-4 self-center">
            <div className="h-14 w-32 rounded bg-primary/10" />
            <div className="h-6 w-2/3 rounded bg-primary/10" />
            <div className="h-4 w-full rounded bg-primary/5" />
            <div className="h-4 w-4/5 rounded bg-primary/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Timeline Entry                                                             */
/* -------------------------------------------------------------------------- */

type EntryProps = {
  item: TimelineItem;
  index: number;
  isActive: boolean;
  isPassed: boolean;
  reduceMotion: boolean;
  onEnter: () => void;
};

function TimelineEntry({
  item,
  index,
  isActive,
  isPassed,
  reduceMotion,
  onEnter,
}: EntryProps) {
  const ref = useRef<HTMLLIElement>(null);

  // Even entries: image left / text right. Odd entries: mirrored.
  const imageLeft = index % 2 === 0;
  const imageCol = imageLeft ? "lg:col-start-1" : "lg:col-start-2";
  const textCol = imageLeft ? "lg:col-start-2" : "lg:col-start-1";

  // Per-entry scroll progress drives image motion.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Frame drifts up slightly; photo inside moves in the opposite direction.
  const frameY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [32, -32],
  );

  const photoY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? ["0%", "0%"] : ["-7%", "7%"],
  );

  return (
    <motion.li
      ref={ref}
      className="relative grid gap-8 pl-12 sm:pl-16 lg:grid-cols-2 lg:gap-x-28 lg:pl-0"
      onViewportEnter={onEnter}
      viewport={{ margin: "-45% 0px -45% 0px" }}
    >
      {/* Marker on the spine */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1 z-10 grid h-8 w-8 place-items-center rounded-full border-2 bg-white ring-[6px] ring-muted transition-all duration-500 lg:left-1/2 lg:top-10 lg:-translate-x-1/2 ${
          isPassed ? "border-accent" : "border-primary/15"
        } ${isActive ? "scale-110" : ""}`}
      >
        <span
          className={`h-2.5 w-2.5 rounded-full transition-colors duration-500 ${
            isPassed ? "bg-accent" : "bg-primary/15"
          }`}
        />
      </span>

      {/* Timeline image */}
      {item.image && (
        <motion.div
          style={{ y: frameY }}
          className={`${imageCol} lg:row-start-1`}
        >
          <motion.div
            initial={
              reduceMotion ? false : { opacity: 0, x: imageLeft ? -56 : 56 }
            }
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: reduceMotion ? 0 : 0.9,
              ease,
            }}
            className="group relative isolate"
          >
            {/* Offset backdrop */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 -z-10 rounded-[1.75rem] bg-primary/10 transition-transform duration-500 ease-out ${
                imageLeft
                  ? "translate-x-3 translate-y-3 group-hover:translate-x-4 group-hover:translate-y-4"
                  : "-translate-x-3 translate-y-3 group-hover:-translate-x-4 group-hover:translate-y-4"
              }`}
            />

            {/* White frame */}
            <div className="rounded-[1.75rem] bg-white p-2 shadow-[0_30px_70px_-30px_rgba(39,40,60,0.3)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] bg-primary/10">
                <motion.div
                  style={{ y: photoY }}
                  className="absolute inset-x-0 -top-[10%] h-[120%]"
                >
                  <Image
                    src={getTimelineImageSrc(item.image)}
                    alt={item.title}
                    fill
                    sizes="(min-width: 1024px) 42vw, (min-width: 640px) 80vw, 100vw"
                    className="object-cover transition duration-700 ease-out group-hover:scale-105"
                    priority={index === 0}
                    unoptimized
                  />
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Timeline story */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: imageLeft ? 40 : -40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{
          duration: reduceMotion ? 0 : 0.9,
          delay: 0.12,
          ease,
        }}
        className={`${textCol} lg:row-start-1 lg:self-center`}
      >
        <p
          className={`font-display text-6xl font-semibold leading-none tracking-tight transition-colors duration-500 sm:text-7xl lg:text-8xl ${
            isActive ? "text-primary" : "text-primary/20"
          }`}
        >
          {item.year}
        </p>

        <div
          aria-hidden="true"
          className={`mt-6 h-0.5 rounded-full bg-accent transition-all duration-700 ${
            isActive ? "w-16" : "w-8"
          }`}
        />

        <h3 className="mt-6 font-display text-2xl font-semibold leading-snug text-primary sm:text-3xl">
          {item.title}
        </h3>

        <p className="mt-4 max-w-xl text-base leading-7 text-primary/70 sm:text-lg sm:leading-8">
          {item.description}
        </p>
      </motion.div>
    </motion.li>
  );
}

/* -------------------------------------------------------------------------- */
/* Timeline Section                                                           */
/* -------------------------------------------------------------------------- */

export function TimelineSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const listWrapRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Fetch timeline data from the backend.
  useEffect(() => {
    let isMounted = true;

    async function fetchTimeline() {
      try {
        setLoading(true);
        setError(null);

        const data = await getTimeline();

        if (isMounted) {
          setTimelineItems(data);
          setActive(0);
        }
      } catch (err) {
        console.error("Timeline API error:", err);

        if (isMounted) {
          setError("Unable to load our journey. Please try again later.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTimeline();

    return () => {
      isMounted = false;
    };
  }, [attempt]);

  // Scroll-linked fill for the timeline spine.
  const { scrollYProgress } = useScroll({
    target: listWrapRef,
    offset: ["start 70%", "end 60%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    restDelta: 0.001,
  });

  const lineScale = reduceMotion ? scrollYProgress : smooth;

  const hasItems = !loading && !error && timelineItems.length > 0;

  return (
    <Section className="relative isolate overflow-hidden bg-muted py-24 text-primary md:py-32">
      <Container>
        {/* Header */}
        <motion.header
          className="mx-auto max-w-2xl text-center"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease }}
        >
          <Badge>Our journey</Badge>

          <h2 className="mt-5 font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:mt-6 sm:text-4xl lg:text-5xl">
            BATO Foundation
            <span className="mt-2 block text-primary/50">
              through the years.
            </span>
          </h2>
        </motion.header>

        {/* Timeline */}
        <div ref={listWrapRef} className="relative mt-16 lg:mt-24">
          {loading && <TimelineSkeleton />}

          {!loading && error && (
            <StatePanel>
              <p className="text-sm text-primary/70">{error}</p>

              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                Try again
              </button>
            </StatePanel>
          )}

          {!loading && !error && timelineItems.length === 0 && (
            <StatePanel>
              <p className="text-sm text-primary/70">
                Our journey timeline will be available soon.
              </p>
            </StatePanel>
          )}

          {hasItems && (
            <>
              {/* Track */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-[15px] top-0 w-px bg-primary/15 lg:left-1/2"
              />

              {/* Scroll-filled line */}
              <motion.div
                aria-hidden="true"
                className="absolute bottom-0 left-[15px] top-0 w-0.5 origin-top bg-accent lg:left-1/2 lg:-translate-x-1/2"
                style={{ scaleY: lineScale }}
              />

              <ol
                aria-label="BATO Foundation milestones"
                className="space-y-20 sm:space-y-24 lg:space-y-36"
              >
                {timelineItems.map((item, index) => (
                  <TimelineEntry
                    key={item.id}
                    item={item}
                    index={index}
                    isActive={index === active}
                    isPassed={index <= active}
                    reduceMotion={reduceMotion}
                    onEnter={() => setActive(index)}
                  />
                ))}
              </ol>
            </>
          )}
        </div>
      </Container>
    </Section>
  );
}
