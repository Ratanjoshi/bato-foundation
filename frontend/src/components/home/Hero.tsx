"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  useSpring,
  type Variants,
} from "framer-motion";

import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";
import { DEFAULT_HERO, type HeroContent } from "@/lib/api/banner";

/* ------------------------------------------------------------------ */
/* Animation config                                                    */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.14, delayChildren: 0.3 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE },
  },
};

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

  /* Subtle parallax on background image */
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const smoothBgY = useSpring(bgY, {
    stiffness: 80,
    damping: 30,
  });

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Hero banner"
      className="relative isolate flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden"
    >
      {/* Background image with parallax */}
      <motion.div
        aria-hidden="true"
        style={{ y: reduce ? 0 : smoothBgY }}
        className="absolute inset-0 -z-20 scale-110"
      >
        <SmartImage
          src={content.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="select-none object-cover object-center"
        />
      </motion.div>

      {/* Dark gradient overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-black/60 via-black/35 to-black/70"
      />

      {/* Centre content */}
      <motion.div
        className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center md:py-32"
        variants={container}
        initial={reduce ? false : "hidden"}
        animate="show"
      >
        {/* Eyebrow label */}
        <motion.p
          variants={item}
          className="mb-6 font-sans text-base font-bold tracking-[0.18em] text-[#ec8a2c] uppercase sm:text-lg md:text-xl"
        >
          Bato Foundation
        </motion.p>

        {/* Main headline */}
        <motion.h1
          variants={item}
          className={cn(
            "font-display text-[2.75rem] font-semibold italic leading-[1.08] tracking-tight text-white",
            "sm:text-[3.5rem] lg:text-[4.5rem] xl:text-[5rem]",
          )}
        >
          Building a Future
          <br />
          Through Technology.
        </motion.h1>

        {/* Description */}
        <motion.p
          variants={item}
          className="mt-7 max-w-[42rem] text-base leading-7 text-white/85 sm:text-[1.0625rem] sm:leading-[1.8]"
        >
          {content.description}
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          variants={item}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-4"
        >
          {/* Primary — Orange Support Our Mission button */}
          <Link
            href={content.primaryButton.href}
            className={cn(
              "inline-flex h-14 items-center justify-center gap-2 px-9",
              "rounded-md bg-[#ec8a2c] text-sm font-bold tracking-wide text-white",
              "shadow-lg shadow-[#ec8a2c]/20",
              "transition-all duration-300 hover:-translate-y-1 hover:bg-[#d9771f] hover:shadow-xl hover:shadow-[#ec8a2c]/30",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ec8a2c] focus-visible:ring-offset-2 focus-visible:ring-offset-black/40",
            )}
          >
            {content.primaryButton.label}
          </Link>

          {/* Secondary — outlined white */}
          <Link
            href={content.secondaryButton.href}
            className={cn(
              "inline-flex h-14 items-center justify-center gap-2 px-9",
              "rounded-md border border-white/70 bg-transparent text-sm font-bold tracking-wide text-white",
              "transition-all duration-300 hover:-translate-y-1 hover:border-[#ec8a2c] hover:bg-[#ec8a2c]/10",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40",
            )}
          >
            {content.secondaryButton.label}
          </Link>
        </motion.div>
      </motion.div>

      {/* Scroll hint */}
      <motion.div
        aria-hidden="true"
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        style={{
          opacity: useTransform(scrollYProgress, [0, 0.15], [1, 0]),
        }}
      >
        <motion.div
          animate={reduce ? {} : { y: [0, 6, 0] }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="flex h-9 w-5 items-start justify-center rounded-full border border-white/40 p-1.5"
        >
          <div className="h-1.5 w-1 rounded-full bg-white/70" />
        </motion.div>
      </motion.div>
    </section>
  );
}
