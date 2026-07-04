import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import type { CityId } from '../types';
import { LAYOUTS } from '../data/layouts';

function pointsToAttr(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

/** A small real-geography silhouette of the city — its true administrative outline, normalized to a square viewBox. */
export function CityGlyph({
  city,
  className,
  style,
}: {
  city: CityId;
  className?: string;
  style?: CSSProperties;
}) {
  const layout = LAYOUTS[city];
  const normalized = useMemo(() => {
    const xs = layout.outline.map((p) => p[0]);
    const ys = layout.outline.map((p) => p[1]);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const w = Math.max(...xs) - minX;
    const h = Math.max(...ys) - minY;
    const size = Math.max(w, h);
    const padX = (size - w) / 2;
    const padY = (size - h) / 2;
    return {
      points: layout.outline.map(([x, y]) => [x - minX + padX, y - minY + padY] as [number, number]),
      size,
    };
  }, [layout]);

  return (
    <svg viewBox={`0 0 ${normalized.size} ${normalized.size}`} className={className} style={style} aria-hidden="true">
      <polygon points={pointsToAttr(normalized.points)} fill="currentColor" />
    </svg>
  );
}
