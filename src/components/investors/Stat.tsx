type Props = {
  label: string;
  value: string;
  hint?: string;
};

export function Stat({ label, value, hint }: Props) {
  return (
    <div className="rounded-xl border border-hairline bg-surface px-4 py-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
        {label}
      </p>
      <p className="mt-2 font-display text-xl font-extrabold tracking-tight text-primary sm:text-2xl">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
