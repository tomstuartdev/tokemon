type Props = {
  index: string;
  title: string;
  sub: string;
};

export function SlabLabel({ index, title, sub }: Props) {
  return (
    <header className="overflow-hidden rounded-xl border border-hairline bg-surface">
      <div className="inv-accent-bar h-1.5 w-full" aria-hidden />
      <div className="px-5 py-5 sm:px-7 sm:py-6">
        <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-muted">
          {index}
        </p>
        <h1 className="mt-2 font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-primary sm:text-[2rem]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-secondary">{sub}</p>
      </div>
    </header>
  );
}
