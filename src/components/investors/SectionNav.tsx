import Link from "next/link";
import { getAdjacentSections, type RegistryEntry } from "@/content/investors/registry";

export function SectionNav({ current }: { current: RegistryEntry }) {
  const { prev, next } = getAdjacentSections(current.slug);

  return (
    <nav
      aria-label="Section pagination"
      className="mt-12 flex flex-col gap-3 border-t border-hairline pt-6 sm:flex-row sm:justify-between"
    >
      {prev ? (
        <Link
          href={`/investors/${prev.slug}`}
          className="group rounded-xl border border-hairline bg-surface px-4 py-3 transition-colors hover:border-accent/40 hover:bg-accent-soft sm:max-w-[48%]"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
            Previous · {prev.index}
          </p>
          <p className="mt-1 text-sm font-semibold text-primary group-hover:text-accent">
            {prev.title}
          </p>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/investors/${next.slug}`}
          className="group rounded-xl border border-hairline bg-surface px-4 py-3 text-right transition-colors hover:border-accent/40 hover:bg-accent-soft sm:max-w-[48%] sm:ml-auto"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
            Next · {next.index}
          </p>
          <p className="mt-1 text-sm font-semibold text-primary group-hover:text-accent">
            {next.title}
          </p>
        </Link>
      ) : null}
    </nav>
  );
}
