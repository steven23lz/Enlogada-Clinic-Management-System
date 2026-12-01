/**
 * Every screen, photographed, with an inventory of its words. [round 2, Part C]
 *
 *   CHECK_URL=http://localhost:5174 OUT=../docs/round2-ui/shots node scripts/screenshotScreens.mjs
 *
 * Walks what check:widths walks (public pages, the patient portal and its booking dialog, every sidebar
 * screen of each seeded staff role), at 1280 and 360 px in light and dark, saving a PNG of each view and
 * `inventory.json`: per screen, its headings, buttons, labels and empty states, for a wording audit.
 * ONLY: comma list of view keys to photograph (e.g. "light-admin-today"); WIDTHS and SCHEMES narrow it.
 */
import pw from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { completeTwoStepInBrowser } from '../tests/e2e/helpers/twoStep.js';

const { chromium } = pw;
const BASE = process.env.CHECK_URL || 'http://localhost:5173';
const OUT = path.resolve(process.env.OUT || 'test-results/screens');
const WIDTHS = (process.env.WIDTHS || '1280,360').split(',').map(Number);
const SCHEMES = (process.env.SCHEMES || 'light,dark').split(',');
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
// PALETTE: photograph a colour direction other than the one index.html sets (sage, teal, azure).
const PALETTE = process.env.PALETTE || null;
const PREFIX = PALETTE ? `${PALETTE}-` : '';
fs.mkdirSync(OUT, { recursive: true });
const inventory = {};

const words = (page) => page.evaluate(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const text = (sel) => [...new Set([...document.querySelectorAll(sel)].filter(vis)
    .map((e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean))];
  return {
    headings: text('h1, h2, h3'),
    buttons: text('button, [role="tab"], a[role="button"]').slice(0, 80),
    labels: text('label, .field-label, th').slice(0, 80),
    empty: text('[data-testid*="empty"], .empty-state'),
    nav: text('[data-nav-id]'),
  };
});

async function shoot(page, key) {
  if (ONLY && !ONLY.has(key)) return;
  // The portal's tab bar is fixed to the bottom on a phone, and a full-page photograph lays it over the middle.
  await page.addStyleTag({ content: '[data-testid="portal-tab-bar"]{position:static !important}' }).catch(() => {});
  // Set here, on the loaded page: the parser applies index.html's own data-palette over an earlier one.
  if (PALETTE) {
    await page.evaluate((p) => document.documentElement.setAttribute('data-palette', p), PALETTE);
    await page.waitForTimeout(200);
  }
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: w < 600 ? 780 : 860 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `${PREFIX}${key}-${w}.png`), fullPage: true }).catch((e) => console.error('SHOT', key, w, e.message));
  }
  await page.setViewportSize({ width: 1280, height: 860 });
  inventory[key] = await words(page).catch(() => null);
}

async function signIn(page, email) {
  await page.goto(BASE);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(BASE);
  await page.getByText('Sign In', { exact: true }).first().click();
  await page.waitForTimeout(1500);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', 'Password123!');
  await page.locator('button[type="submit"]').last().click();
  await completeTwoStepInBrowser(page, email);
  await page.waitForFunction(() => localStorage.getItem('token'), null, { timeout: 30000 });
  await page.waitForTimeout(2500);
}

const b = await chromium.launch();
for (const scheme of SCHEMES) {
  // Reduced motion: the public pages reveal on scroll, and a full-page photograph scrolls nothing.
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: scheme, reducedMotion: 'reduce' });
  if (PALETTE) {
    await ctx.addInitScript((p) => {
      const set = () => document.documentElement.setAttribute('data-palette', p);
      set();
      document.addEventListener('DOMContentLoaded', set);
    }, PALETTE);
  }
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  for (const [q, name] of [['', 'home'], ['?legal=privacy', 'privacy']]) {
    await page.goto(`${BASE}/${q}`); await page.waitForTimeout(1500);
    await shoot(page, `${scheme}-public-${name}`);
  }
  await page.goto(BASE); await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Services', exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(1500);
  await shoot(page, `${scheme}-public-services`);

  await signIn(page, 'client@enlogada.com');
  for (const tab of ['Home', 'Visits', 'Results', 'Payments', 'Profile']) {
    await page.getByRole('tab', { name: tab, exact: true }).first().click().catch(() => {});
    await page.waitForTimeout(1500);
    await shoot(page, `${scheme}-portal-${tab.toLowerCase()}`);
  }
  await page.getByRole('tab', { name: 'Home', exact: true }).first().click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Book a visit' }).first().click().catch(() => {});
  await page.waitForTimeout(1500);
  await shoot(page, `${scheme}-portal-booking`);
  await page.keyboard.press('Escape');

  for (const email of ['receptionist@enlogada.com', 'cashier@enlogada.com', 'lab@enlogada.com', 'ultrasound@enlogada.com', 'xray@enlogada.com', 'clinicadmin@enlogada.com', 'admin@enlogada.com']) {
    await signIn(page, email);
    const role = email.split('@')[0];
    const ids = await page.locator('[data-nav-id]').evaluateAll((els) => [...new Set(els.map((e) => e.dataset.navId))]);
    for (const id of ids) {
      await page.locator(`[data-nav-id="${id}"]`).first().click().catch(() => {});
      await page.waitForTimeout(1800);
      await shoot(page, `${scheme}-${role}-${id}`);
    }
  }
  await ctx.close();
}
await b.close();
fs.writeFileSync(path.join(OUT, 'inventory.json'), JSON.stringify(inventory, null, 1));
console.log(`${Object.keys(inventory).length} views in ${OUT}`);
