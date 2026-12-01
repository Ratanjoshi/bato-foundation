"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useInView, useReducedMotion } from "framer-motion";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Settings                                                           */
/* ------------------------------------------------------------------ */
const AUTOPLAY_MS = 6000;

export type MissionActionTopic = "donate" | "campaign" | "volunteer";

interface ActionItem {
  id: MissionActionTopic;
  step: string;
  tag: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  image: string;
  alt: string;
}

// Images: change these paths to your own files in /public/images/
const ACTIONS: ActionItem[] = [
  {
    id: "donate",
    step: "01",
    tag: "Direct Impact",
    title: "Fund learning kits",
    description:
      "Equip classrooms across Nepal with coding tools, robotics kits, and hands-on STEM materials.",
    cta: "Donate now",
    href: "/donate",
    image: "/images/why/volunteer your skill.jpg",
    alt: "Students building robotics projects together in a classroom",
  },
  {
    id: "campaign",
    step: "02",
    tag: "Community",
    title: "Start a tech drive",
    description:
      "Bring your friends, classmates, or team together to fund hardware and workshops for local schools.",
    cta: "Start a campaign",
    href: "/contact?topic=campaign",
    image: "/images/why/start a tech drive.jpg",
    alt: "Community members packing laptops and STEM workbooks for a school tech drive",
  },
  {
    id: "volunteer",
    step: "03",
    tag: "Mentorship",
    title: "Volunteer your skills",
    description:
      "Mentor students, lead coding or AI sessions, and support teachers growing tech confidence.",
    cta: "Join as volunteer",
    href: "/contact?topic=volunteer",
    image: "/images/why/learning-kits.jpg",
    alt: "Mentor guiding students during a hands-on coding session",
  },
];

const TOTAL = String(ACTIONS.length).padStart(2, "0");

/* Text in the open panel appears one piece at a time.
   rvClass = the fade-and-rise, rvStyle = how late each piece starts. */
const rvClass = (on: boolean) =>
  cn(
    "transition-all duration-500 ease-out",
    on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
  );
const rvStyle = (on: boolean, ms: number) => ({
  transitionDelay: on ? `${ms}ms` : "0ms",
});

interface MissionCTAProps {
  // Optional: if you pass this (for example to open a modal), the buttons
  // call it instead of navigating. Without it, they are normal links.
  onSelectAction?: (topic: MissionActionTopic) => void;
}

export function MissionCTA({ onSelectAction }: MissionCTAProps = {}) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { margin: "-15% 0px" });
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    return () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    };
  }, []);

  // Auto change runs until the visitor clicks something themselves
  const autoOn = auto && !reduce;
  const paused = hover || !inView;

  const goNext = () => setActive((a) => (a + 1) % ACTIONS.length);

  // Click or tap: pick a panel and stop auto change for good
  const choose = (i: number) => {
    setActive(i);
    setAuto(false);
  };

  // Hover: open after a short delay, so panels don't flicker
  // while the mouse moves across them
  const hoverOpen = (i: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActive(i), 120);
  };
  const hoverCancel = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  };

  return (
    <Section
      id="get-involved"
      className="relative overflow-hidden bg-[#F3F6FC] py-20 md:py-28"
    >
      {/* Progress animation for the active step */}
      <style>{`
        @keyframes bato-cta-progress {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        .bato-cta-progress {
          animation: bato-cta-progress ${AUTOPLAY_MS}ms linear forwards;
        }
      `}</style>

      {/* Soft light atmosphere */}
      <div className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-primary/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[460px] w-[460px] rounded-full bg-accent/15 blur-[120px]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(26,39,71,0.07) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <Container className="relative">
        {/* Heading text */}
        <div className="grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-14">
          <Reveal className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-accent-dark">
              <span className="h-0.5 w-8 rounded-full bg-accent" />
              Be Part of BATO
            </span>

            <h2
              id="mission-cta-heading"
              className="mt-5 max-w-2xl text-balance font-display text-[2rem] font-semibold leading-[1.12] tracking-tight text-primary sm:text-4xl lg:text-[3.1rem]"
            >
              Together, We Can Open Doors to{" "}
              <span className="text-accent-dark">Technology.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-5">
            <p className="max-w-md text-base leading-[1.8] text-primary/65 [text-wrap:pretty] md:text-[1.0625rem] lg:border-l-2 lg:border-accent lg:pl-6">
              Every student deserves the opportunity to learn, create, and shape
              the future. Be part of bringing technology education within reach
              of communities across Nepal.
            </p>
          </Reveal>
        </div>

        {/* Panels */}
        <Reveal>
          <div
            ref={wrapRef}
            className="mt-12 md:mt-14"
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => {
              setHover(false);
              hoverCancel();
            }}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:gap-4">
              {ACTIONS.map((item, i) => {
                const isActive = i === active;

                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => hoverOpen(i)}
                    onMouseLeave={hoverCancel}
                    onFocusCapture={() => setActive(i)}
                    onClick={() => choose(i)}
                    className={cn(
                      "relative cursor-pointer overflow-hidden rounded-3xl bg-primary-dark text-white shadow-lg transition-[height,flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:h-[580px]",
                      isActive
                        ? "h-[500px] sm:h-[530px] lg:flex-[3.4_1_0%]"
                        : "h-[96px] lg:flex-[1_1_0%]",
                    )}
                  >
                    {/* Photo */}
                    <SmartImage
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className={cn(
                        "object-cover transition-transform duration-[1400ms] ease-out",
                        isActive ? "scale-100" : "scale-110",
                      )}
                    />

                    {/* Shade: covers only the text area, so the top of the
                        photo stays bright and the text stays easy to read */}
                    <div className="absolute inset-x-0 bottom-0 h-[82%] bg-gradient-to-t from-primary-dark via-primary-dark/70 to-transparent" />
                    <div
                      className={cn(
                        "absolute inset-0 bg-primary-dark/50 transition-opacity duration-700",
                        isActive ? "opacity-0" : "opacity-100",
                      )}
                    />

                    {/* Closed state: number + title (vertical on desktop) */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-0 flex items-center gap-4 px-6 transition-opacity duration-500 lg:flex-col lg:items-start lg:justify-between lg:p-7",
                        isActive
                          ? "pointer-events-none opacity-0"
                          : "opacity-100 delay-300",
                      )}
                    >
                      <span className="font-display text-sm font-semibold tabular-nums text-accent">
                        {item.step}
                      </span>

                      <span className="flex min-w-0 flex-col gap-0.5 lg:contents">
                        <span className="truncate font-display text-lg font-semibold leading-tight text-white lg:rotate-180 lg:overflow-visible lg:text-xl lg:tracking-wide lg:[writing-mode:vertical-rl]">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55 lg:hidden">
                          {item.tag}
                        </span>
                      </span>

                      <span className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 lg:hidden">
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </div>

                    {/* Open state: big faded step number */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-6 top-5 font-display text-5xl font-bold tabular-nums text-white/20 transition-opacity duration-500 sm:left-8 sm:top-6 sm:text-6xl lg:left-7 lg:top-6",
                        isActive ? "opacity-100 delay-300" : "opacity-0",
                      )}
                    >
                      {item.step}
                    </span>

                    {/* Open state: text (fixed width on desktop so lines do
                        not re-wrap while the panel is growing) */}
                    <div
                      className={cn(
                        "absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:w-[540px] lg:p-9",
                        !isActive && "pointer-events-none",
                      )}
                    >
                      {/* Tag row */}
                      <div
                        className={cn(
                          "flex items-center gap-3",
                          rvClass(isActive),
                        )}
                        style={rvStyle(isActive, 350)}
                      >
                        <span className="rounded-full bg-accent px-3.5 py-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.16em] text-primary sm:text-[11px]">
                          {item.tag}
                        </span>
                        <span className="text-[11px] font-semibold tabular-nums tracking-[0.14em] text-white/55">
                          {item.step} / {TOTAL}
                        </span>
                      </div>

                      {/* Yellow rule that draws in */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-5 block h-0.5 w-12 origin-left rounded-full bg-accent transition-transform duration-700 ease-out",
                          isActive ? "scale-x-100" : "scale-x-0",
                        )}
                        style={rvStyle(isActive, 450)}
                      />

                      {/* Title */}
                      <h3
                        className={cn(
                          "mt-4 text-balance font-display text-[1.75rem] font-semibold leading-[1.12] tracking-tight [text-shadow:0_2px_18px_rgba(8,14,32,0.45)] sm:text-[2rem] lg:text-[2.6rem]",
                          rvClass(isActive),
                        )}
                        style={rvStyle(isActive, 520)}
                      >
                        {item.title}
                      </h3>

                      {/* Description */}
                      <p
                        className={cn(
                          "mt-3.5 max-w-[34rem] text-[0.9375rem] leading-[1.75] text-white/85 [text-wrap:pretty] sm:text-base sm:leading-[1.8]",
                          rvClass(isActive),
                        )}
                        style={rvStyle(isActive, 620)}
                      >
                        {item.description}
                      </p>

                      {/* Button */}
                      <div
                        className={cn("mt-7", rvClass(isActive))}
                        style={rvStyle(isActive, 720)}
                      >
                        <Link
                          href={item.href}
                          onClick={(e) => {
                            if (onSelectAction) {
                              e.preventDefault();
                              onSelectAction(item.id);
                            }
                          }}
                          className="group/btn inline-flex h-12 items-center gap-3 rounded-full bg-accent pl-6 pr-2 text-sm font-bold tracking-wide text-primary shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark"
                        >
                          {item.cta}
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white transition-transform duration-300 group-hover/btn:rotate-45">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Step indicator: shows which is open and when the next one comes */}
            <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
              {ACTIONS.map((item, i) => {
                const isActive = i === active;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => choose(i)}
                    aria-label={`Show: ${item.title}`}
                    aria-current={isActive}
                    className="group text-left focus-visible:outline-none"
                  >
                    <span
                      className={cn(
                        "mb-2.5 hidden items-center gap-2 text-xs font-semibold transition-colors sm:flex",
                        isActive
                          ? "text-primary"
                          : "text-primary/40 group-hover:text-primary/70",
                      )}
                    >
                      <span
                        className={cn(
                          "tabular-nums",
                          isActive ? "text-accent-dark" : "",
                        )}
                      >
                        {item.step}
                      </span>
                      <span className="truncate">{item.title}</span>
                    </span>

                    <span className="block h-1 w-full overflow-hidden rounded-full bg-primary/10 group-focus-visible:ring-2 group-focus-visible:ring-accent-dark">
                      {isActive &&
                        (autoOn ? (
                          <span
                            key={`bar-${active}`}
                            aria-hidden="true"
                            onAnimationEnd={goNext}
                            style={{
                              animationPlayState: paused ? "paused" : "running",
                            }}
                            className="bato-cta-progress block h-full origin-left rounded-full bg-accent-dark"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="block h-full rounded-full bg-accent-dark"
                          />
                        ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Bottom message */}
        <Reveal className="mt-12 flex items-center justify-center gap-4 md:mt-16">
          <span className="h-px w-10 bg-primary/15 sm:w-16" />

          <p className="text-center font-display text-sm font-medium text-primary/50 sm:text-base">
            Together, we create opportunities for the next generation.
          </p>

          <span className="h-px w-10 bg-primary/15 sm:w-16" />
        </Reveal>
      </Container>
    </Section>
  );
}
