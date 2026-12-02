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

export function Footer() {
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
              className="inline-block rounded-xl bg-white p-3 transition-transform hover:scale-105"
            >
              <Image
                src="/brand/logo.png"
                alt="BATO Foundation Logo"
                width={160}
                height={60}
                className="h-auto w-auto object-contain"
                priority
              />
            </Link>

            <p className="mt-6 text-sm leading-relaxed text-white/70">
              Building Access to Technology and Opportunities — bringing coding,
              robotics, AI and STEM education to underserved communities across
              Nepal.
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
              {programs.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/programs/${p.slug}`}
                    className="text-sm text-white/70 transition-colors hover:text-[#ec8a2c]"
                  >
                    {p.title}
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
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ec8a2c]" />
                <span className="leading-relaxed">{contactInfo.location}</span>
              </li>

              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-[#ec8a2c]" />
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="transition-colors hover:text-[#ec8a2c]"
                >
                  {contactInfo.email}
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[#ec8a2c]" />
                <a
                  href={`tel:${contactInfo.phone.replace(/[^0-9+]/g, "")}`}
                  className="transition-colors hover:text-[#ec8a2c]"
                >
                  {contactInfo.phone}
                </a>
              </li>
            </ul>

            {/* Social Icons */}
            <div className="mt-8 flex flex-wrap gap-3">
              {contactInfo.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-white/70 transition-all duration-300 hover:-translate-y-1 hover:bg-[#ec8a2c] hover:text-[#1A2747]"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {getSocialIcon(s.icon)}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pb-6 pt-6 text-sm text-white/50 md:flex-row">
          {/* Copyright and Developer Credit */}
          <p className="text-center md:text-left">
            © {new Date().getFullYear()} BATO Foundation. Developed by{" "}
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

          {/* Legal Links */}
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
