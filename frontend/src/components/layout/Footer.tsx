import Link from "next/link";
import Image from "next/image";

import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
} from "lucide-react";

import { Container } from "@/components/ui/Container";
import { navItems, contactInfo } from "@/data/navigation";
import { programs } from "@/data/programs";

import { getWebsiteSettings } from "@/lib/api/settings";
import { getImageUrl } from "@/lib/utils/image";

import type { WebsiteSocial } from "@/types/settings";

const getSocialIcon = (iconName: string) => {
  switch (iconName.toLowerCase()) {
    case "facebook":
      return <Facebook className="h-5 w-5" />;
    case "instagram":
      return <Instagram className="h-5 w-5" />;
    case "linkedin":
      return <Linkedin className="h-5 w-5" />;
    case "youtube":
      return <Youtube className="h-5 w-5" />;
    default:
      return null;
  }
};

// Split values separated by ||
const splitValues = (value?: string) => {
  return value
    ? value
        .split("||")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
};

export async function Footer() {
  const settings = await getWebsiteSettings();

  // Dynamic settings with fallback values
  const brandName = settings?.brand_name || "BATO Foundation";

  const description =
    settings?.footer_desc ||
    "BATO Foundation is a nonprofit organization working to make technology education and innovation accessible to underserved communities across Nepal. Through hands-on learning in robotics, AI, and emerging technologies, we empower young minds to build skills, explore ideas, and create solutions for a better future.";

  const emails = settings?.email
    ? settings.email
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [contactInfo.email];

  const phones = splitValues(settings?.primary_phone);

  const secondaryPhones = splitValues(settings?.secondary_phone);

  const addresses = splitValues(settings?.address);

  const footerLogo = getImageUrl(
    settings?.brandingFooterImage || settings?.brandingImage,
  );

  // Use admin socials when available; otherwise use existing static socials.
  const dynamicSocials: WebsiteSocial[] = settings?.socials || [];

  return (
    <footer
      className="relative text-white"
      style={{ backgroundColor: "#1A2747" }}
      role="contentinfo"
    >
      {/* Top accent line */}
      <div className="h-1 bg-gradient-to-r from-transparent via-[#ec8a2c] to-transparent opacity-70" />

      <Container className="pt-16 pb-0 lg:pt-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4 lg:pr-8">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl bg-white p-4 transition-transform duration-300 hover:scale-105"
            >
              <Image
                src={footerLogo}
                alt={`${brandName} Logo`}
                width={280}
                height={120}
                className="h-auto max-h-24 w-auto max-w-full object-contain"
                unoptimized
              />
            </Link>

            <p className="mt-6 text-sm leading-relaxed text-white/70">
              {description}
            </p>

            <p className="mt-4 text-xs font-medium text-white/40">
              Non-profit-distributing company under Companies Act 2063
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-[#ec8a2c]">
              Quick Links
            </h3>

            <ul className="space-y-4">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/70 transition-colors hover:text-[#ec8a2c]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div className="lg:col-span-3">
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-[#ec8a2c]">
              Programs
            </h3>

            <ul className="space-y-4">
              {programs.slice(0, 5).map((program) => (
                <li key={program.id}>
                  <Link
                    href={`/programs/${program.slug}`}
                    className="text-sm text-white/70 transition-colors hover:text-[#ec8a2c]"
                  >
                    {program.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-[#ec8a2c]">
              Contact
            </h3>

            <ul className="space-y-4 text-sm text-white/70">
              {/* Addresses */}
              {addresses.length > 0 ? (
                addresses.map((address, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ec8a2c]" />
                    <span className="leading-relaxed">{address}</span>
                  </li>
                ))
              ) : (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ec8a2c]" />
                  <span>{contactInfo.location}</span>
                </li>
              )}

              {/* Email addresses */}
              {emails.map((email, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#ec8a2c]" />
                  <a
                    href={`mailto:${email}`}
                    className="break-all transition-colors hover:text-[#ec8a2c]"
                  >
                    {email}
                  </a>
                </li>
              ))}

              {/* Primary phone numbers */}
              {phones.length > 0 ? (
                phones.map((phone, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Phone className="h-5 w-5 shrink-0 text-[#ec8a2c]" />
                    <a
                      href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                      className="transition-colors hover:text-[#ec8a2c]"
                    >
                      {phone}
                    </a>
                  </li>
                ))
              ) : (
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-[#ec8a2c]" />
                  <a href={`tel:${contactInfo.phone.replace(/[^0-9+]/g, "")}`}>
                    {contactInfo.phone}
                  </a>
                </li>
              )}

              {/* Secondary phone numbers */}
              {secondaryPhones.map((phone, index) => (
                <li
                  key={`secondary-${index}`}
                  className="flex items-center gap-3"
                >
                  <Phone className="h-5 w-5 shrink-0 text-[#ec8a2c]" />
                  <a
                    href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                    className="transition-colors hover:text-[#ec8a2c]"
                  >
                    {phone}
                  </a>
                </li>
              ))}
            </ul>

            {/* Social Icons */}
            <div className="mt-8 flex flex-wrap gap-3">
              {dynamicSocials.length > 0
                ? dynamicSocials.map((social, index) => (
                    <a
                      key={index}
                      href={social.social_url}
                      aria-label={social.social_title}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-white/70 transition-all duration-300 hover:-translate-y-1 hover:bg-[#ec8a2c] hover:text-[#1A2747]"
                    >
                      {social.fav_icon ? (
                        <Image
                          src={getImageUrl(social.fav_icon)}
                          alt={social.social_title}
                          width={20}
                          height={20}
                          unoptimized
                        />
                      ) : (
                        getSocialIcon(social.social_title)
                      )}
                    </a>
                  ))
                : contactInfo.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      aria-label={social.label}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-white/70 transition-all duration-300 hover:-translate-y-1 hover:bg-[#ec8a2c] hover:text-[#1A2747]"
                    >
                      {getSocialIcon(social.icon)}
                    </a>
                  ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pb-6 pt-6 text-sm text-white/50 md:flex-row">
          <p className="text-center md:text-left">
            © {new Date().getFullYear()} {brandName}. Developed by{" "}
            <a
              href="https://technirvana.org.np"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white/80 transition-colors duration-300 hover:text-[#ec8a2c]"
            >
              Tech Nirvana
            </a>
            .
          </p>

          <div className="flex gap-6">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#ec8a2c]"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms-of-use"
              className="transition-colors hover:text-[#ec8a2c]"
            >
              Terms of Use
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
