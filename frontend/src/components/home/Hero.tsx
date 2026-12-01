"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  useSpring,
  type Variants,
} from "framer-motion";
import { ChevronRight, Compass } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";
import { DEFAULT_HERO, type HeroContent } from "@/lib/api/banner";

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

const HERO_GRADIENT =
  "bg-gradient-to-b from-[#2F4B9B] via-[#4C68BD] via-[62%] to-[#E9EEFB]";

const LINE_1 = "Building a Future";
const LINE_2 = "Through Technology.";
const SPEED = 55;
const START = 250;
const LINE_2_START = START + LINE_1.length * SPEED + 250;

const BAR_TITLE = "Discover our programs and find your path.";
const BAR_TEXT =
  "See how Bato Foundation is creating real opportunities for communities across Nepal.";
const BAR_CTA = "Explore Programs";
const BAR_HREF = "/programs";

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.28 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
};

/* ------------------------------------------------------------------ */
/* Typewriter                                                          */
/* ------------------------------------------------------------------ */

function Typewriter({
  text,
  speed = 52,
  delay = 350,
  keepCaret = false,
  className,
}: {
  text: string;
  speed?: number;
  delay?: number;
  keepCaret?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<"wait" | "typing" | "done">("wait");
  const [caretHidden, setCaretHidden] = useState(false);

  useEffect(() => {
    if (reduce) {
      setCount(text.length);
      setPhase("done");
      setCaretHidden(true);
      return;
    }

    setCount(0);
    setPhase("wait");
    setCaretHidden(false);

    let interval: ReturnType<typeof setInterval> | undefined;
    let hide: ReturnType<typeof setTimeout> | undefined;

    const start = setTimeout(() => {
      setPhase("typing");
      let i = 0;
      interval = setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) {
          if (interval) clearInterval(interval);
          setPhase("done");
          hide = setTimeout(() => setCaretHidden(true), 2200);
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
      if (hide) clearTimeout(hide);
    };
  }, [text, speed, delay, reduce]);

  const showCaret =
    !reduce &&
    (phase === "typing" || (phase === "done" && keepCaret && !caretHidden));

  return (
    <span aria-hidden="true" className={cn("block select-none", className)}>
      {text.slice(0, count)}
      {showCaret && (
        <span className="relative inline-block w-0 align-baseline">
          <motion.span
            animate={{ opacity: [1, 0.15] }}
            transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-[0.8em] left-[0.06em] h-[0.84em] w-[3px] rounded-full bg-white"
          />
        </span>
      )}
      <span className="invisible">{text.slice(count)}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

interface HeroProps {
  content?: HeroContent;
}

export function Hero({ content = DEFAULT_HERO }: HeroProps) {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const photoY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const smoothY = useSpring(photoY, { stiffness: 100, damping: 30 });

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Hero banner"
      className={cn(
        "relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden pt-[104px] md:pt-[112px]",
        HERO_GRADIENT,
      )}
    >
      {/* One soft light, bottom right, behind the photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-20 -z-10 h-[400px] w-[400px] rounded-full bg-white/20 blur-[90px] sm:h-[520px] sm:w-[520px]"
      />

      {/* ====================== MAIN HERO ====================== */}
      <Container className="relative grid flex-1 grid-rows-[1fr_auto] items-stretch lg:grid-cols-[0.88fr_1.12fr] lg:grid-rows-1">
        {/* LEFT: text */}
        <motion.div
          className="relative z-10 flex flex-col justify-center pb-6 pt-6 lg:pb-16 lg:pr-6 lg:pt-8"
          variants={container}
          initial={reduce ? false : "hidden"}
          animate="show"
        >
          <motion.h1
            variants={item}
            className="max-w-[36rem] text-balance font-display text-[2.5rem] font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem] xl:text-[3.85rem]"
          >
            <span className="sr-only">{`${LINE_1} ${LINE_2}`}</span>
            <Typewriter text={LINE_1} speed={SPEED} delay={START} />
            <Typewriter
              text={LINE_2}
              speed={SPEED}
              delay={LINE_2_START}
              keepCaret
            />
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-[28rem] text-base leading-7 text-white/85 sm:text-[1.0625rem] sm:leading-[1.75]"
          >
            {content.description}
          </motion.p>

          <motion.div
            variants={item}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
          >
            <Link
              href={content.primaryButton.href}
              className="group inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-md bg-accent px-6 text-sm font-bold text-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary sm:w-auto"
            >
              {content.primaryButton.label}
              <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>

            <Link
              href={content.secondaryButton.href}
              className="group inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-md bg-primary-dark px-6 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary sm:w-auto"
            >
              {content.secondaryButton.label}
              <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </motion.div>

        {/* RIGHT: big image standing on the bar */}
        <div className="relative h-[380px] sm:h-[500px] lg:static lg:h-auto">
          <motion.div
            style={{ y: reduce ? 0 : smoothY }}
            className="absolute inset-0 lg:-top-8 lg:left-auto lg:-right-12 lg:w-[70%] xl:-right-28 xl:w-[74%] 2xl:-right-44 2xl:w-[76%]"
          >
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.25, ease: EASE }}
            >
              <SmartImage
                src={content.image}
                alt={content.imageAlt || "Students learning with technology"}
                fill
                priority
                sizes="(min-width: 1280px) 74vw, (min-width: 1024px) 70vw, 100vw"
                className="select-none object-contain object-bottom lg:object-right-bottom"
              />
            </motion.div>
          </motion.div>
        </div>
      </Container>

      {/* ====================== PROGRAMS BAR ====================== */}
      <div className="relative z-20 w-full bg-accent">
        <Container>
          <div className="mx-auto flex max-w-[70rem] flex-col items-start gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="flex items-center gap-4">
              <Compass
                aria-hidden="true"
                className="hidden h-7 w-7 shrink-0 text-primary sm:block"
              />
              <div className="text-primary">
                <p className="text-[17px] font-bold leading-snug sm:text-[19px]">
                  {BAR_TITLE}
                </p>
                <p className="mt-0.5 text-sm leading-snug sm:text-base">
                  {BAR_TEXT}
                </p>
              </div>
            </div>

            <Link
              href={BAR_HREF}
              className="group inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border-2 border-primary bg-transparent px-5 text-sm font-bold text-primary transition-all duration-300 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-accent"
            >
              {BAR_CTA}
              <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Container>
      </div>
    </section>
  );
}
