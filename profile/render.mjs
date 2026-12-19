import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';

const require = createRequire(import.meta.url);
const c = JSON.parse(await fs.readFile('profile/config.json'));
let d, sample = false;
try { d = JSON.parse(await fs.readFile('profile/data/github.json')); }
catch {
  sample = true;
  const days = [...Array(365)].map((_, i) => [new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), Math.max(0, (i * 7919 % 11) - 5)]);
  d = { commits: 240, prs: 12, issues: 5, stars: 8, repos: 14, total: days.reduce((a, x) => a + x[1], 0), days, langs: { Python: 60, JavaScript: 20, Java: 12, CSS: 8 } };
}
const font = await fs.readFile(require.resolve('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'));
const themes = {
  light: { card: '#F6F8FA', line: '#D0D7DE', text: '#1F2328', sub: '#656D76', s: ['#E6EBF1', '#CFDDEC', '#8FB0D3', '#4F6D8F', '#2B3A4D'] },
  dark: { card: '#161B22', line: '#30363D', text: '#E6EDF3', sub: '#8B949E', s: ['#21262D', '#2B3A4D', '#4F6D8F', '#8FB3D9', '#D0E3F5'] } };
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const rect = (x, y, w, fill, delay, h = w, cls = 'p') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 5}" fill="${fill}"${delay == null ? '' : ` class="${cls}" style="animation-delay:${delay.toFixed(2)}s"`}/>`;
const icon = (slug, x, y, size, fill) => {
  const i = slug && icons['si' + slug[0].toUpperCase() + slug.slice(1)];
  return i ? `<path transform="translate(${x} ${y}) scale(${size / 24})" d="${i.path}" fill="${fill}"/>`
    : `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${fill}" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><path d="M10 6h8v8M6 10v8h8"/></g>`;
};

const G = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 11110 10001 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '11111 00100 00100 00100 00100 00100 11111', J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 01010 00100 00100 00100 01010 10001', Y: '10001 01010 00100 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111' };
const pixel = (word, ox, oy, cell, fill, start) => [...word].flatMap((ch, n) => (G[ch] || '').split(' ').flatMap((row, y) => [...row].map((b, x) => b === '1' ? rect(ox + (n * 6 + x) * cell, oy + y * cell, cell - 2, fill, start + (n * 6 + x) * .03) : ''))).join('');

const names = [];
async function card(name, w, h, draw, usesData = false) {
  names.push(name);
  for (const [mode, t] of Object.entries(themes)) {
    let body = draw(t, mode);
    if (usesData && sample) body += `<text x="${w - 16}" y="${h - 10}" text-anchor="end" font-size="13" fill="${t.sub}">Sample data</text>`;
    const chars = [...new Set((body.match(/>[^<]+</g) || []).join('').replace(/&\w+;/g, '&<>"'))].join('');
    const f = (await subsetFont(font, chars || ' ', { targetFormat: 'woff2' })).toString('base64');
    // 12s loop: build, hold, clear. Resting state is the finished card.
    const css = `@font-face{font-family:M;src:url(data:font/woff2;base64,${f}) format('woff2')}text{font-family:M,monospace}
.p{transform-box:fill-box;transform-origin:center;animation:p 12s infinite backwards}
.d{animation:d 12s infinite backwards}
.l{stroke-dasharray:1;animation:l 12s infinite backwards}
.g{opacity:0;animation:g 12s infinite}
@keyframes p{0%{opacity:0;transform:scale(0)}4%{opacity:1;transform:scale(1.15)}6%,94%{opacity:1;transform:none}98%,100%{opacity:0;transform:scale(0)}}
@keyframes d{0%{opacity:0;transform:translateY(-40px)}7%,94%{opacity:1;transform:none}98%,100%{opacity:0}}
@keyframes l{0%{stroke-dashoffset:1}18%,94%{stroke-dashoffset:0}98%,100%{stroke-dashoffset:1}}
@keyframes g{0%,10%{opacity:0;transform:none}12%{opacity:.35}30%{opacity:.35;transform:translateX(1164px)}32%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
    await fs.writeFile(`profile/cards/${name}-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>${css}</style><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="${t.card}" stroke="${t.line}" stroke-width="2"/>${body}</svg>`);
  }
}
const txt = (x, y, s, fill, size = 20, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
await fs.rm('profile/cards', { recursive: true, force: true });
await fs.mkdir('profile/cards', { recursive: true });

await card('header', 1280, 644, t => {
  let o = '';
  // faint contribution graph across the whole card, rippling in from the left
  for (let x = 0; x < 51; x++) for (let y = 0; y < 11; y++) o += rect(28 + x * 24, 28 + y * 24, 22, t.s[Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 < .82 ? 0 : 1], (x + y) * .012);
  const cols = c.name.length * 6 - 1, cell = 24;
  o += pixel(c.name, 28 + Math.floor((51 - cols) / 2) * cell, 28 + 2 * cell, cell, t.s[3], .9);
  o += `<rect class="g" x="28" y="28" width="60" height="262" fill="#fff"/>`;
  o += txt(640, 338, c.role, t.text, 28, 'text-anchor="middle"') + txt(640, 374, c.tagline, t.s[3], 21, 'text-anchor="middle"') + txt(640, 406, c.location, t.sub, 18, 'text-anchor="middle"');
  o += `<path d="M28 432H1252" stroke="${t.line}" stroke-width="2"/>`;
  c.description.forEach((line, i) => { const y = 470 + i * 36; o += rect(52, y - 13, 14, t.s[3], 1.8 + i * .25) + txt(80, y, line, t.text, 19); });
  return o;
});

await card('about', 1280, 300, t => txt(40, 46, '$ git log --graph', t.sub) + `<path class="l" pathLength="1" d="M56 80V254" stroke="${t.s[3]}" stroke-width="4"/>` + c.about.map(([m, when], i) => {
  const y = 80 + i * 58, hash = crypto.createHash('sha1').update(m).digest('hex').slice(0, 7);
  return rect(46, y - 10, 20, t.s[3], i * .6) + `<g class="d" style="animation-delay:${i * .6}s">${txt(90, y + 6, hash, t.s[3], 18)}${txt(190, y + 6, (i ? '' : '(HEAD -> main) ') + m, t.text, 18)}${txt(1240, y + 6, when, t.sub, 16, 'text-anchor="end"')}</g>`;
}).join(''));

await card('stack', 1280, 40 + Math.ceil(c.stack.length / 8) * 140, t => c.stack.map(([n, slug], i) => {
  const x = 30 + (i % 8) * 154, y = 30 + Math.floor(i / 8) * 140;
  return `<g class="p" style="animation-delay:${(i * .15).toFixed(2)}s">${rect(x, y, 142, t.s[0], null, 128)}${icon(slug, x + 47, y + 22, 48, t.s[3])}${txt(x + 71, y + 106, n, t.text, 16, 'text-anchor="middle"')}</g>`;
}).join(''));

await card('stats', 630, 380, t => txt(30, 44, 'GitHub stats', t.text, 22) + [['commits', d.commits], ['PRs', d.prs], ['issues', d.issues], ['stars', d.stars], ['repos', d.repos]].map(([n, v], i) => {
  const x = 45 + i * 115, k = v ? Math.max(1, Math.min(10, Math.round(Math.log10(v + 1) * 3.5))) : 0;
  return [...Array(k)].map((_, j) => rect(x, 310 - j * 23, 80, t.s[1 + Math.min(3, Math.floor(j / 3))], i * .3 + j * .12, 20, 'd')).join('') + txt(x + 40, 300 - k * 23 + 14, v, t.text, 22, 'text-anchor="middle"') + txt(x + 40, 352, n, t.sub, 16, 'text-anchor="middle"');
}).join(''), true);

await card('languages', 630, 380, t => {
  const all = Object.entries(d.langs).sort((a, b) => b[1] - a[1]);
  const top = all.slice(0, 4), rest = all.slice(4).reduce((a, x) => a + x[1], 0);
  if (rest) top.push(['Other', rest]);
  const sum = top.reduce((a, x) => a + x[1], 0) || 1;
  const pct = top.map(x => x[1] * 100 / sum), n = pct.map(Math.floor);
  if (top.length) pct.map((p, i) => [p % 1, i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - n.reduce((a, b) => a + b, 0)).forEach(([, i]) => n[i]++);
  const shades = [t.s[4], t.s[3], t.s[2], t.s[1], t.sub];
  const cells = n.flatMap((k, i) => Array(k).fill(i));
  return txt(30, 44, 'Languages', t.text, 22) + [...Array(100)].map((_, i) => rect(30 + (i % 10) * 30, 66 + Math.floor(i / 10) * 30, 26, shades[cells[i]] || t.s[0], i * .03)).join('') + top.map(([name], i) => rect(360, 90 + i * 40, 18, shades[i]) + txt(390, 105 + i * 40, `${name} ${n[i]}%`, t.text, 17)).join('');
}, true);

await card('streak', 1280, 260, t => {
  let run = [], best = [], cur = [];
  d.days.forEach((x, i) => { if (x[1]) { run.push(i); if (run.length > best.length) best = [...run]; } else if (i < d.days.length - 1) run = []; });
  cur = run;
  const max = Math.max(1, ...d.days.map(x => x[1])), off = new Date(d.days[0][0]).getUTCDay();
  const range = a => a.length ? `${d.days[a[0]][0]} to ${d.days[a.at(-1)][0]}` : 'none yet';
  return d.days.map(([, v], i) => {
    const k = i + off, at = best.indexOf(i);
    return rect(30 + Math.floor(k / 7) * 16, 70 + (k % 7) * 16, 13, t.s[v ? Math.ceil(v / max * 4) : 0], at < 0 ? null : 1 + at * Math.min(.3, 6 / best.length));
  }).join('') + txt(30, 44, 'Contributions, past year', t.text, 22) + [['total', d.total, ''], ['current streak', `${cur.length} ${cur.length === 1 ? 'day' : 'days'}`, range(cur)], ['longest streak', `${best.length} days`, range(best)]].map(([l, v, r], i) => txt(920, 50 + i * 72, l, t.sub, 15) + txt(920, 78 + i * 72, v, t.s[3], 26) + txt(920, 98 + i * 72, r, t.sub, 13)).join('');
}, true);

await card('projects', 1280, 90, t => pixel('PROJECTS', 40, 24, 7, t.s[3], 0));
for (const [i, p] of c.projects.entries()) await card(`project-${i}`, 630, 240, t => {
  const lines = p.text.match(/.{1,46}(\s|$)/g);
  let x = 30;
  return rect(30, 28, 22, t.s[3], 0) + txt(64, 47, p.name, t.text, 24) + lines.map((l, j) => txt(30, 92 + j * 28, l.trim(), t.sub, 19)).join('') + rect(30, 170, 14, t.s[3], .5) + txt(52, 182, p.lang, t.text, 16) + p.tags.map((g, j) => {
    const w = g.length * 9 + 24, o = `<g class="p" style="animation-delay:${.6 + j * .2}s">${rect(x, 198, w, t.s[0], null, 28)}${txt(x + 12, 217, g, t.text, 15)}</g>`;
    x += w + 10; return o;
  }).join('');
});
for (const [i, [n, , slug]] of c.links.entries()) await card(`link-${i}`, 300, 80, t => `<g class="p">${icon(slug, 70, 24, 32, t.s[3])}</g>` + txt(118, 48, n, t.text, 22));
await card('footer', 1280, 150, t => txt(40, 46, '$ git push origin main', t.text, 22) + [...Array(48)].map((_, i) => rect(40 + i * 25, 68, 21, t.s[3], .5 + i * .1)).join('') + `<g class="p" style="animation-delay:5.6s">${txt(40, 128, 'Everything up-to-date', t.sub, 18)}</g>`);

const pic = (n, alt, w) => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" width="${w}" alt="${esc(alt)}"></picture>`;
const a = (url, inner) => `<a href="${url}">${inner}</a>`;
const md = [
  pic('header', `${c.fullName}, ${c.role}, ${c.location}. ${c.tagline} ${c.description.join('. ')}`, '100%'),
  pic('about', 'About me: ' + c.about.map(x => x[0]).join('; '), '100%'),
  pic('stack', 'Tech stack: ' + c.stack.map(x => x[0]).join(', '), '100%'),
  pic('stats', 'GitHub commits, pull requests, issues, stars and repositories', '49%') + '\n' + pic('languages', 'Languages used in my repositories', '49%'),
  pic('streak', 'Contribution graph and streaks', '100%'),
  pic('projects', 'Projects', '100%'),
  c.projects.map((p, i) => a(`https://github.com/${c.username}/${p.repo}`, pic(`project-${i}`, `${p.name}: ${p.text}`, '49%'))).join('\n'),
  c.links.map(([n, url], i) => a(url, pic(`link-${i}`, n, '32%'))).join('\n'),
  pic('footer', 'git push origin main: Everything up-to-date', '100%')
].map(x => `<p align="center">\n${x}\n</p>`).join('\n');
await fs.writeFile('README.md', md + '\n\n**Certifications:** Wipro TalentNext Java Full Stack, Salesforce Developer Virtual Internship\n');

const page = ['light', 'dark'].map(m => `<div style="background:${m === 'light' ? '#fff' : '#0d1117'};padding:24px"><div style="max-width:846px;margin:auto">${md.replace(/<source[^>]*>/g, '').replace(/-light\.svg/g, `-${m}.svg`)}</div></div>`).join('');
let inline = page;
for (const n of names) for (const m of ['light', 'dark']) inline = inline.replaceAll(`profile/cards/${n}-${m}.svg`, 'data:image/svg+xml;base64,' + (await fs.readFile(`profile/cards/${n}-${m}.svg`)).toString('base64'));
await fs.writeFile('preview.html', '<!doctype html><meta charset="utf-8"><body style="margin:0">' + inline);
console.log('Rendered', names.length * 2, 'cards.', sample ? '(sample data)' : '');
