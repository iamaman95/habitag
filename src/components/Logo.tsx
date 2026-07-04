interface MonogramProps {
  size?: number;
  className?: string;
}

/**
 * The HT monogram — H in Luxury Gold, T in Corporate Blue, spanning the
 * gold→blue tier spectrum used across the product. Pure SVG so it can be
 * recolored/animated; hover shifts each letter toward a gradient blend.
 */
export function Monogram({ size = 32, className = '' }: MonogramProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`group/logo ${className}`}
      aria-label="HabiTag monogram"
      role="img"
    >
      <defs>
        <linearGradient id="ht-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E3BC3F" />
          <stop offset="100%" stopColor="#C9A227" />
        </linearGradient>
        <linearGradient id="ht-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3D7BAE" />
          <stop offset="100%" stopColor="#2C5F8A" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#161A21" className="transition-colors duration-300 group-hover/logo:fill-[#1D232D]" />
      <path
        d="M13 17v30M28 17v30M13 32h15"
        stroke="url(#ht-gold)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        className="transition-all duration-300 group-hover/logo:[filter:drop-shadow(0_0_4px_rgba(201,162,39,0.7))]"
      />
      <path
        d="M36 17h16M44 17v30"
        stroke="url(#ht-blue)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        className="transition-all duration-300 group-hover/logo:[filter:drop-shadow(0_0_4px_rgba(44,95,138,0.8))]"
      />
    </svg>
  );
}

/** Full wordmark: "HabiTag" — "Habi" solid Luxury Gold, "Tag" solid Corporate Blue. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display font-bold tracking-tight ${className}`}>
      <span className="text-tier1">Habi</span>
      <span className="text-[#4585B8]">Tag</span>
    </span>
  );
}
