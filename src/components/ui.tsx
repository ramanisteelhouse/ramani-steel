import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { boxProps } from "@/lib/images";

/**
 * Design system primitives.
 *
 * Deliberately small. An industrial B2B site needs a button, a section, a card, a
 * badge and a spec table; anything beyond that tends to become decoration. Tokens
 * live in globals.css.
 */

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

// --- Layout ----------------------------------------------------------------

export function Section({
  children,
  className,
  tone = "default",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "subtle" | "dark";
} & Omit<ComponentProps<"section">, "className">) {
  const tones = {
    default: "bg-surface",
    subtle: "bg-surface-subtle",
    dark: "bg-steel-800 text-steel-100",
  };
  return (
    <section className={cx("py-14 md:py-20", tones[tone], className)} {...rest}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  as: Heading = "h2",
  tone = "default",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2";
  tone?: "default" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div className="max-w-3xl">
      {eyebrow && (
        <p
          className={cx(
            "mb-3 text-sm font-semibold uppercase tracking-wider",
            dark ? "text-accent-400" : "text-brand-600",
          )}
        >
          {eyebrow}
        </p>
      )}
      <Heading
        className={cx(
          Heading === "h1" ? "text-3xl md:text-5xl" : "text-2xl md:text-4xl",
          dark && "text-white",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cx(
            "mt-4 text-lg",
            dark ? "text-steel-200" : "text-muted",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

// --- Button ----------------------------------------------------------------

type ButtonVariant = "primary" | "brand" | "secondary" | "ghost" | "onDark";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-semibold transition-colors min-h-11 disabled:opacity-60 disabled:pointer-events-none";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-cta-600 text-white hover:bg-cta-700",
  brand: "bg-brand-600 text-white hover:bg-brand-700",
  secondary:
    "border border-steel-300 bg-surface text-steel-800 hover:bg-steel-50 hover:border-steel-400",
  ghost: "text-brand-600 hover:bg-brand-50",
  onDark: "bg-cta-600 text-white hover:bg-cta-700",
};

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<typeof Link>, "href" | "className">) {
  return (
    <Link
      href={href}
      className={cx(BUTTON_BASE, BUTTON_VARIANTS[variant], className)}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...rest
}: {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"button">, "className">) {
  return (
    <button
      className={cx(BUTTON_BASE, BUTTON_VARIANTS[variant], className)}
      {...rest}
    >
      {children}
    </button>
  );
}

// --- Card ------------------------------------------------------------------

export function Card({
  href,
  title,
  description,
  meta,
  className,
  headingLevel = "h3",
  image,
}: {
  href: string;
  title: string;
  description?: string;
  meta?: ReactNode;
  /** A photograph across the top of the card. Omitted, the card is text only. */
  image?: { thumb: string; alt: string; illustrative?: boolean } | null;
  className?: string;
  /**
   * The heading element for the title. Defaults to h3 because most cards sit
   * under an h2 section; a page whose cards follow its h1 directly passes "h2",
   * or the outline skips a level.
   */
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <Link
      href={href}
      className={cx(
        "group flex flex-col rounded-lg border border-line bg-surface p-5",
        "transition-colors hover:border-brand-300 hover:bg-brand-50/40",
        className,
      )}
    >
      {image && (
        <div className="relative -mx-5 -mt-5 mb-4 aspect-4/3 overflow-hidden rounded-t-lg bg-surface-subtle">
          <Image
            src={image.thumb}
            alt={image.alt}
            {...boxProps(image.thumb)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {image.illustrative && (
            <span className="absolute bottom-2 left-2 rounded bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-sm">
              Illustrative image
            </span>
          )}
        </div>
      )}
      <Heading className="text-lg font-semibold text-steel-900 group-hover:text-brand-700">
        {title}
      </Heading>
      {meta && <div className="mt-1.5">{meta}</div>}
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
      )}
      <span
        aria-hidden="true"
        className="mt-4 text-sm font-semibold text-brand-600"
      >
        View details →
      </span>
    </Link>
  );
}

// --- Badge -----------------------------------------------------------------

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "accent";
}) {
  const tones = {
    neutral: "bg-steel-100 text-steel-700",
    brand: "bg-brand-50 text-brand-700",
    accent: "bg-accent-400/20 text-accent-600",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** Technical designation (UNS N06625, ASTM B443) rendered as data, not prose. */
export function Designation({ children }: { children: ReactNode }) {
  return (
    <span className="designation rounded-sm bg-steel-100 px-1.5 py-0.5 text-steel-700">
      {children}
    </span>
  );
}

// --- Specification table ---------------------------------------------------

/**
 * Two-column technical table.
 *
 * Wrapped in `.table-scroll` so a wide table scrolls inside itself on a phone
 * instead of forcing the whole page sideways.
 */
export function SpecTable({
  caption,
  rows,
}: {
  caption?: string;
  rows: { label: string; value: ReactNode }[];
}) {
  return (
    <div className="table-scroll rounded-lg border border-line">
      <table className="w-full border-collapse text-left text-sm">
        {caption && (
          <caption className="border-b border-line bg-surface-subtle px-4 py-3 text-left text-sm font-semibold text-steel-800">
            {caption}
          </caption>
        )}
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.label}
              className={cx(i % 2 === 1 && "bg-surface-subtle")}
            >
              <th
                scope="row"
                className="w-2/5 border-b border-line px-4 py-3 align-top font-medium text-steel-700"
              >
                {row.label}
              </th>
              <td className="border-b border-line px-4 py-3 align-top text-ink">
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Notice ----------------------------------------------------------------

export function Notice({
  title,
  children,
  tone = "info",
}: {
  title?: string;
  children: ReactNode;
  tone?: "info" | "warning";
}) {
  const tones = {
    info: "border-brand-200 bg-brand-50 text-brand-900",
    warning: "border-accent-400 bg-accent-400/10 text-steel-800",
  };
  return (
    <div className={cx("rounded-md border px-4 py-3 text-sm", tones[tone])}>
      {title && <p className="font-semibold">{title}</p>}
      <div className={cx(title && "mt-1")}>{children}</div>
    </div>
  );
}

export { cx };
