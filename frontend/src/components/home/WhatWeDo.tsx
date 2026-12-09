"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

/* -------------------------------------------------------
   TYPES
------------------------------------------------------- */

type ApiWhatWeDoItem = {
  id: number;
  icon: string;
  title: string;
  slug: string;
  desc: string;
  points: string[];
  image: string | null;
  order: number;
  isActive: boolean;
};

type WhatWeDoItem = {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  image: string | null;
};

/* -------------------------------------------------------
   ENVIRONMENT CONFIGURATION

   NEXT_PUBLIC_API_URL:
   https://your-backend-domain.com/api/v1

   NEXT_PUBLIC_IMAGE_BASE_URL:
   https://your-backend-domain.com
------------------------------------------------------- */

const API_ROOT = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

const IMAGE_BASE = (process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "").replace(
  /\/+$/,
  "",
);

const REFERENCE_LINE = 0.4;

/* -------------------------------------------------------
   IMAGE URL HELPER

   Supports:
   1. Full image URL
   2. Relative backend image path
   3. Image path starting with /
------------------------------------------------------- */

function resolveImage(image: string | null): string | null {
  if (!image || !image.trim()) return null;

  const cleanImage = image.trim();

  // Already a complete URL
  if (/^https?:\/\//i.test(cleanImage)) {
    return cleanImage;
  }

  // Backend image URL is required for relative paths
  if (!IMAGE_BASE) {
    console.error("[WhatWeDo] NEXT_PUBLIC_IMAGE_BASE_URL is missing.");
    return null;
  }

  try {
    return new URL(cleanImage.replace(/^\/+/, ""), `${IMAGE_BASE}/`).toString();
  } catch (error) {
    console.error("[WhatWeDo] Invalid image URL:", error);
    return null;
  }
}

/* -------------------------------------------------------
   API DATA MAPPING
------------------------------------------------------- */

function mapApiToDisplay(list: ApiWhatWeDoItem[]): WhatWeDoItem[] {
  return list
    .filter((item) => item.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((item) => ({
      id: item.slug || String(item.id),
      title: item.title,
      description: item.desc || "",
      highlights: item.points ?? [],
      image: resolveImage(item.image),
    }));
}

/* -------------------------------------------------------
   FETCH DATA FROM BACKEND
------------------------------------------------------- */

async function fetchWhatWeDo(): Promise<WhatWeDoItem[]> {
  if (!API_ROOT) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_ROOT}/what-we-do/public`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`What We Do API failed: ${response.status}`);
  }

  const json = await response.json();

  if (!Array.isArray(json.items)) {
    throw new Error("Invalid What We Do API response. Expected items array.");
  }

  return mapApiToDisplay(json.items);
}

/* -------------------------------------------------------
   EYEBROW
------------------------------------------------------- */

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-accent" />

      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        {children}
      </span>
    </div>
  );
}

/* -------------------------------------------------------
   IMAGE COMPONENT

   Displays uploaded backend image.
   Shows a placeholder if the image is unavailable.
------------------------------------------------------- */

function ProgrammeImage({
  image,
  title,
}: {
  image: string | null;
  title: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
      {image && !failed ? (
        <img
          src={image}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
          loading="lazy"
          onError={() => {
            console.error("[WhatWeDo] Image failed to load:", image);
            setFailed(true);
          }}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted text-primary/50">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="42"
            height="42"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>

          <span className="text-sm font-medium">Image unavailable</span>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   PROGRAMME SECTION
------------------------------------------------------- */

function Programme({
  item,
  reversed,
}: {
  item: WhatWeDoItem;
  reversed: boolean;
}) {
  return (
    <article
      id={item.id}
      className="scroll-mt-28 border-t border-border py-12 sm:py-16 lg:py-20"
    >
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
        <figure className={`lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}>
          <ProgrammeImage image={item.image} title={item.title} />
        </figure>

        <div className={`lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}>
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-primary sm:text-4xl">
            {item.title}
          </h2>

          <p className="mt-5 text-base leading-relaxed text-primary/75 sm:text-lg">
            {item.description}
          </p>

          {item.highlights.length > 0 && (
            <ul className="mt-7 divide-y divide-border border-y border-border">
              {item.highlights.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 py-3.5 text-base font-medium text-primary sm:text-lg"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------- */

export function WhatWeDo() {
  const [items, setItems] = useState<WhatWeDoItem[]>([]);
  const [active, setActive] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const indicatorRef = useRef<HTMLSpanElement>(null);

  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  /* -------------------------------------------------------
     FETCH ADMIN-MANAGED CONTENT
  ------------------------------------------------------- */

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError(false);

        const data = await fetchWhatWeDo();

        if (cancelled) return;

        setItems(data);
        setActive(data[0]?.id || "");
      } catch (err) {
        console.error("[WhatWeDo] Failed to load data:", err);

        if (!cancelled) {
          setError(true);
          setItems([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  /* -------------------------------------------------------
     SCROLL INDICATOR
  ------------------------------------------------------- */

  useEffect(() => {
    if (!items.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const current = { top: 0, height: 0 };
    const target = { top: 0, height: 0 };

    let initialized = false;
    let frame: number | null = null;

    const tick = () => {
      if (reduceMotion.matches) {
        current.top = target.top;
        current.height = target.height;
      } else {
        current.top += (target.top - current.top) * 0.18;

        current.height += (target.height - current.height) * 0.18;
      }

      const indicator = indicatorRef.current;

      if (indicator) {
        indicator.style.transform = `translateY(${current.top}px)`;

        indicator.style.height = `${current.height}px`;
      }

      const settled =
        Math.abs(target.top - current.top) < 0.1 &&
        Math.abs(target.height - current.height) < 0.1;

      frame = settled ? null : requestAnimationFrame(tick);
    };

    const requestTick = () => {
      if (frame === null) {
        frame = requestAnimationFrame(tick);
      }
    };

    const update = () => {
      const links = linkRefs.current;
      const last = items.length - 1;

      const line = window.innerHeight * REFERENCE_LINE;

      const tops = items.map((item) => {
        const element = document.getElementById(item.id);

        return element ? element.getBoundingClientRect().top : Infinity;
      });

      let index = -1;

      for (let i = 0; i < tops.length; i++) {
        if (tops[i] <= line) index = i;
      }

      const from = Math.max(index, 0);

      let frac = 0;

      if (index >= 0 && index < last) {
        const span = tops[index + 1] - tops[index];

        frac =
          span > 0 ? Math.min(Math.max((line - tops[index]) / span, 0), 1) : 1;
      }

      const a = links[from];
      const b = links[Math.min(from + 1, last)];

      if (!a || !b) return;

      target.top = a.offsetTop + (b.offsetTop - a.offsetTop) * frac;

      target.height = a.offsetHeight + (b.offsetHeight - a.offsetHeight) * frac;

      if (!initialized) {
        current.top = target.top;
        current.height = target.height;
        initialized = true;
      }

      const nearest = Math.min(Math.round(from + frac), last);

      setActive(items[nearest].id);

      requestTick();
    };

    update();

    window.addEventListener("scroll", update, {
      passive: true,
    });

    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  }, [items]);

  /* -------------------------------------------------------
     ACTIVE SECTION
  ------------------------------------------------------- */

  const currentActive = items.some((item) => item.id === active)
    ? active
    : items[0]?.id || "";

  /* -------------------------------------------------------
     SMOOTH SCROLL
  ------------------------------------------------------- */

  const scrollToSection = (
    event: MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    event.preventDefault();

    const target = document.getElementById(id);

    if (!target) return;

    setActive(id);

    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    window.history.replaceState(null, "", `#${id}`);
  };

  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  return (
    <main className="min-h-screen bg-surface text-primary">
      <header className="mx-auto max-w-6xl px-5 pb-10 pt-24 sm:px-8 sm:pt-28 lg:px-10">
        <Eyebrow>What we do</Eyebrow>

        <div className="mt-6 grid items-end gap-6 lg:grid-cols-12 lg:gap-12">
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-primary sm:text-5xl lg:col-span-7 lg:text-6xl">
            Four areas of work,
            <span className="block italic text-primary/65">
              one local purpose.
            </span>
          </h1>

          <p className="max-w-md text-base leading-relaxed text-primary/75 sm:text-lg lg:col-span-5">
            Hands-on technology for underserved schools and communities, and the
            teachers, tools and research that let the work continue locally.
          </p>
        </div>

        {/* Mobile Navigation */}

        {!loading && items.length > 0 && (
          <nav className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:hidden">
            {items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => scrollToSection(e, item.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  currentActive === item.id
                    ? "bg-accent text-primary"
                    : "bg-muted text-primary hover:bg-accent/20"
                }`}
              >
                {item.title}
              </a>
            ))}
          </nav>
        )}
      </header>

      <div className="mx-auto flex max-w-6xl px-5 pb-16 sm:px-8 lg:gap-16 lg:px-10">
        {loading ? (
          <div className="w-full py-20 text-center text-primary/60">
            Loading our programmes...
          </div>
        ) : error ? (
          <div className="w-full py-20 text-center">
            <p className="text-lg font-semibold text-primary">
              Unable to load our programmes.
            </p>
            <p className="mt-2 text-sm text-primary/60">
              Please try again later.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="w-full py-20 text-center text-primary/60">
            No programmes are currently available.
          </div>
        ) : (
          <>
            {/* Desktop Sidebar */}

            <aside className="hidden w-80 shrink-0 self-stretch lg:block xl:w-[28rem]">
              <div className="sticky top-32 flex h-[calc(100vh-8rem)] flex-col">
                <p className="pb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary/50">
                  Areas
                </p>

                <nav className="relative flex flex-1 flex-col justify-evenly">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 top-0 w-[3px] rounded-full bg-border"
                  />

                  <span
                    ref={indicatorRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 w-[3px] rounded-full bg-accent will-change-transform"
                  />

                  {items.map((item, index) => {
                    const isActive = currentActive === item.id;

                    return (
                      <a
                        key={item.id}
                        ref={(el) => {
                          linkRefs.current[index] = el;
                        }}
                        href={`#${item.id}`}
                        onClick={(e) => scrollToSection(e, item.id)}
                        className={`block py-5 pl-7 text-3xl font-semibold leading-snug transition-colors xl:text-4xl ${
                          isActive
                            ? "text-primary"
                            : "text-primary/50 hover:text-primary"
                        }`}
                      >
                        {item.title}
                      </a>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Programme Content */}

            <div className="min-w-0 flex-1">
              {items.map((item, index) => (
                <Programme
                  key={item.id}
                  item={item}
                  reversed={index % 2 === 1}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
