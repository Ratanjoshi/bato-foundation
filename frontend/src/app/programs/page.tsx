import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/PageHeader";
import { ProgramExplorer } from "@/components/programs/ProgramExplorer";
import { BesidesPrograms } from "@/components/programs/BesidesPrograms";
import { UltimateDream } from "@/components/programs/UltimateDream";
import { DonationCTA } from "@/components/shared/DonationCTA";

import { getUltimateDream, resolveImageUrl } from "@/lib/api/ultimateDream";

/*
|--------------------------------------------------------------------------
| Dynamic Rendering
|--------------------------------------------------------------------------
*/

export const dynamic = "force-dynamic";

/*
|--------------------------------------------------------------------------
| PAGE METADATA
|--------------------------------------------------------------------------
*/

export const metadata: Metadata = {
  title: "Our Programs",
  description:
    "Explore BATO Foundation's STEM, robotics, coding, AI and community technology programs across Nepal.",
};

/*
|--------------------------------------------------------------------------
| FALLBACK CONTENT
|--------------------------------------------------------------------------
*/

const FALLBACK = {
  eyebrow: "Our Ultimate Dream",
  heading: "A Nepal where no child's future is decided by a missing road.",
  description:
    "We dream of classrooms in every valley where robots are built, code is written, and possibility has no postcode.",
  buttonLabel: "Help Build the Dream",
  buttonHref: "/donate",
  image: {
    url: "/images/hero/girl-mountains.jpg",
    alt: "A student looking toward the horizon",
  },
};

/*
|--------------------------------------------------------------------------
| LOAD ULTIMATE DREAM CONTENT
|--------------------------------------------------------------------------
*/

async function loadUltimateDream() {
  try {
    const dream = await getUltimateDream();

    if (!dream) {
      return FALLBACK;
    }

    return {
      eyebrow: dream.eyebrow || FALLBACK.eyebrow,
      heading: dream.heading || FALLBACK.heading,
      description: dream.description || FALLBACK.description,
      buttonLabel: dream.button_label || FALLBACK.buttonLabel,
      buttonHref: dream.button_href || FALLBACK.buttonHref,
      image: {
        url: resolveImageUrl(dream.image_url) ?? FALLBACK.image.url,
        alt: dream.image_alt || FALLBACK.image.alt,
      },
    };
  } catch (error) {
    console.error("Ultimate Dream fetch failed:", error);
    return FALLBACK;
  }
}

/*
|--------------------------------------------------------------------------
| PROGRAMS PAGE
|--------------------------------------------------------------------------
*/

export default async function ProgramsPage() {
  const ultimateDream = await loadUltimateDream();

  return (
    <>
      {/* Dynamic Programs Banner from Admin Panel */}
      <PageHeader
        slug="program-banner"
        crumb="Programs"
        fallbackTitle="Our Programs"
        fallbackDescription="Explore the work we do across Nepal through technology, education, and innovation."
      />

      {/* Programs */}
      <ProgramExplorer />

      {/* Besides Programs */}
      <BesidesPrograms />

      {/* Ultimate Dream */}
      <UltimateDream data={ultimateDream} />

      {/* Donation CTA */}
      <DonationCTA />
    </>
  );
}
