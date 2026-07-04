import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';

export interface PanZoomTransform {
  x: number;
  y: number;
  k: number;
}

const MIN_K = 0.5;
const MAX_K = 4;

interface PanZoomResult {
  transform: PanZoomTransform;
  handlers: {
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: (e: React.PointerEvent) => void;
    onPointerCancel: (e: React.PointerEvent) => void;
  };
  /** total drag distance of the current/last gesture — used to suppress click-after-drag */
  dragDistance: () => number;
  reset: () => void;
}

/**
 * Pointer-based pan / pinch-zoom / wheel-zoom for the city map SVG.
 * The container must have `touch-action: none` so pointer events own the gesture.
 * Wheel is attached natively (non-passive) because React registers wheel as passive.
 */
export function usePanZoom(ref: React.RefObject<HTMLElement>): PanZoomResult {
  const [transform, setTransform] = useState<PanZoomTransform>({ x: 0, y: 0, k: 1 });
  const tRef = useRef(transform);
  tRef.current = transform;

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef(0);
  const pinchStart = useRef<{
    d0: number;
    m0: { x: number; y: number };
    t0: PanZoomTransform;
  } | null>(null);

  const localPoint = useCallback(
    (clientX: number, clientY: number) => {
      const rect = ref.current?.getBoundingClientRect();
      return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) };
    },
    [ref],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const t = tRef.current;
      const k = Math.min(MAX_K, Math.max(MIN_K, t.k * Math.exp(-e.deltaY * 0.0016)));
      const f = k / t.k;
      const p = localPoint(e.clientX, e.clientY);
      setTransform({ k, x: p.x - (p.x - t.x) * f, y: p.y - (p.y - t.y) * f });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [ref, localPoint]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 1) drag.current = 0;
      if (pointers.current.size === 2) {
        const pts: { x: number; y: number }[] = [];
        pointers.current.forEach((p) => pts.push(p));
        const d0 = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const mid = localPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
        pinchStart.current = { d0, m0: mid, t0: tRef.current };
      }
    },
    [localPoint],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const prev = pointers.current.get(e.pointerId);
      if (!prev) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.current.size === 1) {
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        drag.current += Math.abs(dx) + Math.abs(dy);
        if (drag.current > 4) {
          setTransform((t) => ({ ...t, x: t.x + dx, y: t.y + dy }));
        }
      } else if (pointers.current.size === 2 && pinchStart.current) {
        drag.current += 10;
        const pts: { x: number; y: number }[] = [];
        pointers.current.forEach((p) => pts.push(p));
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const mid = localPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
        const { d0, m0, t0 } = pinchStart.current;
        const k = Math.min(MAX_K, Math.max(MIN_K, t0.k * (d / Math.max(d0, 1))));
        const f = k / t0.k;
        setTransform({
          k,
          x: mid.x - (m0.x - t0.x) * f,
          y: mid.y - (m0.y - t0.y) * f,
        });
      }
    },
    [localPoint],
  );

  const endPointer = useCallback((e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
  }, []);

  const reset = useCallback(() => setTransform({ x: 0, y: 0, k: 1 }), []);

  return {
    transform,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
    },
    dragDistance: () => drag.current,
    reset,
  };
}
