const API_ROOT =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

const IMAGE_BASE =
  process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "http://localhost:8080";

const BANNER_PATH = "/banner";

export const HERO_BANNER_SLUG = "home-banner";

/* -------------------------------------------------------
   TYPES
------------------------------------------------------- */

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
  primaryButton: HeroButton | null;
  secondaryButton: HeroButton | null;
}

export interface PageBannerSlide {
  image: string;
  caption: string;
  title: string;
  subTitle: string;
}

export interface PageBannerContent {
  id?: number;
  name: string;
  slug: string;
  slides: PageBannerSlide[];
}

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

interface BannerResponse {
  id?: number;
  name?: string | null;
  slug?: string | null;
  bannerItems?: BannerItem[];
}

/* -------------------------------------------------------
   DEFAULT HOMEPAGE HERO CONTENT
------------------------------------------------------- */

export const DEFAULT_HERO: HeroContent = {
  headingTop: "Building Paths to a",
  headingBottom: "Brighter Future",

  description:
    "BATO Foundation brings coding, robotics, AI, and STEM education to students and communities across Nepal. Together, we are creating opportunities, inspiring innovation, and building a future without limits.",

  image: "/images/hero/classroom-teacher.jpg",

  imageAlt: "Smiling students from BATO Foundation programs standing together",

  primaryButton: {
    label: "Support Our Mission",
    href: "/support-us",
  },

  secondaryButton: {
    label: "See Our Work",
    href: "/programs",
  },
};

/* -------------------------------------------------------
   COMMON HELPERS
------------------------------------------------------- */

const clean = (value?: string | null): string => (value ?? "").trim();

function resolveImage(image: string): string {
  if (!image) return "";

  if (/^(https?:)?\/\//.test(image) || image.startsWith("data:")) {
    return image;
  }

  return `${IMAGE_BASE.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
}

/* -------------------------------------------------------
   OPTIONAL BUTTON HELPER
------------------------------------------------------- */

function resolveButton(
  label?: string | null,
  url?: string | null,
): HeroButton | null {
  const text = clean(label);
  const href = clean(url);

  // Do not show the button if either value is missing.
  if (!text || !href) {
    return null;
  }

  return {
    label: text,
    href,
  };
}

/* -------------------------------------------------------
   HERO HEADING HELPER
------------------------------------------------------- */

function splitHeading(raw: string): { top: string; bottom: string } {
  const text = raw.replace(/\.\s*$/, "").trim();

  const parts = text
    .split(/\s*(?:\||\r?\n)\s*/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return {
      top: parts[0],
      bottom: parts.slice(1).join(" "),
    };
  }

  const words = text.split(/\s+/);

  if (words.length <= 2) {
    return {
      top: "",
      bottom: text,
    };
  }

  return {
    top: words.slice(0, -2).join(" "),
    bottom: words.slice(-2).join(" "),
  };
}

/* -------------------------------------------------------
   FETCH SINGLE BANNER BY SLUG
------------------------------------------------------- */

async function fetchBannerBySlug(slug: string): Promise<BannerResponse | null> {
  try {
    const safeSlug = encodeURIComponent(slug);

    const url = `${API_ROOT.replace(/\/+$/, "")}${BANNER_PATH}/${safeSlug}`;

    const response = await fetch(url, {
      next: {
        revalidate: 60,
      },
    });

    if (!response.ok) {
      console.error(
        `[Banner] API request failed for ${slug}:`,
        response.status,
      );

      return null;
    }

    const json = await response.json();

    const banner = json?.data ?? json;

    if (!banner || !Array.isArray(banner.bannerItems)) {
      return null;
    }

    return banner as BannerResponse;
  } catch (error) {
    console.error(`[Banner] Failed to fetch ${slug}:`, error);

    return null;
  }
}

/* -------------------------------------------------------
   HOMEPAGE HERO API
------------------------------------------------------- */

export async function getHeroContent(
  slug: string = HERO_BANNER_SLUG,
): Promise<HeroContent> {
  try {
    const banner = await fetchBannerBySlug(slug);
    const slide = banner?.bannerItems?.[0];

    if (!slide) {
      return DEFAULT_HERO;
    }

    const title = clean(slide.title);

    const heading = title
      ? splitHeading(title)
      : {
          top: DEFAULT_HERO.headingTop,
          bottom: DEFAULT_HERO.headingBottom,
        };

    return {
      headingTop: heading.top,
      headingBottom: heading.bottom,

      description: clean(slide.subTitle) || DEFAULT_HERO.description,

      image: resolveImage(clean(slide.image)) || DEFAULT_HERO.image,

      imageAlt: clean(slide.caption) || DEFAULT_HERO.imageAlt,

      primaryButton: resolveButton(slide.primaryButton, slide.primaryButtonUrl),

      secondaryButton: resolveButton(
        slide.secondaryButton,
        slide.secondaryButtonUrl,
      ),
    };
  } catch (error) {
    console.error("[Hero] Failed to load banner, using defaults:", error);

    return DEFAULT_HERO;
  }
}

/* -------------------------------------------------------
   INNER PAGE BANNER API
   About, Programs, Contact, Support Us, etc.
------------------------------------------------------- */

export async function getPageBanner(
  slug: string,
): Promise<PageBannerContent | null> {
  try {
    const banner = await fetchBannerBySlug(slug);

    if (!banner) {
      return null;
    }

    const slides: PageBannerSlide[] = (banner.bannerItems ?? [])
      .map((slide) => ({
        image: resolveImage(clean(slide.image)),
        caption: clean(slide.caption),
        title: clean(slide.title),
        subTitle: clean(slide.subTitle),
      }))
      .filter(
        (slide) =>
          slide.image || slide.title || slide.subTitle || slide.caption,
      );

    if (slides.length === 0) {
      return null;
    }

    return {
      id: banner.id,
      name: clean(banner.name),
      slug: clean(banner.slug) || slug,
      slides,
    };
  } catch (error) {
    console.error(`[PageBanner] Failed to load ${slug}:`, error);

    return null;
  }
}
