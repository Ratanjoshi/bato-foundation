const API_ROOT =
  (process.env.NEXT_PUBLIC_API_URL as string) || "http://localhost:8080/api/v1";

const IMAGE_BASE =
  (process.env.NEXT_PUBLIC_IMAGE_BASE_URL as string) || "http://localhost:8080";

const BANNER_PATH = "/banner";

// Slug of the Hero banner (Slug column in the admin Banner list)
export const HERO_BANNER_SLUG = "home-banner";

export interface HeroButton {
  label: string;
  href: string;
}

export interface HeroContent {
  headingTop: string;
  headingBottom: string;
  description: string;
  image: string;
  imageAlt: string;
  primaryButton: HeroButton; // dark filled button
  secondaryButton: HeroButton; // outlined button with play icon
}

// Shown when the API is down, the banner has no slides, or a field is empty.
export const DEFAULT_HERO: HeroContent = {
  headingTop: "Building Paths to a",
  headingBottom: "Brighter Future",
  description:
    "BATO Foundation brings coding, robotics, AI, and STEM education to students and communities across Nepal. Together, we are creating opportunities, inspiring innovation, and building a future without limits.",
  image: "/images/hero/classroom-teacher.jpg",
  imageAlt: "Smiling students from BATO Foundation programs standing together",
  primaryButton: { label: "Support Our Mission", href: "/donate" },
  secondaryButton: { label: "See Our Work", href: "/programs" },
};

interface BannerItem {
  image?: string | null;
  caption?: string | null;
  title?: string | null;
  subTitle?: string | null;
  primaryButton?: string | null;
  primaryButtonUrl?: string | null;
  secondaryButton?: string | null;
  secondaryButtonUrl?: string | null;
}

const clean = (value?: string | null) => (value ?? "").trim();

function resolveImage(image: string): string {
  if (!image) return "";
  if (/^(https?:)?\/\//.test(image) || image.startsWith("data:")) return image;
  return `${IMAGE_BASE.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
}

/* A button needs a label. Without one, the default button is used.
   Without a link, the default link of that button is used. */
function resolveButton(
  label: string | null | undefined,
  url: string | null | undefined,
  fallback: HeroButton,
): HeroButton {
  const text = clean(label);
  if (!text) return fallback;
  return { label: text, href: clean(url) || fallback.href };
}

/* Two heading lines. Where the second line starts:
   1. a "|" or a line break in the title ("Building Paths to a | Brighter Future")
   2. otherwise, the last two words go on the second line.
   The final full stop is removed because the Hero draws it in yellow. */
function splitHeading(raw: string): { top: string; bottom: string } {
  const text = raw.replace(/\.\s*$/, "").trim();
  const parts = text
    .split(/\s*(?:\||\r?\n)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return { top: parts[0], bottom: parts.slice(1).join(" ") };
  }

  const words = text.split(/\s+/);
  if (words.length <= 2) return { top: "", bottom: text };

  return {
    top: words.slice(0, -2).join(" "),
    bottom: words.slice(-2).join(" "),
  };
}

export async function getHeroContent(
  slug: string = HERO_BANNER_SLUG,
): Promise<HeroContent> {
  try {
    const url = `${API_ROOT.replace(/\/+$/, "")}${BANNER_PATH}/${slug}`;
    // Admin changes show up within 60 seconds
    const res = await fetch(url, { next: { revalidate: 60 } });

    if (!res.ok) return DEFAULT_HERO;

    const json = await res.json();
    const banner = json?.data ?? json;

    // The Hero uses the first slide
    const slide: BannerItem | undefined = Array.isArray(banner?.bannerItems)
      ? banner.bannerItems[0]
      : undefined;

    if (!slide) return DEFAULT_HERO;

    const title = clean(slide.title);
    const heading = title
      ? splitHeading(title)
      : { top: DEFAULT_HERO.headingTop, bottom: DEFAULT_HERO.headingBottom };

    return {
      headingTop: heading.top,
      headingBottom: heading.bottom,
      description: clean(slide.subTitle) || DEFAULT_HERO.description,
      image: resolveImage(clean(slide.image)) || DEFAULT_HERO.image,
      imageAlt: clean(slide.caption) || DEFAULT_HERO.imageAlt,
      primaryButton: resolveButton(
        slide.primaryButton,
        slide.primaryButtonUrl,
        DEFAULT_HERO.primaryButton,
      ),
      secondaryButton: resolveButton(
        slide.secondaryButton,
        slide.secondaryButtonUrl,
        DEFAULT_HERO.secondaryButton,
      ),
    };
  } catch (err) {
    console.error("[Hero] Failed to load banner, using defaults:", err);
    return DEFAULT_HERO;
  }
}
