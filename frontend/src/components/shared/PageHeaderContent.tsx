"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

import { Container } from "@/components/ui/Container";
import { TextReveal } from "@/components/ui/TextReveal";

interface PageHeaderContentProps {
  title: string;
  subtitle?: string;
  crumb: string;
  image?: string;
  className?: string;
}

export function PageHeaderContent({
  title,
  subtitle,
  crumb,
  image,
  className,
}: PageHeaderContentProps) {
  return (
    <section
      className={`relative isolate flex min-h-[22rem] items-end overflow-hidden bg-primary pb-14 pt-32 text-white sm:min-h-[26rem] sm:pb-16 sm:pt-36 md:pb-20 md:pt-44 lg:min-h-[30rem] lg:pb-24 ${className || ""}`}
    >
      {/* Background Image */}
      {image && (
        <>
          <motion.div
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 1.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 -z-20"
          >
            <Image
              src={image}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* Subtle Dark Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-black/45 via-black/20 to-transparent"
          />
        </>
      )}

      <Container className="relative w-full">
        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          aria-label="Breadcrumb"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-white/85 backdrop-blur-md sm:mb-6 sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>

          <ChevronRight className="size-3.5 sm:size-4" />

          <span className="font-medium text-accent">{crumb}</span>
        </motion.nav>

        {/* Page Title */}
        <h1 className="max-w-3xl font-display text-3xl font-semibold leading-[1.1] text-white sm:text-4xl md:text-5xl lg:text-6xl">
          <TextReveal text={title} />
        </h1>

        {/* Accent Line */}
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: 0.7,
            delay: 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-5 block h-1 w-16 origin-left rounded-full bg-accent sm:mt-6 sm:w-20"
        />

        {/* Description */}
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
          >
            {subtitle}
          </motion.p>
        )}
      </Container>
    </section>
  );
}
