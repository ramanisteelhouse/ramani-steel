import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { SearchResults } from "@/components/search-results";
import { Section, SectionHeading } from "@/components/ui";
import { buildMetadata } from "@/lib/seo";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Search", path: "/search" },
];

// Search results are never worth indexing: every query is a different page of the
// same content, and an empty one is a duplicate of this. Followed, so the links on it
// still count.
export const metadata: Metadata = {
  ...buildMetadata({
    title: "Search",
    description: "Search Ramani Steel House for a grade, UNS number, material or industry.",
    path: "/search",
  }),
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <>
      <Breadcrumbs trail={TRAIL} />
      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Search"
          title="Find a grade or material"
          description="Type a grade name, UNS number or material, for example Inconel 625, N06625, 316L or titanium sheet."
        />
        <div className="mt-8">
          <SearchResults />
        </div>
      </Section>
    </>
  );
}
