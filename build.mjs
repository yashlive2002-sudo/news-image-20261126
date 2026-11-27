// Builds entry.png: reads news.json, lays out a one-page "THE WORLD TODAY" front page as HTML
// (design/front.html), and screenshots it at 1024x1024 with headless Microsoft Edge.
// Run once on a machine with Edge; main.ts then ships the committed PNG unchanged.
//
//   node build.mjs

import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const here = resolve(import.meta.dirname);
const news = JSON.parse(readFileSync(join(here, 'news.json'), 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The deck may carry <strong> for emphasis; keep that tag and escape everything else.
const deck = (s) => esc(s).replace(/&lt;(\/?)strong&gt;/g, '<$1strong>');

const THEMES = {
  dip: { ink: '#1f4e8c', label: 'WORLD' },
  me: { ink: '#a3461a', label: 'MIDEAST · AFRICA' },
  mkt: { ink: '#1d6b4a', label: 'MARKETS' },
  sci: { ink: '#6b2c86', label: 'HEALTH · SCIENCE' },
};
const theme = (t) => THEMES[t] ?? { ink: '#333', label: '' };

const lead = news.lead;
const stories = news.stories.slice(0, 5);
const index = news.index.slice(0, 6);

const statHtml = lead.stats
  .slice(0, 3)
  .map((s) => `<div class="stat"><div class="num">${esc(s.value)}</div><div class="lbl">${esc(s.label)}</div></div>`)
  .join('');

const storyHtml = stories
  .map((s) => {
    const t = theme(s.theme);
    return `<article class="story" style="--ink:${t.ink}">
  <div class="kick">${esc(s.kicker)}</div>
  <div class="big">${esc(s.big)}</div>
  <h3>${esc(s.headline)}</h3>
  <p>${esc(s.body)}</p>
</article>`;
  })
  .join('');

const indexHtml = index.map((line, i) => `<li><b>${i + 1}</b><span>${esc(line)}</span></li>`).join('');

const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>THE WORLD TODAY — ${esc(news.dateLong)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1024px; height: 1024px; overflow: hidden; }
  body { background: #f6f1e6; color: #161411; font-family: Georgia, 'Times New Roman', serif; padding: 22px 30px 0; display: flex; flex-direction: column; }

  header { text-align: center; border-bottom: 3px double #161411; padding-bottom: 6px; }
  .ear { display: flex; justify-content: space-between; font: 600 12px/1 'Segoe UI', Arial, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #4a443b; border-bottom: 1px solid #161411; padding-bottom: 6px; }
  .mast { font: 900 84px/1 'Times New Roman', Georgia, serif; letter-spacing: .02em; margin: 8px 0 4px; }
  .dateline { font: italic 17px/1.2 Georgia, serif; color: #2b2722; }

  .lead { display: grid; grid-template-columns: 1fr 330px; gap: 22px; padding: 14px 0 14px; border-bottom: 2px solid #161411; }
  .lead .kick { font: 700 13px/1 'Segoe UI', Arial, sans-serif; letter-spacing: .12em; text-transform: uppercase; color: #b3261e; }
  .lead h1 { font: 700 84px/.92 Bahnschrift, 'Arial Narrow', Impact, sans-serif; letter-spacing: -.01em; margin: 10px 0 14px; }
  .lead .deck { font: 22px/1.36 Georgia, serif; color: #2b2722; }
  .lead .deck strong { color: #b3261e; }
  .stats { display: flex; flex-direction: column; gap: 8px; }
  .stat { display: flex; align-items: baseline; gap: 12px; border-left: 6px solid #b3261e; background: #ece4d2; padding: 10px 14px; }
  .stat .num { font: 700 60px/1 Bahnschrift, 'Arial Narrow', Impact, sans-serif; color: #b3261e; white-space: nowrap; min-width: 96px; flex: none; }
  .stat .lbl { font: 600 14px/1.15 'Segoe UI', Arial, sans-serif; text-transform: uppercase; letter-spacing: .04em; color: #2b2722; }

  .grid { display: grid; grid-template-columns: repeat(5, 1fr); padding: 14px 0; border-bottom: 2px solid #161411; flex: 1; }
  .story { padding: 0 12px; border-left: 1px solid #b9ae98; }
  .story:first-child { padding-left: 0; border-left: none; }
  .story:last-child { padding-right: 0; }
  .story .kick { font: 700 10.5px/1.2 'Segoe UI', Arial, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: var(--ink); border-top: 4px solid var(--ink); padding-top: 6px; }
  .story .big { font: 700 50px/1 Bahnschrift, 'Arial Narrow', Impact, sans-serif; color: var(--ink); margin: 12px 0 8px; white-space: nowrap; }
  .story h3 { font: 700 21px/1.08 Bahnschrift, 'Arial Narrow', Arial, sans-serif; margin-bottom: 9px; }
  .story p { font: 17px/1.45 Georgia, serif; color: #2b2722; }

  .index { padding: 14px 0 14px; }
  .index h4 { font: 700 13px/1 'Segoe UI', Arial, sans-serif; letter-spacing: .16em; text-transform: uppercase; margin-bottom: 10px; }
  .index ol { list-style: none; display: grid; grid-template-columns: 1fr 1fr; grid-auto-flow: column; grid-template-rows: repeat(3, auto); column-gap: 30px; row-gap: 8px; }
  .index li { display: flex; gap: 10px; align-items: baseline; font: 18px/1.25 Georgia, serif; border-bottom: 1px dotted #b9ae98; padding-bottom: 6px; }
  .index li b { font: 700 20px/1 Bahnschrift, 'Arial Narrow', Impact, sans-serif; color: #b3261e; min-width: 14px; }

  footer { background: #161411; color: #f6f1e6; margin: 0 -30px; padding: 11px 30px; display: flex; justify-content: space-between; font: 600 12px/1 'Segoe UI', Arial, sans-serif; letter-spacing: .12em; text-transform: uppercase; }
</style></head>
<body>
<header>
  <div class="ear"><span>World Edition</span><span>Front Page · Daily Briefing</span><span>Late News</span></div>
  <div class="mast">THE WORLD TODAY</div>
  <div class="dateline">${esc(news.dateLong)}</div>
</header>
<section class="lead">
  <div>
    <div class="kick">${esc(lead.kicker)}</div>
    <h1>${esc(lead.headline)}</h1>
    <p class="deck">${deck(lead.deck)}</p>
  </div>
  <div class="stats">${statHtml}</div>
</section>
<section class="grid">${storyHtml}</section>
<section class="index"><h4>Index · In Brief</h4><ol>${indexHtml}</ol></section>
<footer><span>${esc(news.footerRegions)}</span><span>THE WORLD TODAY · ${esc(news.dateLong)}</span></footer>
</body></html>
`;

mkdirSync(join(here, 'design'), { recursive: true });
const htmlPath = join(here, 'design', 'front.html');
writeFileSync(htmlPath, html);

const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find((p) => existsSync(p));
if (!EDGE) throw new Error('Microsoft Edge not found');

const profile = mkdtempSync(join(tmpdir(), 'twt-edge-'));
const out = join(here, 'entry.png');
try {
  execFileSync(EDGE, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--mute-audio',
    '--force-device-scale-factor=1', '--window-size=1024,1024', `--user-data-dir=${profile}`,
    `--screenshot=${out}`, pathToFileURL(htmlPath).href,
  ], { stdio: 'ignore', timeout: 60000 });
} finally {
  rmSync(profile, { recursive: true, force: true });
}

const png = readFileSync(out);
console.log(`entry.png: ${png.readUInt32BE(16)}x${png.readUInt32BE(20)}, ${statSync(out).size} bytes`);
