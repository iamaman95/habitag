import type { ReactNode } from 'react';
import type { TierId } from '../types';
import { tierMeta } from '../utils/tiers';

/**
 * Small shape glyph paired with each tier color, so tiers are never
 * distinguished by color alone (color-blind accessibility).
 */
export function TierIcon({ tier, size = 12 }: { tier: TierId; size?: number }) {
  const meta = tierMeta(tier);
  const c = meta.color;
  let shape: ReactNode;
  switch (meta.glyph) {
    case 'diamond':
      shape = <polygon points="6,0.5 11.5,6 6,11.5 0.5,6" fill={c} />;
      break;
    case 'square':
      shape = <rect x="1.5" y="1.5" width="9" height="9" rx="1" fill={c} />;
      break;
    case 'circle':
      shape = <circle cx="6" cy="6" r="5" fill={c} />;
      break;
    case 'triangle':
      shape = <polygon points="6,1 11.3,10.7 0.7,10.7" fill={c} />;
      break;
    case 'hex':
      shape = <polygon points="6,0.8 10.7,3.4 10.7,8.6 6,11.2 1.3,8.6 1.3,3.4" fill={c} />;
      break;
    case 'dash':
      shape = <circle cx="6" cy="6" r="4.5" fill="none" stroke={c} strokeWidth="1.6" strokeDasharray="2.5 2" />;
      break;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true" className="shrink-0">
      {shape}
    </svg>
  );
}
