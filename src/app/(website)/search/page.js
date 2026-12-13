import React from "react";
import StyledSearch from "@/ui/search/StyledSearch";

export const metadata = {
  title: "Search News",
  description: "Search local and global news stories on जालना लोकज्योत.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function Search({ searchParams }) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || "";

  return <StyledSearch query={query} />;
}
