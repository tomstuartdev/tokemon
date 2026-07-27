export function PokeballMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      {/* Classic inner mark stays theme-stable; black hairline reads on light, blends on dark. */}
      <circle cx="16" cy="16" r="14" fill="var(--accent-text-on)" />
      <path d="M2 16a14 14 0 0 1 28 0Z" fill="var(--live)" />
      <rect x="2" y="14.5" width="28" height="3" fill="black" />
      <circle cx="16" cy="16" r="5" fill="black" />
      <circle cx="16" cy="16" r="3" fill="var(--accent-text-on)" />
      <circle
        cx="16"
        cy="16"
        r="14"
        fill="none"
        stroke="black"
        strokeWidth="1.5"
      />
    </svg>
  );
}

type IconProps = { className?: string };

const base = (
  d: React.ReactNode,
): ((props: IconProps) => React.ReactElement) => {
  const Icon = ({ className = "" }: IconProps) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {d}
    </svg>
  );
  return Icon;
};

export const HomeIcon = base(
  <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1Z" />,
);
export const BallIcon = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h6m6 0h6" />
    <circle cx="12" cy="12" r="3" />
  </>,
);
export const TagIcon = base(
  <>
    <path d="M20.6 13.4 11 3.8a2 2 0 0 0-1.4-.6H4a1 1 0 0 0-1 1v5.6c0 .5.2 1 .6 1.4l9.6 9.6a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.8Z" />
    <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" stroke="none" />
  </>,
);
export const GridIcon = base(
  <>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </>,
);
export const TrophyIcon = base(
  <>
    <path d="M8 21h8m-4-4v4M6 3h12v6a6 6 0 0 1-12 0Z" />
    <path d="M6 5H3v2a4 4 0 0 0 3 3.9M18 5h3v2a4 4 0 0 1-3 3.9" />
  </>,
);
export const SparkIcon = base(
  <path d="M12 3v4m0 10v4M3 12h4m10 0h4m-2.9-6.1-2.8 2.8m-4.6 4.6-2.8 2.8m0-10.2 2.8 2.8m4.6 4.6 2.8 2.8" />,
);
export const BoltIcon = base(<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />);
export const UserIcon = base(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
  </>,
);
export const ShareIcon = base(
  <>
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="6" r="3" />
    <circle cx="18" cy="18" r="3" />
    <path d="m8.7 10.6 6.6-3.2m-6.6 6 6.6 3.2" />
  </>,
);
export const XIcon = base(<path d="M6 6l12 12M18 6 6 18" />);
export const ChevronDown = base(<path d="m6 9 6 6 6-6" />);
export const CheckIcon = base(<path d="m4 12 5 5L20 6" />);
export const ArrowRight = base(<path d="M4 12h16m-6-6 6 6-6 6" />);
export const SunIcon = base(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </>,
);
export const MoonIcon = base(
  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
);
export const VaultIcon = base(
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 9.5V12l1.8 1.2" />
  </>,
);
export const ShieldIcon = base(
  <path d="M12 2 4 6v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-4Z" />,
);
export const TruckIcon = base(
  <>
    <path d="M1 5h13v11H1zM14 9h5l3 3v4h-8" />
    <circle cx="6" cy="18.5" r="1.8" />
    <circle cx="18" cy="18.5" r="1.8" />
  </>,
);
