#!/usr/bin/env node
/**
 * Validates each colour direction's chart pair, the way chartTheme.js's evidence was measured. [round 2, C3]
 *
 * For every palette in index.css (`html[data-palette="…"]`), its two series colours (--color-chart-1,
 * --color-chart-2) and its sequential pair (--color-chart-1, --color-chart-soft) are checked on both theme
 * surfaces:
 *   - the two series apart by CIEDE2000 ΔE ≥ 15 for normal vision, and ≥ 15 under protan and deutan
 *     simulation (Machado et al. 2009, severity 1.0); tritan is reported, not failed, because every chart
 *     carries a legend and a tooltip naming each series (chartTheme.js);
 *   - each series colour a UI mark against the surface: contrast ≥ 3:1 on light and on dark;
 *   - the sequential soft step lighter than the strong one, and ΔE ≥ 10 from it.
 *
 * Prints the measurements (the evidence chartTheme.js quotes) and exits 1 on a failure.
 * Run: node scripts/checkChartPair.js   (wired into `npm run lint`)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const hex = (v) => {
  const m = /#([0-9a-f]{6})/i.exec(v || '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255);
};
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => { const x = Math.max(0, Math.min(1, c)); return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055; };

function toLab(rgb) {
  const [r, g, b] = rgb.map(lin);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 1.0;
  const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}

function deltaE00(c1, c2) {
  const [L1, a1, b1] = toLab(c1);
  const [L2, a2, b2] = toLab(c2);
  const C1 = Math.hypot(a1, b1); const C2 = Math.hypot(a2, b2);
  const Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1; const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1); const C2p = Math.hypot(a2p, b2);
  const h = (a, b) => { const x = Math.atan2(b, a) * 180 / Math.PI; return x < 0 ? x + 360 : x; };
  const h1p = h(a1p, b1); const h2p = h(a2p, b2);
  const dLp = L2 - L1; const dCp = C2p - C1p;
  let dhp = h2p - h1p;
  if (C1p * C2p === 0) dhp = 0; else if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360;
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp * Math.PI) / 360);
  const Lbp = (L1 + L2) / 2; const Cbp = (C1p + C2p) / 2;
  let hbp = h1p + h2p;
  if (C1p * C2p !== 0) hbp = Math.abs(h1p - h2p) > 180 ? (h1p + h2p + 360) / 2 : (h1p + h2p) / 2;
  const T = 1 - 0.17 * Math.cos(((hbp - 30) * Math.PI) / 180) + 0.24 * Math.cos((2 * hbp * Math.PI) / 180)
    + 0.32 * Math.cos(((3 * hbp + 6) * Math.PI) / 180) - 0.2 * Math.cos(((4 * hbp - 63) * Math.PI) / 180);
  const dTheta = 30 * Math.exp(-(((hbp - 275) / 25) ** 2));
  const RC = 2 * Math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7));
  const SL = 1 + (0.015 * (Lbp - 50) ** 2) / Math.sqrt(20 + (Lbp - 50) ** 2);
  const SC = 1 + 0.045 * Cbp; const SH = 1 + 0.015 * Cbp * T;
  const RT = -Math.sin((2 * dTheta * Math.PI) / 180) * RC;
  return Math.sqrt((dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH));
}

// Machado, Oliveira & Fernandes (2009), severity 1.0, in linear RGB.
const CVD = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
const simulate = (rgb, m) => { const l = rgb.map(lin); return m.map((row) => gam(row[0] * l[0] + row[1] * l[1] + row[2] * l[2])); };
const lum = (rgb) => { const [r, g, b] = rgb.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const tokens = (body) => {
  const out = {};
  const re = /--color-([a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let m;
  while ((m = re.exec(body)) !== null) out[m[1]] = m[2].trim();
  return out;
};
const bodies = (selector) => {
  const out = [];
  for (let at = css.indexOf(`${selector} {`); at !== -1; at = css.indexOf(`${selector} {`, at + 1)) {
    const open = css.indexOf('{', at);
    out.push(css.slice(open + 1, css.indexOf('}', open)));
  }
  return out;
};

const base = Object.assign({}, ...bodies('@theme').map(tokens));
const names = [...new Set([...css.matchAll(/html\[data-palette="([a-z-]+)"\] \{/g)].map((m) => m[1]))];
if (names.length === 0) names.push('default');

let failed = 0;
for (const name of names) {
  // The cascade: the palette's light block comes before the dark block, so dark mode is the base, the
  // palette's light values, the base dark values over them, then the palette's own dark values.
  const own = Object.assign({}, ...bodies(`html[data-palette="${name}"]`).map(tokens));
  const ownDark = Object.assign({}, ...bodies(`html[data-palette="${name}"][data-theme="dark"]`).map(tokens));
  const darkOnly = Object.assign({}, ...bodies('html[data-theme="dark"]').map(tokens));
  const light = { ...base, ...own };
  const dark = { ...base, ...own, ...darkOnly, ...ownDark };
  const c1 = hex(light['chart-1']); const c2 = hex(light['chart-2']); const soft = hex(light['chart-soft']);
  if (!c1 || !c2 || !soft) { console.error(`chart pair: ${name} has no --color-chart-1/-2/-soft`); failed += 1; continue; }
  const normal = deltaE00(c1, c2);
  const cvd = Object.fromEntries(Object.entries(CVD).map(([k, m]) => [k, deltaE00(simulate(c1, m), simulate(c2, m))]));
  const fails = [];
  if (normal < 15) fails.push(`normal ΔE ${normal.toFixed(1)} < 15`);
  if (cvd.protan < 15) fails.push(`protan ΔE ${cvd.protan.toFixed(1)} < 15`);
  if (cvd.deutan < 15) fails.push(`deutan ΔE ${cvd.deutan.toFixed(1)} < 15`);
  for (const [theme, set] of [['light', light], ['dark', dark]]) {
    const surface = hex(set.surface);
    for (const [label, c] of [['chart-1', c1], ['chart-2', c2]]) {
      const r = contrast(c, surface);
      if (r < 3) fails.push(`${label} on ${theme} surface ${r.toFixed(2)}:1 < 3:1`);
    }
  }
  if (lum(soft) <= lum(c1)) fails.push('chart-soft is not lighter than chart-1');
  const seq = deltaE00(c1, soft);
  if (seq < 10) fails.push(`sequential ΔE ${seq.toFixed(1)} < 10`);
  console.log(`chart pair [${name}] ${light['chart-1']} / ${light['chart-2']}: ΔE ${normal.toFixed(1)} normal · ${cvd.protan.toFixed(1)} protan · ${cvd.deutan.toFixed(1)} deutan · ${cvd.tritan.toFixed(1)} tritan (legend carries it) · sequential ${seq.toFixed(1)}${fails.length ? `  FAILS: ${fails.join('; ')}` : '  all checks pass'}`);
  if (fails.length) failed += 1;
}
if (failed) process.exit(1);
