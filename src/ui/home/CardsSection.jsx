import React from "react";
import Container from "@/components/ui/Container";
import SectionHeader from "@/components/news/SectionHeader";
import NewsCard from "@/components/news/NewsCard";
import { StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";

export default function CardsSection({
  section_name = "Latest News",
  subtitle,
  href,
  data = [],
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-8 sm:py-10">
      <Container>
        <SectionHeader title={section_name} subtitle={subtitle} href={href} />
        <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.map((item, index) => (
            <StaggerItem key={item?._id || index}>
              <NewsCard data={item} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </Container>
    </section>
  );
}
