import { Hero } from "./Hero";
import { getHeroContent } from "@/lib/api/banner";

export async function HeroSection() {
  const content = await getHeroContent();
  return <Hero content={content} />;
}
