type Status = "ready" | "prep";

type Props = {
  title: string;
  href: string;
  status: Status;
  meta?: string;
};

export function DocRow({ title, href, status, meta }: Props) {
  const ready = status === "ready";
  return (
    <a
      href={href}
      className="group flex items-center justify-between gap-4 border-b border-hairline px-1 py-3.5 transition-colors last:border-b-0 hover:bg-surface-alt"
    >
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold text-primary group-hover:text-accent">
          {title}
        </p>
        {meta ? (
          <p className="mt-0.5 font-mono text-[11px] text-muted">{meta}</p>
        ) : null}
      </div>
      <span
        className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${
          ready
            ? "bg-accent text-accent-text-on"
            : "border border-hairline bg-surface-alt text-muted"
        }`}
      >
        {status}
      </span>
    </a>
  );
}
