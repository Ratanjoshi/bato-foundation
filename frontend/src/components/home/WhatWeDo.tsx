"use client";

import { useEffect, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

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
  id: string; // used as the section anchor
  title: string;
  description: string;
  highlights: string[];
  image: string;
};

/* ------------------------------------------------------------------ */
/*  Config (from .env.local)                                           */
/* ------------------------------------------------------------------ */

const API_ROOT = (
  (process.env.NEXT_PUBLIC_API_URL as string) || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

const IMAGE_BASE = (
  (process.env.NEXT_PUBLIC_IMAGE_BASE_URL as string) || "http://localhost:8080"
).replace(/\/+$/, "");

const PLACEHOLDER_IMAGE = "/images/what-we-do/placeholder.jpg";

/* ------------------------------------------------------------------ */
/*  Fallback — used while loading or if the API fails                  */
/* ------------------------------------------------------------------ */

const FALLBACK: WhatWeDoItem[] = [
  {
    id: "education",
    title: "Technology Education",
    description:
      "We bring hands-on technology education to underserved schools and communities through robotics, artificial intelligence, coding, IoT and digital literacy.",
    highlights: [
      "STEM curriculum development",
      "Practical technology learning",
      "Competitions and community events",
    ],
    image: "/images/what-we-do/education.jpg",
  },
  {
    id: "teachers",
    title: "Teacher Training & Capacity Building",
    description:
      "We equip local teachers and instructors with the knowledge, skills and resources to deliver technology education independently and sustainably.",
    highlights: [
      "Teacher training programs",
      "Local instructor development",
      "Continuous mentoring and support",
    ],
    image: "/images/what-we-do/teachers.jpg",
  },
  {
    id: "drones",
    title: "Drone & Emerging Technology",
    description:
      "We introduce learners to drone technology and emerging innovations through practical, accessible and locally relevant learning experiences.",
    highlights: [
      "Drone flight fundamentals",
      "Autopilot and simulation training",
      "Aerial mapping and surveying applications",
    ],
    image: "/images/what-we-do/drones.jpg",
  },
  {
    id: "research",
    title: "Research & Innovation",
    description:
      "We develop affordable, locally adapted technology solutions to address challenges in agriculture, healthcare, disaster response, environment and infrastructure.",
    highlights: [
      "Applied research and development",
      "Locally adapted technology solutions",
      "Open-source and low-cost innovation",
    ],
    image: "/images/what-we-do/research.jpg",
  },
];

/* ------------------------------------------------------------------ */
/*  Data helpers                                                       */
/* ------------------------------------------------------------------ */

/* Join a relative image path with the backend origin */
function resolveImage(image: string | null): string {
  if (!image) return PLACEHOLDER_IMAGE;
  if (image.startsWith("http")) return image;
  return `${IMAGE_BASE}/${image.replace(/^\/+/, "")}`;
}

/* Filter inactive items, sort by order, and map to display shape */
function mapApiToDisplay(list: ApiWhatWeDoItem[]): WhatWeDoItem[] {
  return list
    .filter((it) => it.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((it) => ({
      id: it.slug || String(it.id),
      title: it.title,
      description: it.desc,
      highlights: it.points ?? [],
      image: resolveImage(it.image),
    }));
}

/* Returns mapped items, or an empty array if the response has none */
async function fetchWhatWeDo(): Promise<WhatWeDoItem[]> {
  const res = await fetch(`${API_ROOT}/what-we-do/public`, {
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const json: { success?: boolean; items?: ApiWhatWeDoItem[] } =
    await res.json();

  return json.items?.length ? mapApiToDisplay(json.items) : [];
}

/* ------------------------------------------------------------------ */
/*  UI pieces                                                          */
/* ------------------------------------------------------------------ */

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-[#ec8a2c]" />
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ec8a2c]">
        {children}
      </span>
    </div>
  );
}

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
      className="scroll-mt-28 border-t border-[#e7eaee] py-16 sm:py-20 lg:py-24"
    >
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <figure className={`lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#e7eaee]">
            <img
              src={item.image}
              alt={item.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
        </figure>

        <div className={`lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}>
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#1A2747] sm:text-4xl">
            {item.title}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#27283c]/75">
            {item.description}
          </p>
          {item.highlights.length > 0 && (
            <ul className="mt-8 divide-y divide-[#e7eaee] border-y border-[#e7eaee]">
              {item.highlights.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 py-3.5 text-sm font-medium text-[#1A2747] sm:text-base"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ec8a2c]" />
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

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function WhatWeDo() {
  const [items, setItems] = useState<WhatWeDoItem[]>(FALLBACK);
  const [active, setActive] = useState<string>(FALLBACK[0].id);

  // Fetch from the backend; keep the fallback if the request fails or is empty
  useEffect(() => {
    let cancelled = false;

    fetchWhatWeDo()
      .then((mapped) => {
        if (!cancelled && mapped.length) setItems(mapped);
      })
      .catch((err) => {
        console.error("[WhatWeDo] Fetch failed, using fallback:", err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Highlight the sidebar item for the section in view
  useEffect(() => {
    const nodes = items
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => node !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const id = visible[0]?.target.id;
        if (id) setActive(id);
      },
      { rootMargin: "-18% 0px -50% 0px", threshold: [0, 0.25, 0.5] },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items]);

  const currentActive = items.some((item) => item.id === active)
    ? active
    : items[0].id;

  return (
    <main className="min-h-screen scroll-smooth bg-[#f8f9fa] text-[#27283c]">
      <header className="mx-auto max-w-6xl px-5 pb-12 pt-28 sm:px-8 sm:pt-32 lg:px-10">
        <Eyebrow>What we do</Eyebrow>

        <div className="mt-6 grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-[#1A2747] sm:text-5xl lg:col-span-7 lg:text-6xl">
            Four areas of work,
            <span className="block italic text-[#1A2747]/70">
              one local purpose.
            </span>
          </h1>
          <p className="max-w-md text-base leading-relaxed text-[#27283c]/75 sm:text-lg lg:col-span-5">
            Hands-on technology for underserved schools and communities, and the
            teachers, tools and research that let the work continue locally.
          </p>
        </div>

        <nav className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:hidden">
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="whitespace-nowrap rounded-full bg-[#e7eaee] px-4 py-2 text-sm font-medium text-[#1A2747] transition-colors hover:bg-[#ec8a2c]/15"
            >
              {item.title}
            </a>
          ))}
        </nav>
      </header>

      <div className="mx-auto flex max-w-6xl px-5 pb-24 sm:px-8 lg:gap-16 lg:px-10">
        <aside className="sticky top-32 hidden w-56 shrink-0 self-start lg:block">
          <p className="pb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#27283c]/50">
            Areas
          </p>
          <nav>
            {items.map((item) => {
              const isActive = currentActive === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActive(item.id)}
                  className={`block border-l-2 py-3 pl-5 text-sm font-medium leading-snug transition-colors ${
                    isActive
                      ? "border-[#ec8a2c] text-[#1A2747]"
                      : "border-transparent text-[#27283c]/55 hover:text-[#1A2747]"
                  }`}
                >
                  {item.title}
                </a>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {items.map((item, index) => (
            <Programme key={item.id} item={item} reversed={index % 2 === 1} />
          ))}
        </div>
      </div>
    </main>
  );
}
