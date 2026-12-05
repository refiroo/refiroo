#!/usr/bin/env node
// Captures the guide's screenshots from the reference instance (guide/reference). See _waves/*.screens.json.
// Usage: node guide/tools/screens.mjs [--file PILOT.screens.json] [--only a,b] [--pictures a,b] [--keep-going] [--scheme dark] [--list]
// --pictures a,b: every screen of --only still runs (its steps make the state the next one needs), but only a and b are saved as pictures.
// An action {"state": "<name>"} makes or undoes a state through the API (tools/screen-states.py); after steps of that kind also run when a screen fails.
// Reuses the Playwright installed in frontend/ (no second framework). Signs in through the engine's own
// sign-in form as the reference administrator (GUIDE_ADMIN_EMAIL / GUIDE_ADMIN_PASSWORD in
// guide/reference/.env). A screen with "as": "<role>" signs in with GUIDE_<ROLE>_EMAIL / GUIDE_<ROLE>_PASSWORD
// instead ("approver", "contributor", ...); one session per role is reused. Light theme; 1440 px wide unless a screen names another width.
// --scheme dark: the browser's colour scheme and the app's own Appearance setting (localStorage rdm:theme:v1) are dark, and the file is
// written as <name>-dark.png beside the light one (the website's dark screenshots, W5). Without the flag nothing changes.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const GUIDE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(GUIDE, '..');
const OUT = path.join(GUIDE, 'public', 'screens');
const { chromium } = createRequire(path.join(REPO, 'frontend', 'package.json'))('playwright');

// A screen with "setup": true only runs its steps (no picture): it makes a state a later screen needs.
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(`--${k}`); return i < 0 ? null : args[i + 1] ?? true; };
const file = path.resolve(path.join(GUIDE, '_waves'), opt('file') || 'PILOT.screens.json');
const scheme = opt('scheme') || 'light';
if (!['light', 'dark'].includes(scheme)) { console.error(`--scheme takes light or dark, not ${scheme}`); process.exit(1); }
const pictures = opt('pictures') ? String(opt('pictures')).split(',') : null;
const only = opt('only') ? String(opt('only')).split(',') : null;
// A failed screen stops the run: a later screen may rely on the state it should have made, and its clicks would then act on
// the wrong state (2026-11-12: a Confirm migrated a workspace after the edit before it had failed). --keep-going runs on,
// for files whose screens do not build on each other.
const keepGoing = args.includes('--keep-going');
const spec = JSON.parse(fs.readFileSync(file, 'utf8'));
const screens = spec.screens.filter((s) => !only || only.includes(s.name));
if (args.includes('--list')) { for (const s of spec.screens) console.log(`${s.name}\t${s.width ?? 1440}\t${s.shows}`); process.exit(0); }

const env = Object.fromEntries(fs.readFileSync(path.join(GUIDE, 'reference', '.env'), 'utf8').split('\n')
  .filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const BASE = spec.base || env.PUBLIC_URL || 'http://localhost:8480';

// Locator spec: {role,name,exact} | {text,exact} | {label} | {placeholder} | {css}; "in" scopes it; "nth" picks one.
function locate(page, s) {
  let root = s.in ? locate(page, s.in) : page;
  let l;
  if (s.role) l = root.getByRole(s.role, { name: s.name, exact: s.exact });
  else if (s.text) l = root.getByText(s.text, { exact: s.exact });
  else if (s.label) l = root.getByLabel(s.label, { exact: s.exact });
  else if (s.placeholder) l = root.getByPlaceholder(s.placeholder);
  else if (s.css) l = root.locator(s.css);
  else throw new Error(`bad locator ${JSON.stringify(s)}`);
  return s.nth != null ? l.nth(s.nth) : l.first();
}

async function newSession(browser, width, height, who = 'ADMIN') {
  const context = await browser.newContext({ viewport: { width, height: height ?? (width < 600 ? 844 : 900) }, colorScheme: scheme, locale: 'en-US' });
  if (scheme === 'dark') await context.addInitScript(() => { try { localStorage.setItem('rdm:theme:v1', '"dark"'); } catch { /* storage blocked */ } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(BASE + '/');
  await page.getByLabel('E-mail address').fill(env[`GUIDE_${who}_EMAIL`]);
  await page.getByLabel('Password').fill(env[`GUIDE_${who}_PASSWORD`]);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  // Signed in once the form is gone: a person with one workspace may land elsewhere than the workspace list.
  await page.getByLabel('Password').waitFor({ state: 'detached' });
  await page.waitForTimeout(1500);
  return { context, page };
}

// "{draft:Name}" in an address is the ID of the model draft of that name (the newest one), "{release:key@version}" the ID of
// that installed release, "{job:kind}" the newest completed job of that kind ("{job:kind:state}" the newest in that state), "{cs:Name}" the ID of the newest change set whose name begins so in Graubünden ("name@workspace-key" for another workspace), "{person:Name}" the ID of the person of that name; all looked up through the API.
function resolveDrafts(address) {
  return address.replace(/\{(draft|release|cs|job|person):([^}]+)\}/g, (_, what, name) =>
    execFileSync('python3', [path.join(GUIDE, 'tools', 'screen-states.py'), `${what}-id`, name], { encoding: 'utf8' }).trim());
}

async function act(page, a) {
  if (a.goto) await page.goto(BASE + resolveDrafts(a.goto));
  else if (a.click) await locate(page, a.click).click(a.modifiers ? { modifiers: a.modifiers } : {});
  else if (a.rightClick) await locate(page, a.rightClick).click({ button: 'right' });
  else if (a.hover) await locate(page, a.hover).hover();
  else if (a.drag) await locate(page, a.drag).dragTo(locate(page, a.to));
  else if (a.check) await locate(page, a.check).check();
  else if (a.fill) await locate(page, a.fill).fill(a.value);
  else if (a.focusedFill != null) await page.locator('input:focus').fill(a.focusedFill);
  else if (a.select) await locate(page, a.select).selectOption({ label: a.value });
  else if (a.upload) await locate(page, a.upload).setInputFiles(path.resolve(REPO, a.value)); // a file chooser; value is a path from the repo root
  else if (a.press) await page.keyboard.press(a.press);
  // A native <select> cannot be photographed open: show its options (and group headings) as a list, "rows" of them at most.
  else if (a.expand) await locate(page, a.expand).evaluate((e, rows) => { e.size = Math.min(e.querySelectorAll('option, optgroup').length, rows ?? 14); }, a.rows);
  else if (a.waitFor) await locate(page, a.waitFor).waitFor(a.timeout ? { timeout: a.timeout } : {}); // "timeout": ms, for slow work such as an AI request
  else if (a.scrollTo) {
    await locate(page, a.scrollTo).evaluate((e, off) => { e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -(off ?? 0)); }, a.offset ?? 90);
  } else if (a.scrollEnd) await locate(page, a.scrollEnd).evaluate((e) => e.scrollIntoView({ block: 'end' }));
  else if (a.wait) await page.waitForTimeout(a.wait);
  // A state the instance does not hold on its own, made or undone through the API (guide/tools/screen-states.py).
  else if (a.state) execFileSync('python3', [path.join(GUIDE, 'tools', 'screen-states.py'), a.state, ...(a.arg ? [a.arg] : [])], { stdio: 'inherit' });
  else throw new Error(`bad action ${JSON.stringify(a)}`);
}

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const sessions = {};
const results = [];
try {
  for (const s of screens) {
    const width = s.width ?? 1440;
    const key = (id) => `${id}:${width}:${s.height ?? ''}:${s.as ?? ''}`;
    const get = async (id = 'a') => (sessions[key(id)] ??= await newSession(browser, width, s.height, (s.as || 'admin').toUpperCase()));
    try {
      const a = await get('a');
      for (const step of s.actions ?? []) {
        const who = await get(step.session ?? 'a');
        try { await act(who.page, step); } catch (e) { throw new Error(`step ${JSON.stringify(step)}: ${e.message.split('\n')[0]}`); }
        if (!step.wait && !step.waitFor) await who.page.waitForTimeout(step.settle ?? 400);
      }
      await a.page.mouse.move(width - 5, 5); // no hover state on the picture
      await a.page.waitForTimeout(700);
      const missing = [];
      for (const t of s.expect ?? []) {
        const l = a.page.getByText(t, { exact: false }).filter({ visible: true });
        if (!(await l.count().catch(() => 0))) missing.push(t);
      }
      if (!s.setup && (!pictures || pictures.includes(s.name))) await a.page.screenshot({ path: path.join(OUT, `${s.name}${scheme === 'dark' ? '-dark' : ''}.png`) }); // "setup": a recipe that only makes a state
      for (const step of s.after ?? []) { const who = await get(step.session ?? 'a'); await act(who.page, step); await who.page.waitForTimeout(step.settle ?? 400); }
      results.push({ name: s.name, ok: !missing.length, note: missing.length ? `not visible: ${missing.join(' | ')}` : '' });
    } catch (e) {
      // A failed screen still undoes the states it made through the API.
      for (const step of (s.after ?? []).filter((x) => x.state)) { try { await act(null, step); } catch { /* reported by the next run */ } }
      results.push({ name: s.name, ok: false, note: String(e.message).split('\n')[0] });
      if (!keepGoing) {
        const left = screens.slice(screens.indexOf(s) + 1).map((x) => x.name);
        if (left.length) results.push({ name: `${left.length} later screen(s) not run`, ok: false, note: `${left.join(', ')} (--keep-going runs them)` });
        break;
      }
    }
  }
} finally {
  await browser.close();
}
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}${r.note ? ` - ${r.note}` : ''}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
