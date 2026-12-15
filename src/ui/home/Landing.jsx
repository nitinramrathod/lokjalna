import React from "react";
import Container from "@/components/ui/Container";
import HeroSlider from "./HeroSlider";
import TrendingSection from "./TrendingSection";

export default function Landing({ data, stories, trending }) {
  const heroStories =
    Array.isArray(stories) && stories.length > 0
      ? stories.slice(0, 10)
      : data
      ? [data]
      : [];

  if (heroStories.length === 0 && (!trending || trending.length === 0)) {
    return null;
  }

  return (
    <section className="py-8 sm:py-10">
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Lead Editorial Story Slider (max 10 stories) */}
          {heroStories.length > 0 && (
            <div className="lg:col-span-8">
              <HeroSlider stories={heroStories} />
            </div>
          )}

          {/* Trending / Most Read Sidebar */}
          <div className="lg:col-span-4">
            <TrendingSection data={trending} />
          </div>
        </div>
      </Container>
    </section>
  );
}
