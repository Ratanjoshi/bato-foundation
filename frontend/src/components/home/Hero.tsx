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

/* -------------------------------------------------------
   ANIMATION CONFIG
------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.2,
    },
  },
};

const item: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: EASE,
    },
  },
};

/* -------------------------------------------------------
   HERO COMPONENT
------------------------------------------------------- */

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

  // Background parallax
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);

  const smoothBgY = useSpring(bgY, {
    stiffness: 80,
    damping: 30,
  });

  // Scroll indicator fade
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Hero banner"
      className="relative isolate flex min-h-[90svh] w-full items-center overflow-hidden bg-neutral-900 md:min-h-[100svh]"
    >
      {/* Background image */}
      <motion.div
        aria-hidden="true"
        style={{
          y: reduce ? 0 : smoothBgY,
        }}
        className="absolute inset-0 -z-20 scale-105"
      >
        <SmartImage
          src={content.image}
          alt={content.imageAlt}
          fill
          priority
          sizes="100vw"
          className="select-none object-cover object-center"
        />
      </motion.div>

      {/* Subtle gradient behind the text only */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/30 to-transparent"
      />

      {/* Soft bottom gradient for a natural transition */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-black/25 to-transparent"
      />

      {/* Hero content */}
      <motion.div
        className="relative z-10 mx-auto w-full max-w-7xl px-6 py-32 sm:px-8 md:py-40 lg:px-12"
        variants={container}
        initial={reduce ? false : "hidden"}
        animate="show"
      >
        <div className="max-w-3xl text-left">
          {/* Eyebrow */}
          <motion.p
            variants={item}
            className="mb-6 flex items-center gap-3 font-sans text-sm font-bold uppercase tracking-[0.2em] text-[#ec8a2c] sm:text-base"
          >
            <span className="h-[2px] w-10 rounded-full bg-[#ec8a2c]" />
            Bato Foundation
          </motion.p>

          {/* Dynamic heading */}
          <motion.h1
            variants={item}
            className={cn(
              "max-w-3xl font-display text-[2.7rem] font-semibold leading-[1.08] tracking-tight text-white",
              "sm:text-5xl md:text-6xl lg:text-[4.5rem] xl:text-[5rem]",
              "[text-shadow:0_2px_20px_rgba(0,0,0,0.2)]",
            )}
          >
            {content.headingTop && (
              <>
                {content.headingTop}
                <br />
              </>
            )}

            <span className="text-[#ec8a2c]">{content.headingBottom}</span>
          </motion.h1>

          {/* Dynamic description */}
          <motion.p
            variants={item}
            className="mt-7 max-w-[40rem] text-base leading-8 text-white/90 sm:text-lg"
          >
            {content.description}
          </motion.p>

          {/* CTA buttons */}
          {(content.primaryButton || content.secondaryButton) && (
            <motion.div
              variants={item}
              className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center"
            >
              {/* Primary button */}
              {content.primaryButton && (
                <Link
                  href={content.primaryButton.href}
                  className={cn(
                    "inline-flex h-14 items-center justify-center px-9",
                    "rounded-md bg-[#ec8a2c] text-sm font-bold tracking-wide text-white",
                    "shadow-lg shadow-black/15",
                    "transition-all duration-300 hover:-translate-y-1 hover:bg-[#d9771f] hover:shadow-xl",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ec8a2c] focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                  )}
                >
                  {content.primaryButton.label}
                </Link>
              )}

              {/* Secondary button */}
              {content.secondaryButton && (
                <Link
                  href={content.secondaryButton.href}
                  className={cn(
                    "inline-flex h-14 items-center justify-center px-9",
                    "rounded-md border border-white/70 bg-white/5 text-sm font-bold tracking-wide text-white backdrop-blur-sm",
                    "transition-all duration-300 hover:-translate-y-1 hover:border-[#ec8a2c] hover:bg-[#ec8a2c] hover:text-white",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                  )}
                >
                  {content.secondaryButton.label}
                </Link>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Scroll hint */}
      <motion.div
        aria-hidden="true"
        className="absolute bottom-8 left-6 sm:left-8 lg:left-12"
        style={{
          opacity: scrollOpacity,
        }}
      >
        <motion.div
          animate={reduce ? {} : { y: [0, 6, 0] }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="flex h-9 w-5 items-start justify-center rounded-full border border-white/60 p-1.5"
        >
          <div className="h-1.5 w-1 rounded-full bg-white" />
        </motion.div>
      </motion.div>
    </section>
  );
}
