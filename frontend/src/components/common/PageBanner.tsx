import Image from "next/image";

import PageBannerAnimation from "@/components/shared/PageBannerAnimation";
import { getPageBanner } from "@/lib/api/banner";
import { cn } from "@/lib/utils";

interface PageBannerProps {
  slug: string;
  className?: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
}

export default async function PageBanner({
  slug,
  className,
  fallbackTitle = "",
  fallbackDescription = "",
}: PageBannerProps) {
  const banner = await getPageBanner(slug);

  const slide = banner?.slides?.[0];

  const title = slide?.title || fallbackTitle;
  const description = slide?.subTitle || fallbackDescription;
  const image = slide?.image || "";
  const caption = slide?.caption || "";

  // Don't render an empty banner.
  if (!image && !title && !description) {
    return null;
  }

  return (
    <section
      aria-label={`${banner?.name || slug} banner`}
      className={cn(
        "relative isolate flex min-h-[320px] w-full items-center overflow-hidden",
        "md:min-h-[420px] lg:min-h-[480px]",
        className,
      )}
    >
      {/* Background image */}
      {image ? (
        <Image
          src={image}
          alt={caption || title || "Page banner"}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 bg-slate-800" />
      )}

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20" />

      {/* Banner content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 md:px-12 lg:px-16">
        <PageBannerAnimation>
          {caption && (
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#ec8a2c]">
              {caption}
            </p>
          )}

          {title && (
            <h1 className="font-display text-4xl font-semibold leading-tight text-white md:text-5xl lg:text-6xl">
              {title}
            </h1>
          )}

          {description && (
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/85 md:text-lg">
              {description}
            </p>
          )}
        </PageBannerAnimation>
      </div>
    </section>
  );
}
