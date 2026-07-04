import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';

/**
 * Shared-element expand: a tier-colored panel grows from the clicked sector's
 * screen rect to fill the viewport, masking the route change underneath.
 * The detail page (or a safety timeout) clears it, fading it out over the hero.
 */
export function TransitionOverlay() {
  const overlay = useAppStore((s) => s.overlay);
  const setOverlay = useAppStore((s) => s.setOverlay);

  // Safety: never let the overlay stick if navigation is interrupted.
  useEffect(() => {
    if (!overlay) return;
    const t = setTimeout(() => setOverlay(null), 1400);
    return () => clearTimeout(t);
  }, [overlay, setOverlay]);

  return (
    <AnimatePresence>
      {overlay && (
        <motion.div
          key="sector-overlay"
          className="pointer-events-none fixed z-50"
          initial={{
            left: overlay.x,
            top: overlay.y,
            width: overlay.w,
            height: overlay.h,
            borderRadius: 12,
            opacity: 0.9,
          }}
          animate={{
            left: 0,
            top: 0,
            width: window.innerWidth,
            height: window.innerHeight,
            borderRadius: 0,
            opacity: 1,
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1], opacity: { duration: 0.3 } }}
          style={{ backgroundColor: overlay.color }}
        />
      )}
    </AnimatePresence>
  );
}
