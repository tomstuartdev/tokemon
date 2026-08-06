type Phase = {
  label: string;
  title: string;
  body: string;
};

type Props = {
  phases: Phase[];
};

export function Timeline({ phases }: Props) {
  return (
    <ol className="relative space-y-0 border-l border-hairline pl-6">
      {phases.map((phase, i) => (
        <li key={phase.label} className="relative pb-8 last:pb-0">
          <span
            className="absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-accent bg-surface"
            aria-hidden
          />
          <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-muted">
            {phase.label}
            <span className="mx-2 text-hairline">·</span>
            <span className="text-primary">
              {String(i + 1).padStart(2, "0")}
            </span>
          </p>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-primary">
            {phase.title}
          </h3>
          <p className="mt-2 max-w-2xl text-[15px] text-secondary">{phase.body}</p>
        </li>
      ))}
    </ol>
  );
}
