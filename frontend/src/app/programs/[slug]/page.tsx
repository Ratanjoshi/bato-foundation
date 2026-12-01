import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { MapPin, Tag, Activity, ArrowLeft } from "lucide-react";

import Link from "next/link";

import { PageHeader } from "@/components/shared/PageHeader";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ParallaxImage } from "@/components/ui/ParallaxImage";

import { DonationCTA } from "@/components/shared/DonationCTA";

import { getPrograms } from "@/lib/api/programs";
import type { Program } from "@/types/program";

/*
|--------------------------------------------------------------------------
| Dynamic Route Configuration
|--------------------------------------------------------------------------
|
| Allows program pages that were not generated during build
| to be generated when visitors request them.
|
*/

export const dynamicParams = true;

/*
|--------------------------------------------------------------------------
| FIND PROGRAM BY SLUG
|--------------------------------------------------------------------------
*/

async function getProgram(slug: string): Promise<Program | undefined> {
  try {
    const programs = await getPrograms();

    return programs.find((program) => program.slug === slug);
  } catch (error) {
    console.error("Error fetching program details:", error);
    return undefined;
  }
}

/*
|--------------------------------------------------------------------------
| GENERATE STATIC PARAMS
|--------------------------------------------------------------------------
|
| Fetch existing programs during build.
| If the backend is unavailable, return an empty array
| instead of stopping the entire production build.
|
*/

export async function generateStaticParams() {
  try {
    const programs = await getPrograms();

    return programs.map((program) => ({
      slug: program.slug,
    }));
  } catch (error) {
    console.error("Could not fetch BATO programs during build:", error);

    return [];
  }
}

/*
|--------------------------------------------------------------------------
| PAGE METADATA
|--------------------------------------------------------------------------
*/

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const program = await getProgram(params.slug);

  if (!program) {
    return {
      title: "Program Not Found | BATO Foundation",
      description: "The requested program could not be found.",
    };
  }

  return {
    title: `${program.title} | BATO Foundation`,
    description: program.description,
  };
}

/*
|--------------------------------------------------------------------------
| PROGRAM DETAIL PAGE
|--------------------------------------------------------------------------
*/

export default async function ProgramDetail({
  params,
}: {
  params: { slug: string };
}) {
  const program = await getProgram(params.slug);

  if (!program) {
    notFound();
  }

  return (
    <>
      <PageHeader crumb={program.title} title={program.title} />

      <Section>
        <Container>
          {/* Back button */}
          <Link
            href="/programs"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary/60 transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Programs
          </Link>

          <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            {/* PROGRAM CONTENT */}
            <Reveal>
              <div className="relative h-80 overflow-hidden rounded-3xl md:h-[460px]">
                <ParallaxImage
                  src={program.image}
                  alt={program.title}
                  className="h-full w-full"
                />
              </div>

              <div className="mt-8 space-y-4">
                <p className="text-lg leading-relaxed text-primary/75">
                  {program.description}
                </p>

                {program.longDescription && (
                  <p className="leading-relaxed text-primary/65">
                    {program.longDescription}
                  </p>
                )}
              </div>
            </Reveal>

            {/* PROGRAM DETAILS */}
            <Reveal direction="left">
              <aside className="sticky top-32 h-fit rounded-3xl border border-border bg-muted p-8">
                <h3 className="font-display text-xl font-semibold text-primary">
                  Programme Details
                </h3>

                <ul className="mt-6 space-y-5 text-sm">
                  {/* Category */}
                  <li className="flex items-center gap-3">
                    <Tag className="h-5 w-5 text-accent-dark" />

                    <span>
                      <strong>Category:</strong> {program.category}
                    </span>
                  </li>

                  {/* Location */}
                  <li className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-accent-dark" />

                    <span>
                      <strong>Location:</strong> {program.location}
                    </span>
                  </li>

                  {/* Status */}
                  <li className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-accent-dark" />

                    <span>
                      <strong>Status:</strong> {program.status}
                    </span>
                  </li>
                </ul>

                {/* ACTIONS */}
                <div className="mt-8 space-y-3">
                  <Button href="/donate" className="w-full">
                    Support This Programme
                  </Button>

                  <Button href="/contact" variant="outline" className="w-full">
                    Partner With Us
                  </Button>
                </div>
              </aside>
            </Reveal>
          </div>
        </Container>
      </Section>

      <DonationCTA />
    </>
  );
}
