import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { CityId } from '../types';
import { LAYOUTS } from '../data/layouts';
import { CITIES } from '../data/cities';

function pointsToAttr(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

/**
 * The signature city-entry sequence: the real city silhouette drops in from
 * above and "lands" (float + settle), then splits apart into its actual
 * Voronoi locality cells at their true positions (shatter reveal), before
 * handing off to the live, interactive CityMap underneath. Plays once per
 * city per session — see useAppStore.introSeen.
 */
export function CityIntro({ city, onComplete }: { city: CityId; onComplete: () => void }) {
  const layout = LAYOUTS[city];
  const meta = CITIES[city];
  const [stage, setStage] = useState<'land' | 'shatter' | 'done'>('land');

  const centroid = useMemo(() => {
    const xs = layout.outline.map((p) => p[0]);
    const ys = layout.outline.map((p) => p[1]);
    return {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      y: (Math.min(...ys) + Math.max(...ys)) / 2,
    };
  }, [layout]);

  const maxDist = useMemo(() => {
    let m = 1;
    for (const cell of layout.cells) {
      const d = Math.hypot(cell.labelX - centroid.x, cell.labelY - centroid.y);
      if (d > m) m = d;
    }
    return m;
  }, [layout, centroid]);

  useEffect(() => {
    const t1 = setTimeout(() => setStage('shatter'), 1000);
    const t2 = setTimeout(() => setStage('done'), 2500);
    const t3 = setTimeout(onComplete, 2950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-ink"
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === 'done' ? 0 : 1 }}
      transition={{ duration: 0.45, delay: stage === 'done' ? 0.05 : 0 }}
    >
      {/* ambient glow that pulses on "impact" */}
      <motion.div
        className="absolute h-[60vmin] w-[60vmin] rounded-full"
        style={{ background: `radial-gradient(circle, ${meta.accent}33 0%, transparent 70%)` }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: stage === 'land' ? [0, 0, 0.9, 0.5] : 0.5, scale: stage === 'land' ? [0.6, 0.6, 1.4, 1.15] : 1.15 }}
        transition={{ duration: 1, times: [0, 0.75, 0.9, 1] }}
      />

      <svg
        viewBox={`0 0 ${layout.viewBox.w} ${layout.viewBox.h}`}
        className="h-[70vmin] w-[70vmin]"
        style={{ overflow: 'visible' }}
      >
        {/* Stage 1+2: solid silhouette floats down and lands */}
        <motion.polygon
          points={pointsToAttr(layout.outline)}
          fill={meta.accent}
          fillOpacity={0.9}
          initial={{ opacity: 0, scale: 0.2, y: -220, rotate: -10 }}
          animate={{
            opacity: stage === 'land' ? 1 : 0,
            scale: stage === 'land' ? 1 : 1.08,
            y: stage === 'land' ? 0 : 0,
            rotate: 0,
          }}
          transition={
            stage === 'land'
              ? { type: 'spring', stiffness: 85, damping: 11, mass: 0.9 }
              : { duration: 0.35, ease: 'easeOut' }
          }
          style={{ transformBox: 'fill-box', transformOrigin: 'center', filter: `drop-shadow(0 0 40px ${meta.accent}88)` }}
        />

        {/* Stage 3: real Voronoi cells shatter outward into position */}
        {stage !== 'land' &&
          layout.cells.map((cell) => {
            const dist = Math.hypot(cell.labelX - centroid.x, cell.labelY - centroid.y);
            const delay = 0.05 + (dist / maxDist) * 0.55;
            return (
              <motion.polygon
                key={cell.id}
                points={pointsToAttr(cell.points)}
                fill={meta.accent}
                stroke="#0F1115"
                strokeWidth={1}
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: stage === 'done' ? 0 : 0.85, scale: 1 }}
                transition={{
                  scale: { type: 'spring', stiffness: 260, damping: 22, delay },
                  opacity: { duration: stage === 'done' ? 0.3 : 0.3, delay: stage === 'done' ? 0 : delay },
                }}
                style={{ transformBox: 'fill-box', transformOrigin: `${cell.labelX}px ${cell.labelY}px` }}
              />
            );
          })}
      </svg>

      <motion.div
        className="absolute bottom-[18%] text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'land' ? 1 : 0 }}
        transition={{ delay: 0.5, duration: 0.3 }}
      >
        <p className="font-display text-lg font-semibold tracking-wide text-paper">{meta.name}</p>
        <p className="text-xs text-mist">{meta.blurb}</p>
      </motion.div>
    </motion.div>
  );
}
