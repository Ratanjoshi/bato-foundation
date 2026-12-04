import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { SectionHeading } from "@/components/ui/SectionHeading";

const reasons = [
  {
    title: "Community Driven",
    desc: "We build with local schools, teachers and communities.",
  },
  {
    title: "Evidence Based",
    desc: "We pilot, measure and improve through real research.",
  },
  {
    title: "Collaborative",
    desc: "We partner with government, donors and the private sector.",
  },
  {
    title: "Long-Term Impact",
    desc: "We build independence, not dependence.",
  },
];

export function WhyBato() {
  return (
    <Section className="bg-primary text-white">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Image with offset gold frame */}
          <Reveal direction="right">
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute -bottom-3 -left-3 hidden h-full w-full rounded-xl border-2 border-accent lg:block"
              />
              <div className="relative h-[420px] overflow-hidden rounded-xl sm:h-[480px] lg:h-[520px]">
                <ParallaxImage
                  src="/images/hero/drone-students.jpg"
                  alt="Students learning to fly a drone with a mentor"
                  className="h-full w-full"
                />
              </div>
            </div>
          </Reveal>

          {/* Text */}
          <div>
            <SectionHeading
              spaced={false}
              tone="dark"
              eyebrow="Why BATO Foundation?"
              title="A foundation built to last."
              description="We don't just deliver technology. We build the road that lets communities keep walking forward on their own."
            />

            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {reasons.map((r, i) => (
                <li key={r.title}>
                  <Reveal delay={i * 0.08}>
                    <div className="flex gap-6 py-6">
                      <span className="w-8 shrink-0 pt-0.5 font-display text-sm font-bold tabular-nums text-accent">
                        0{i + 1}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {r.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-white/70">
                          {r.desc}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
