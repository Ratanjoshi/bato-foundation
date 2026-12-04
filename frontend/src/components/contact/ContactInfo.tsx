import { Mail, Phone, MapPin, Clock } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { contactInfo } from "@/data/navigation";

import { getWebsiteSettings } from "@/lib/api/settings";
import type { WebsiteSocial } from "@/types/settings";

// Split multiple values separated by ||
const splitValues = (value?: string) => {
  return value
    ? value
        .split("||")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
};

export async function ContactInfo() {
  // Fetch the same website settings used by the Footer
  const settings = await getWebsiteSettings();

  // Dynamic contact information with fallback values
  const emails = settings?.email
    ? settings.email
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [contactInfo.email];

  const phones = [
    ...splitValues(settings?.primary_phone),
    ...splitValues(settings?.secondary_phone),
  ];

  const addresses = splitValues(settings?.address);

  const dynamicSocials: WebsiteSocial[] = settings?.socials || [];

  // Use fallback values when admin settings are unavailable
  const contactItems = [
    {
      icon: Mail,
      label: "Email",
      values: emails,
    },
    {
      icon: Phone,
      label: "Phone",
      values: phones.length > 0 ? phones : [contactInfo.phone],
    },
    {
      icon: MapPin,
      label: "Location",
      values: addresses.length > 0 ? addresses : [contactInfo.location],
    },
    {
      icon: Clock,
      label: "Office Hours",
      values: [contactInfo.officeHours],
    },
  ];

  return (
    <Reveal>
      <Badge>Contact Information</Badge>

      <h2 className="mt-5 font-display text-3xl font-semibold text-primary md:text-4xl">
        Let&apos;s build the road together.
      </h2>

      <p className="mt-4 text-primary/60">
        Whether you represent a school, organisation, government body or want to
        contribute as an individual — every conversation starts here.
      </p>

      {/* Contact Information */}
      <div className="mt-8 space-y-5">
        {contactItems.map((item) => (
          <div
            key={item.label}
            className="group flex items-start gap-4 rounded-2xl border border-border bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-accent transition-all duration-300 group-hover:bg-accent group-hover:text-primary">
              <item.icon className="h-6 w-6" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-primary/40">
                {item.label}
              </p>

              <div className="mt-1 space-y-1">
                {item.values.map((value, index) => (
                  <p
                    key={`${item.label}-${index}`}
                    className="font-medium text-primary"
                  >
                    {item.label === "Email" ? (
                      <a
                        href={`mailto:${value}`}
                        className="break-all transition-colors hover:text-accent-dark"
                      >
                        {value}
                      </a>
                    ) : item.label === "Phone" ? (
                      <a
                        href={`tel:${value.replace(/[^0-9+]/g, "")}`}
                        className="transition-colors hover:text-accent-dark"
                      >
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Social Links */}
      <div className="mt-8 flex flex-wrap gap-2">
        {dynamicSocials.length > 0
          ? dynamicSocials.map((social, index) => (
              <a
                key={index}
                href={social.social_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.social_title}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-primary/70 transition-all duration-300 hover:border-accent hover:text-accent-dark"
              >
                {social.social_title}
              </a>
            ))
          : contactInfo.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-primary/70 transition-all duration-300 hover:border-accent hover:text-accent-dark"
              >
                {social.label}
              </a>
            ))}
      </div>
    </Reveal>
  );
}
