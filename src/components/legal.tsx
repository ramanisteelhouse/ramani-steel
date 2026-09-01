import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Section } from "@/components/ui";

/** Shared shell for the privacy, terms and cookie pages. */
export function LegalPage({
  title,
  path,
  updated,
  intro,
  children,
}: {
  title: string;
  /** Passed explicitly: deriving it from the title gets "/cookie" for "Cookie Policy". */
  path: string;
  updated: string;
  intro?: string;
  children: ReactNode;
}) {
  const trail = [
    { name: "Home", path: "/" },
    { name: title, path },
  ];

  return (
    <>
      <Breadcrumbs trail={trail} />
      <Section>
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold text-steel-900 md:text-4xl">{title}</h1>
          <p className="mt-3 text-sm text-muted">Last updated {updated}</p>
          {intro && <p className="mt-6 text-lg leading-relaxed text-muted">{intro}</p>}
          <div className="mt-10 space-y-10">{children}</div>
        </div>
      </Section>
    </>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-xl font-bold text-steel-900">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-muted">{children}</div>
    </section>
  );
}
