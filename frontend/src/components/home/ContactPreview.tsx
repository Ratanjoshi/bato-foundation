import { Mail, Phone, MapPin, ArrowRight, ArrowUpRight } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerContainer, StaggerItem } from "@/components/ui/Stagger";

import { getWebsiteSettings } from "@/lib/api/settings";

type ContactItem = {
  icon: typeof Mail;
  label: string;
  value: string;
  href: string;
  external?: boolean;
};

function splitValues(value?: string | null) {
  return (
    value
      ?.split("||")
      .map((item) => item.trim())
      .filter(Boolean) ?? []
  );
}

export async function ContactPreview() {
  const settings = await getWebsiteSettings();

  const emails =
    settings?.email
      ?.split(",")
      .map((item: string) => item.trim())
      .filter(Boolean) ?? [];

  const phones = [settings?.primary_phone, settings?.secondary_phone].filter(
    Boolean,
  );

  const addresses = splitValues(settings?.address);

  const email = emails[0] || "";
  const phone = phones[0] || "";
  const location = addresses[0] || "";

  const items: ContactItem[] = [
    ...(email
      ? [
          {
            icon: Mail,
            label: "Email",
            value: email,
            href: `mailto:${email}`,
          },
        ]
      : []),
    ...(phone
      ? [
          {
            icon: Phone,
            label: "Phone",
            value: phone,
            href: `tel:${phone.replace(/[^\d+]/g, "")}`,
          },
        ]
      : []),
    ...(location
      ? [
          {
            icon: MapPin,
            label: "Location",
            value: location,
            href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`,
            external: true,
          },
        ]
      : []),
  ];

  return (
    <Section className="bg-muted">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <SectionHeading
              spaced={false}
              eyebrow="Contact Us"
              title="Let's work together."
              description="Whether you're a school, a partner, a donor or a volunteer, we'd love to hear how we can build the road forward together."
              className="max-w-md"
            />

            <div className="mt-8 hidden lg:block">
              <Button href="/contact">
                Contact Page
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <StaggerContainer className="divide-y divide-border border-y border-border">
            {items.map((it) => (
              <StaggerItem key={it.label}>
                <a
                  href={it.href}
                  {...(it.external
                    ? {
                        target: "_blank",
                        rel: "noopener noreferrer",
                      }
                    : {})}
                  className="group flex items-center gap-5 py-6 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark focus-visible:ring-offset-4 focus-visible:ring-offset-muted sm:py-7"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-primary sm:h-14 sm:w-14">
                    <it.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary/50">
                      {it.label}
                    </p>
                    <p className="mt-1 break-words font-display text-base font-semibold text-primary sm:text-xl">
                      {it.value}
                    </p>
                  </div>

                  <ArrowUpRight className="h-5 w-5 shrink-0 text-primary/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                </a>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <Reveal className="lg:hidden">
          <div className="mt-10 flex justify-center">
            <Button href="/contact">
              Contact Page
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
