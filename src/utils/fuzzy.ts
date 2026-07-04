/**
 * Lightweight fuzzy scorer: exact substring beats prefix beats scattered
 * subsequence. Returns -1 when the query is not a subsequence at all.
 */
export function fuzzyScore(query: string, target: string): number {
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  if (!q) return -1;

  const idx = t.indexOf(q);
  if (idx === 0) return 200 - t.length;
  if (idx > 0) return 120 - idx;

  let ti = 0;
  let gaps = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return -1;
    gaps += found - ti;
    ti = found + 1;
  }
  return 60 - gaps;
}
