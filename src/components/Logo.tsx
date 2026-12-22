// The TurfBook mark: a pitch seen from above inside a rounded green tile.
// Every copy defines the same gradient, so a fixed id is safe here.
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tb-logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22c55e" />
          <stop offset="1" stopColor="#166534" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#tb-logo-gradient)" />
      <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round">
        <rect x="8" y="11" width="24" height="18" rx="2.5" />
        <path d="M20 11v18" />
        <circle cx="20" cy="20" r="3.6" />
        <path d="M8 16.5h3.2v7H8M32 16.5h-3.2v7H32" />
      </g>
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        Turf<span className={light ? "text-green-300" : "text-brand-600"}>Book</span>
      </span>
    </span>
  );
}
