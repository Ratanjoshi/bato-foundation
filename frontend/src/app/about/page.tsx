import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/PageHeader";

import { Formation, FormationData } from "@/components/about/Formation";
import { TimelineSection } from "@/components/about/TimelineSection";
import { MissionVision } from "@/components/about/MissionVision";
import { Leadership } from "@/components/about/Leadership";
import { DirectorMessage } from "@/components/about/DirectorMessage";

import { MissionCTA } from "@/components/shared/MissionCTA";
import { DonationCTA } from "@/components/shared/DonationCTA";

export const metadata: Metadata = {
  title: "About",
  description:
    "How BATO Foundation was formed — our mission, vision, timeline, values and leadership team.",
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

async function getFormationData(): Promise<FormationData | null> {
  try {
    const res = await fetch(`${API_URL}/formation`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.error("Failed to fetch formation data");
      return null;
    }

    const json = await res.json();
    return json.data;
  } catch (error) {
    console.error("Error fetching formation data:", error);
    return null;
  }
}

export default async function AboutPage() {
  const formationData = await getFormationData();

  return (
    <>
      {/* Dynamic banner from Admin Panel */}
      <PageHeader
        slug="about-banner"
        crumb="About"
        fallbackTitle="About BATO Foundation"
        fallbackDescription="Building the road between talent and technology across Nepal."
      />

      <div className="bg-white">
        <Formation data={formationData} />
        <TimelineSection />
      </div>

      <MissionVision />
      <Leadership />
      <DirectorMessage />
      <MissionCTA />
      <DonationCTA />
    </>
  );
}
