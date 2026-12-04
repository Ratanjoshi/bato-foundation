import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/PageHeader";
import { DonationWhy } from "@/components/donate/DonationWhy";
import { DonationGallery } from "@/components/donate/DonationGallery";
import { DonationUsage } from "@/components/donate/DonationUsage";
import { SupportingOrganizations } from "@/components/donate/SupportingOrganizations";
import { DonationFormSection } from "@/components/donate/DonationFormSection";

export const metadata: Metadata = {
  title: "Support Us | BATO Foundation",
  description:
    "Support BATO Foundation and help bring technology, robotics and STEM education to communities across Nepal.",
};

export default function SupportUsPage() {
  return (
    <>
      <PageHeader
        slug="support-banner"
        crumb="Support Us"
        fallbackTitle="Support Our Mission"
        fallbackDescription="Your gift builds the road between talent and technology."
      />

      <DonationWhy />
      <DonationGallery />
      <DonationUsage />
      <SupportingOrganizations />
      <DonationFormSection />
    </>
  );
}
