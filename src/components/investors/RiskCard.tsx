type Level = "Low" | "Medium" | "High";

type Props = {
  title: string;
  level: Level;
  body: string;
  mitigation: string;
};

const levelStyles: Record<Level, string> = {
  Low: "bg-accent-soft text-accent border-accent/20",
  Medium: "border-[var(--inv-amber-border)] bg-[var(--inv-amber-bg)] text-[var(--inv-amber)]",
  High: "border-danger/30 bg-danger/10 text-danger",
};

export function RiskCard({ title, level, body, mitigation }: Props) {
  return (
    <article className="rounded-xl border border-hairline bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-lg font-bold tracking-tight text-primary">
          {title}
        </h3>
        <span
          className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${levelStyles[level]}`}
        >
          {level}
        </span>
      </div>
      <p className="mt-3 text-[15px] text-secondary">{body}</p>
      <div className="mt-4 border-t border-hairline pt-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
          Mitigation
        </p>
        <p className="mt-1.5 text-[14px] text-secondary">{mitigation}</p>
      </div>
    </article>
  );
}
