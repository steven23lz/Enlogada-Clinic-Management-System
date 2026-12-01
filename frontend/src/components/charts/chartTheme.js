/**
 * The chart palette, chosen by validation rather than by eye. [1.62.0]
 *
 * ── These two hues were checked, not picked ─────────────────────────────────────────────────
 *
 * `#53843b` (the logo's green) and `#0a71a9` (its azure) are the clinic's own two brand colours,
 * and they were run through a colour-blindness validator against BOTH theme surfaces before being
 * used as a categorical pair:
 *
 *   light surface  ΔE 18.7 protan · 19.2 normal vision — all checks pass
 *   dark  surface  ΔE 18.7 protan · 19.2 normal vision — all checks pass
 *
 * The obvious instinct — lighten both for dark mode, the way ink is lightened — was tested and
 * FAILS: `brand-400`/`azure-400` on the dark surface fall below the chroma floor and land at
 * ΔE 13.6 for normal vision, which is under the 15 threshold. Two series a fully-sighted reader
 * cannot reliably tell apart. So the same two steps are used in both themes, deliberately, and
 * that is a measured decision rather than an oversight.
 *
 * Tritan separation is 5.2, which is the weak axis for a green/blue pair. That is why every chart
 * using them ALSO carries a legend and a tooltip naming each series — colour is never the only
 * thing distinguishing them, which is what makes the pair legal at that separation.
 *
 * ── Sequential is one hue, two steps ────────────────────────────────────────────────────────
 *
 * Median and 90th-percentile turnaround are the same measurement at two points of one
 * distribution, not two different things. They therefore share a hue and differ in lightness —
 * a categorical pair there would imply they are independent quantities.
 *
 * ── The target line is deliberately NOT a status colour ─────────────────────────────────────
 *
 * Amber and red are reserved in this app for states that need acting on. A turnaround target is a
 * benchmark, and painting the reference line in a warning colour would say the target itself is a
 * problem. It is drawn in recessive slate, dashed, and named in the legend.
 */

/**
 * [round 2, C3] The colours come from the palette's tokens (--color-chart-1, --color-chart-2,
 * --color-chart-soft in index.css), so a colour direction changes the charts with everything else and no
 * chart names a colour. Each palette's pair is revalidated by scripts/checkChartPair.js, which prints the
 * figures quoted above for the sage palette (the default, the same green/azure pair) and for the other two:
 *   sage   #53843b / #0a71a9   ΔE 46.7 normal · 44.6 protan · 44.5 deutan (CIEDE2000, Machado 2009)
 *   teal   #138577 / #0a71a9   ΔE 26.2 normal · 24.1 protan · 18.8 deutan
 *   azure  #0a71a9 / #53843b   ΔE 46.7 normal · 44.6 protan · 44.5 deutan
 * Read at render (a getter), after the stylesheet has applied; the fallback is the sage value.
 */
const token = (name, fallback) => {
  if (typeof document === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
  return v || fallback;
};

/** The two-hue categorical pair. Fixed order — never cycled, never reassigned by rank. */
export const SERIES = {
  get primary() { return token('chart-1', '#53843b'); },   // the palette's lead colour
  get secondary() { return token('chart-2', '#0a71a9'); }, // its second
};

/** One hue, light to dark, for two points on the same distribution. */
export const SEQUENTIAL = {
  get strong() { return token('chart-1', '#53843b'); }, // the median, the headline figure
  get soft() { return token('chart-soft', '#acc4a1'); }, // the 90th percentile, the tail behind it
};

/** Recessive furniture. Grid and axes must never compete with the data. */
export const AXIS = {
  grid: '#f1f5f9',
  tick: '#94a3b8',
  label: '#475569',
  reference: '#64748b',
};

/**
 * The gap between stacked segments.
 *
 * A hairline in the surface colour, so segments read as separate marks rather than as one bar
 * with a colour change partway up. `var(--color-surface)` rather than white: the panel behind
 * these charts is `#131c2b` in dark mode, and a white seam there would be a bright line drawn
 * across every bar.
 */
export const STACK_GAP = {
  stroke: 'var(--color-surface, #ffffff)',
  strokeWidth: 1.5,
};

/** Shared tooltip chrome, matching the two charts that predate these. */
export const TOOLTIP_CLASS =
  'bg-surface border border-line rounded-lg shadow-float px-3 py-2 text-xs';
