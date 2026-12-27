import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';
const require = createRequire(import.meta.url);
const c = JSON.parse(await fs.readFile('profile/config.json'));
const fm = await fs.readFile(require.resolve('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2'));
const fh = await fs.readFile(require.resolve('@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2'));
let d, sample = false;
try { d = JSON.parse(await fs.readFile('profile/data/github.json')); } catch {
  sample = true;
  const days = [...Array(365)].map((_, i) => { const dt = new Date(Date.now() - (364 - i) * 864e5), r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, wd = dt.getUTCDay(); return [dt.toISOString().slice(0, 10), wd % 6 === 0 ? (r > .85 ? 1 : 0) : (r > .45 ? Math.floor(r * 5) : 0)]; });
  d = { commits: 196, prs: 12, issues: 5, stars: 8, repos: 14, followers: 5, years: 4, total: days.reduce((a, x) => a + x[1], 0), days, langs: { Python: 60, JavaScript: 20, Java: 12, CSS: 8 } };
}
let av = null;
try { av = (await sharp('profile/data/avatar.jpg').resize(340, 340, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toBuffer()).toString('base64'); } catch { console.log('No avatar: using initials.'); }

const PRE = {
  emerald: { INK: '#050505', PN: '#0E100F', LN: '#232826', TX: '#F0FAF4', SB: '#9DB3A8', A: ['#34D399', '#A3E635', '#6EE7B7', '#FACC15'], GR: ['#A7F3D0', '#34D399', '#A3E635'] },
  copper: { INK: '#050505', PN: '#100D0B', LN: '#292320', TX: '#F8EFE6', SB: '#A89C90', A: ['#E8833A', '#F4B183', '#FFD9A8', '#C96A2B'], GR: ['#FFD9A8', '#F4A261', '#E8833A'] },
  silver: { INK: '#050505', PN: '#0F0F10', LN: '#27272A', TX: '#F4F4F5', SB: '#A1A1AA', A: ['#E5E7EB', '#9CA3AF', '#FACC15', '#D1D5DB'], GR: ['#FFFFFF', '#E5E7EB', '#9CA3AF'] },
  goldteal: { INK: '#050505', PN: '#0E0F0F', LN: '#252827', TX: '#F6F2E8', SB: '#A3A89F', A: ['#FFC83D', '#2DD4BF', '#FFE8A3', '#FF9F1C'], GR: ['#FFE08A', '#FFC83D', '#FF9F1C'] },
  mintlemon: { INK: '#050505', PN: '#0D100F', LN: '#232927', TX: '#F2FBF8', SB: '#9FB5AE', A: ['#5EEAD4', '#FDE047', '#99F6E4', '#FACC15'], GR: ['#99F6E4', '#5EEAD4', '#FDE047'] },
  gold: { INK: '#050505', PN: '#0F0F0F', LN: '#262626', TX: '#F5F0E6', SB: '#A39E92', A: ['#FFC83D', '#FF9F1C', '#FFE8A3', '#E8B04A'], GR: ['#FFE08A', '#FFC83D', '#FF9F1C'] },
  lemon: { INK: '#050505', PN: '#101010', LN: '#262626', TX: '#FAF7EA', SB: '#A8A494', A: ['#FFE14D', '#F7B801', '#FFF3B0', '#C9A227'], GR: ['#FFF3B0', '#FFE14D', '#F7B801'] },
  ember: { INK: '#050505', PN: '#0F0F0F', LN: '#272727', TX: '#F7F1E8', SB: '#A59F95', A: ['#FFD60A', '#FF8A3D', '#FFF1B8', '#FFB454'], GR: ['#FFE066', '#FFB020', '#FF7A1A'] },
  aurora: { INK: '#0A0F1C', PN: '#111833', LN: '#1E2742', TX: '#E8EEFC', SB: '#8A97B8', A: ['#22D3EE', '#A78BFA', '#A3E635', '#FB7185'], GR: ['#22D3EE', '#A78BFA', '#FB7185'] },
  spectrum: { INK: '#0B0B12', PN: '#14141F', LN: '#242436', TX: '#F2F2FA', SB: '#9A9AB5', A: ['#FF5C7A', '#FFD60A', '#3DDC97', '#4DA3FF'], GR: ['#FF5C7A', '#FF9F43', '#FFD60A', '#3DDC97', '#4DA3FF', '#A78BFA'] },
  sunset: { INK: '#130B14', PN: '#1D1120', LN: '#2E1B30', TX: '#FCEFE6', SB: '#B49AAE', A: ['#FBBF24', '#FB7185', '#C084FC', '#60A5FA'], GR: ['#FBBF24', '#FB7185', '#C084FC', '#60A5FA'] },
  pastel: { INK: '#0B1220', PN: '#121B2E', LN: '#1F2C45', TX: '#EAF2FF', SB: '#8EA0C0', A: ['#7DD3FC', '#6EE7B7', '#C4B5FD', '#FDBA74'], GR: ['#7DD3FC', '#6EE7B7', '#C4B5FD', '#F9A8D4'] },
  github: { INK: '#0D1117', PN: '#161B22', LN: '#30363D', TX: '#E6EDF3', SB: '#8B949E', A: ['#58A6FF', '#3FB950', '#D2A8FF', '#FF7B72'], GR: ['#58A6FF', '#D2A8FF', '#FF7B72', '#FFA657'] },
  candy: { INK: '#111111', PN: '#1A1A1A', LN: '#2C2C2C', TX: '#F5F5F5', SB: '#9A9A9A', A: ['#FF4D8D', '#FFE14D', '#2EE6A8', '#3DA9FF'], GR: ['#FF4D8D', '#FFE14D', '#2EE6A8', '#3DA9FF'] } };
const PS = PRE[process.env.THEME || c.theme] || PRE.gold;
const { INK, PN, LN, TX, SB, GR } = PS, [CY, VI, LI, CO] = PS.A, ACC = PS.A;
const NC = (process.env.NAME_COLORS || (c.nameColors || []).join(',')).split(',').filter(Boolean);
const NCSTOPS = NC.map((col, i) => `<stop offset="${(NC.length > 1 ? i / (NC.length - 1) : 0).toFixed(2)}" stop-color="${col}"/>`).join('');
const NAMEFILL = NC.length ? 'url(#gnm)' : 'url(#gn)';
const STOPS = GR.map((col, i) => `<stop offset="${(i / (GR.length - 1)).toFixed(2)}" stop-color="${col}"/>`).join('');
const mixc = (a, b, t) => { const x = [0, 2, 4].map(i => parseInt(a.slice(1 + i, 3 + i), 16)), y = [0, 2, 4].map(i => parseInt(b.slice(1 + i, 3 + i), 16)); return '#' + x.map((v, k) => Math.round(v + (y[k] - v) * t).toString(16).padStart(2, '0')).join(''); };
const RAMP = [mixc(INK, CY, .08), mixc(INK, CY, .3), mixc(INK, CY, .6), CY, mixc(CY, '#ffffff', .65)];
const esc = s => String(s).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
const T = (x, y, s, fill = TX, size = 18, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
const H = (x, y, s, fill, size, extra = '') => T(x, y, s, fill, size, `class="h" ${extra}`);
const hexRgb = h => [0, 2, 4].map(i => parseInt(h.replace('#', '').slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const grad = f => { const p = Math.min(.9999, Math.max(0, f)) * (GR.length - 1), i = Math.floor(p), a = hexRgb(GR[i]), b = hexRgb(GR[i + 1]); return toHex(a.map((v, k) => v + (b[k] - v) * (p - i))); };
const wrap = (s, n) => s.split(' ').reduce((l, w) => { const t = l.at(-1); if (t && (t + ' ' + w).length <= n) l[l.length - 1] = t + ' ' + w; else l.push(w); return l; }, []);
const slugOf = n => (c.stack.find(s => s[0] === n) || [])[1];
const siOf = slug => slug && icons['si' + slug[0].toUpperCase() + slug.slice(1)];
const fallback = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s / 24})" fill="none" stroke="${f}" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><path d="M10 6h8v8M6 10v8h8"/></g>`;
const icon = (slug, x, y, s, f) => { const i = siOf(slug); return i ? `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${i.path}" fill="${f}"/>` : fallback(x, y, s, f); };
const lg = v => Math.log10(v + 1);
const fmtD = (s, o = { month: 'short', day: 'numeric' }) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });
const pop = (an, a, extra = '') => an(a, a + 5, 'opacity:0;transform:translateY(14px) scale(.96)', 'opacity:1;transform:none', 'ease-out', 'transform-box:fill-box;transform-origin:center;' + extra);

await fs.rm('profile/cards', { recursive: true, force: true });
await fs.mkdir('profile/cards', { recursive: true });
const names = [];
async function card(name, w, h, fn, live = false) {
  names.push(name);
  let css = '', n = 0;
  const an = (a, b, from, to, timing = 'ease-out', extra = '') => { const id = 'k' + n++; css += `@keyframes ${id}{0%,${a}%{${from}}${b}%,92%{${to}}97%,100%{${from}}}`; return `style="animation:${id} 12s ${timing} infinite;${extra}"`; };
  const body = fn(an, s => { css += s; }) + (live && sample ? T(w - 18, h - 12, 'Sample data', SB, 12, 'text-anchor="end"') : '');
  const chars = [...new Set((body.match(/>[^<]+</g) || []).join('').replace(/&\w+;/g, '&<>'))].join('') || ' ';
  const [a, b] = await Promise.all([subsetFont(fm, chars, { targetFormat: 'woff2' }), subsetFont(fh, chars, { targetFormat: 'woff2' })]);
  const eq = [0, 1, 2, 3, 4, 5].map(i => `@keyframes eq${i}{0%,100%{transform:scaleY(.${2 + i})}${25 + i * 9}%{transform:scaleY(1)}${60 + i * 4}%{transform:scaleY(.${4 + i % 3})}}`).join('');
  const style = `@font-face{font-family:M;src:url(data:font/woff2;base64,${a.toString('base64')}) format('woff2')}@font-face{font-family:H;font-weight:700;src:url(data:font/woff2;base64,${b.toString('base64')}) format('woff2')}text{font-family:M,monospace}.h{font-family:H,sans-serif;font-weight:700}
@keyframes rp{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(1.8)}}@keyframes dt{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}@keyframes pl{50%{opacity:.35}}@keyframes sw{to{transform:translateX(1400px)}}@keyframes run{to{stroke-dashoffset:-1}}@keyframes rot{to{transform:rotate(360deg)}}${eq}
${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  await fs.writeFile(`profile/cards/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${name}"><style>${style}</style><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="24" fill="${INK}" stroke="${LN}" stroke-width="2"/>${body}</svg>`);
}
const title = (t, sub, right = '') => H(36, 58, t, TX, 34) + T(36, 84, sub, SB, 15) + (right ? T(1244, 58, right, SB, 15, 'text-anchor="end"') : '');
const days = d.days;
let run = [], best = [];
days.forEach((x, i) => { if (x[1]) { run.push(i); if (run.length > best.length) best = [...run]; } else if (i < days.length - 1) run = []; });
const range = a => a.length ? `${fmtD(days[a[0]][0])} to ${fmtD(days[a.at(-1)][0])}` : 'none yet';

/* 1 HEADER */
await card('header', 1280, 560, (an, add) => {
  const cx = 270, cy = 285, R = 128, hex = r => [0, 1, 2, 3, 4, 5].map(k => { const a = (-90 + 60 * k) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  let o = `<defs><pattern id="gp" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${LN}" stroke-width="1"/></pattern><radialGradient id="g1" cx=".15" cy=".1" r=".7"><stop offset="0" stop-color="${CY}" stop-opacity=".22"/><stop offset="1" stop-color="${CY}" stop-opacity="0"/></radialGradient><radialGradient id="g2" cx=".95" cy=".95" r=".6"><stop offset="0" stop-color="${VI}" stop-opacity=".22"/><stop offset="1" stop-color="${VI}" stop-opacity="0"/></radialGradient><linearGradient id="gn" x1="0" x2="1">${STOPS}</linearGradient><linearGradient id="gnm" x1="0" x2="1">${NCSTOPS || STOPS}</linearGradient><clipPath id="hx"><polygon points="${hex(R)}"/></clipPath><clipPath id="tk"><rect x="560" y="300" width="660" height="40" rx="20"/></clipPath></defs><rect x="2" y="2" width="1276" height="556" rx="22" fill="url(#gp)" opacity=".6"/><rect x="2" y="2" width="1276" height="556" rx="22" fill="url(#g1)"/><rect x="2" y="2" width="1276" height="556" rx="22" fill="url(#g2)"/>`;
  for (let i = 0; i < 3; i++) o += `<polygon points="${hex(R + 6)}" fill="none" stroke="${i === 1 ? VI : CY}" stroke-width="2" style="transform-box:fill-box;transform-origin:center;animation:rp 4s ease-out ${-i * 1.33}s infinite"/>`;
  o += av ? `<polygon points="${hex(R + 4)}" fill="${PN}"/><image href="data:image/jpeg;base64,${av}" x="${cx - R}" y="${cy - R}" width="${R * 2}" height="${R * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#hx)"/>` : `<polygon points="${hex(R)}" fill="${PN}"/>${H(cx, cy + 36, 'AD', CY, 100, 'text-anchor="middle"')}`;
  o += `<polygon points="${hex(R + 4)}" fill="none" stroke="url(#gn)" stroke-width="5" stroke-linejoin="round"/>`;
  [['RAG', -175, -140, CY], ['Agents', 105, -175, VI], ['LLMs', -200, 120, LI], ['FastAPI', 100, 150, CO]].forEach(([t, dx, dy, col], i) => { const w = t.length * 9.6 + 28; o += `<g style="animation:dt ${3 + i * .6}s ease-in-out ${-i}s infinite"><rect x="${cx + dx}" y="${cy + dy}" width="${w}" height="32" rx="16" fill="${INK}" stroke="${col}" stroke-width="1.5"/>${T(cx + dx + w / 2, cy + dy + 21, t, col, 15, 'text-anchor="middle"')}</g>`; });
  o += `<g ${an(4, 12, 'opacity:0;transform:translateY(20px)', 'opacity:1;transform:none')}>${H(560, 212, c.fullName, NAMEFILL, 104)}</g>`;
  c.roles.forEach((r, i) => { o += `<g style="animation:q${i} 12s infinite">${T(560, 268, r, TX, 32)}</g>`; });
  add(`@keyframes q0{0%,28%{opacity:1}33%,95%{opacity:0}100%{opacity:1}}@keyframes q1{0%,28%{opacity:0}33%,61%{opacity:1}66%,100%{opacity:0}}@keyframes q2{0%,61%{opacity:0}66%,95%{opacity:1}100%{opacity:0}}`);
  const ks = c.keywords.join('  ·  ') + '  ·  ', uw = ks.length * 9.6; add(`@keyframes tk{to{transform:translateX(-${uw.toFixed(0)}px)}}`);
  o += `<rect x="560" y="300" width="660" height="40" rx="20" fill="${PN}" stroke="${LN}"/><g clip-path="url(#tk)"><g style="animation:tk 18s linear infinite"><text x="580" y="326" font-size="16" fill="${CY}" xml:space="preserve">${esc(ks.repeat(3))}</text></g></g>`;
  [[c.location, CY], [c.work, VI], [c.education, LI]].forEach(([t, col], i) => { o += `<g ${an(14 + i * 3, 20 + i * 3, 'opacity:0;transform:translateX(-14px)', 'opacity:1;transform:none')}><rect x="562" y="${366 + i * 34}" width="12" height="12" rx="3" fill="${col}"/>${T(588, 378 + i * 34, t, TX, 18)}</g>`; });
  [['followers', d.followers, CY], ['stars', d.stars, VI], ['repos', d.repos, LI], ['contributions · 1Y', d.total, CO]].forEach(([l, v, col], i) => { const x = 560 + [0, 150, 300, 450][i]; o += `<g ${an(24 + i * 3, 30 + i * 3, 'opacity:0;transform:translateY(12px)', 'opacity:1;transform:none')}><rect x="${x}" y="476" width="${i === 3 ? 210 : 136}" height="62" rx="16" fill="${PN}" stroke="${col}" stroke-opacity=".5"/>${H(x + 16, 514, v, col, 30)}${T(x + 16, 530, l.toUpperCase(), SB, 10)}</g>`; });
  return o;
}, true);

/* 2 ABOUT (timeline) */
await card('about', 1280, 380, (an, add) => {
  add(`@keyframes tv{0%{transform:translateX(100px)}100%{transform:translateX(1180px)}}`);
  const xs = [160, 400, 640, 880, 1120];
  let o = `<defs><linearGradient id="jl" gradientUnits="userSpaceOnUse" x1="100" x2="1180">${STOPS}</linearGradient></defs>` + title('About Me', 'a quick look at what I do');
  o += `<path d="M100 200H1180" stroke="${LN}" stroke-width="4" stroke-linecap="round"/><path d="M100 200H1180" stroke="url(#jl)" stroke-width="4" stroke-linecap="round" pathLength="1" stroke-dasharray="1" ${an(4, 36, 'stroke-dashoffset:1', 'stroke-dashoffset:0', 'ease-in-out')}/>`;
  c.about.forEach(([when, ti, tx], i) => { const x = xs[i], col = ACC[i % 4]; o += `<g ${pop(an, 8 + i * 8)}>${H(x, 150, when, col, 30, 'text-anchor="middle"')}<circle cx="${x}" cy="200" r="13" fill="${INK}" stroke="${col}" stroke-width="4"/><circle cx="${x}" cy="200" r="5" fill="${col}"/>${H(x, 252, ti, TX, 22, 'text-anchor="middle"')}${wrap(tx, 22).map((l, k) => T(x, 282 + k * 22, l, SB, 15, 'text-anchor="middle"')).join('')}</g>`; });
  return o + `<g style="animation:tv 7s ease-in-out infinite"><circle cx="0" cy="200" r="14" fill="${CY}" opacity=".25"/><circle cx="0" cy="200" r="6" fill="${CY}"/></g>`;
});

/* 3 STACK (grouped tiles) */
await card('stack', 1280, 130 + c.stackRings.length * 172, an => {
  const SYM = { RAG: 'RAG', Prompting: 'PE' };
  let o = `<defs><clipPath id="sc"><rect x="2" y="2" width="1276" height="${126 + c.stackRings.length * 172}" rx="22"/></clipPath><linearGradient id="sg"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` + title('Tech Stack', 'tools I build with', `${c.stack.length} tools`);
  c.stackRings.forEach(([label, items], r) => { const col = ACC[r], y = 108 + r * 172; o += `<rect x="36" y="${y}" width="6" height="22" rx="3" fill="${col}"/>${T(54, y + 17, label, col, 15, 'letter-spacing="2"')}`; items.forEach((n, i) => { const x = 36 + i * 160, ty = y + 38, slug = slugOf(n); o += `<g ${pop(an, 3 + r * 6 + i * 2.2)}><rect x="${x}" y="${ty}" width="148" height="106" rx="18" fill="${PN}" stroke="${col}" stroke-opacity=".35"/>${icon(slug, x + 54, ty + 16, 40, col)}${T(x + 74, ty + 88, n, TX, 15, 'text-anchor="middle"')}<rect x="${x + 44}" y="${ty + 100}" width="60" height="4" rx="2" fill="${col}"/></g>`; }); });
  return o + `<g clip-path="url(#sc)"><rect x="-120" y="2" width="120" height="${126 + c.stackRings.length * 172}" fill="url(#sg)" style="animation:sw 6s linear infinite"/></g>`;
});

/* 4 RINGS + 5 TREEMAP */
await card('stats', 630, 470, an => {
  const cx = 160, cy = 270, rings = [['commits', d.commits, CY, 130], ['pull requests', d.prs, VI, 100], ['repos', d.repos, LI, 70], ['followers', d.followers, CO, 40]];
  let o = title('GitHub Stats', 'last year, log scale');
  rings.forEach(([l, v, col, r], i) => { const Cc = 2 * Math.PI * r, f = Math.min(1, Math.max(.04, lg(v) / 3)); o += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${LN}" stroke-width="22"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="22" stroke-linecap="round" stroke-dasharray="${Cc.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" ${an(5 + i * 4, 22 + i * 4, `stroke-dashoffset:${Cc.toFixed(1)}`, `stroke-dashoffset:${(Cc * (1 - f)).toFixed(1)}`)}/>`; });
  [['commits', d.commits, CY], ['pull requests', d.prs, VI], ['repos', d.repos, LI], ['followers', d.followers, CO], ['issues', d.issues, '#4A4A4A'], ['stars', d.stars, '#4A4A4A']].forEach(([l, v, col], i) => { o += `<g ${pop(an, 10 + i * 5)}><rect x="346" y="${118 + i * 54}" width="10" height="38" rx="5" fill="${col}"/>${H(372, 150 + i * 54, v, TX, 30)}${T(372 + String(v).length * 19 + 12, 148 + i * 54, l, SB, 14)}</g>`; });
  return o;
}, true);
const LC = { Python: '#3572A5', JavaScript: '#F1E05A', Java: '#B07219', CSS: '#563D7C', HTML: '#E34C26', TypeScript: '#3178C6', 'Jupyter Notebook': '#DA5B0B', Shell: '#89E051' };
await card('langs', 630, 470, an => {
  const all = Object.entries(d.langs).sort((a, b) => b[1] - a[1]), top = all.slice(0, 7), sum = all.reduce((a, x) => a + x[1], 0) || 1, other = all.slice(7).reduce((a, x) => a + x[1], 0);
  if (other) top[top.length - 1] = ['Other', top[top.length - 1][1] + other];
  const LI2 = { JavaScript: 'javascript', Python: 'python', Java: 'openjdk', CSS: 'css', HTML: 'html5', TypeScript: 'typescript', 'C++': 'cplusplus', C: 'c', Shell: 'gnubash', 'Jupyter Notebook': 'jupyter' };
  const fmt = p => p < 1 ? '<1%' : p < 10 ? p.toFixed(1) + '%' : Math.round(p) + '%';
  const bw = 280, gap = 10, rows = Math.ceil(top.length / 2), bh = Math.min(104, Math.floor((340 - (rows - 1) * gap) / rows));
  let o = title('Languages', 'share of code across my repos');
  top.forEach(([nm, v], i) => {
    const col = nm === 'Other' ? '#94A3B8' : LC[nm] || ACC[i % 4], x = 30 + (i % 2) * (bw + gap + 0), y = 110 + Math.floor(i / 2) * (bh + gap), p = v / sum * 100, i2 = siOf(LI2[nm]);
    o += `<g ${pop(an, 4 + i * 5)}><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="16" fill="${col}" fill-opacity="${i === 0 ? .16 : .07}" stroke="${col}" stroke-opacity="${i === 0 ? .8 : .4}" stroke-width="${i === 0 ? 2 : 1.5}"/>` +
      `<rect x="${x + 14}" y="${y + bh / 2 - 21}" width="42" height="42" rx="12" fill="${col}" fill-opacity=".2"/>` + (i2 ? icon(LI2[nm], x + 23, y + bh / 2 - 12, 24, col) : H(x + 35, y + bh / 2 + 7, nm.slice(0, 2), col, 20, 'text-anchor="middle"')) +
      T(x + 68, y + bh / 2 - 6, nm, TX, 17) + H(x + bw - 16, y + bh / 2 - 2, fmt(p), TX, 26, 'text-anchor="end"') +
      `<rect x="${x + 68}" y="${y + bh / 2 + 14}" width="${bw - 84}" height="6" rx="3" fill="${LN}"/><rect x="${x + 68}" y="${y + bh / 2 + 14}" width="${Math.max(5, p / 100 * (bw - 84)).toFixed(1)}" height="6" rx="3" fill="${col}" ${an(8 + i * 5, 18 + i * 5, 'transform:scaleX(0)', 'transform:scaleX(1)', 'ease-out', `transform-origin:${x + 68}px 0`)}/></g>`;
  });
  return o;
}, true);

/* 6 CONTRIBUTION GRAPH (GitHub style) */
await card('heatmap', 1280, 450, an => {
  const x0 = 110, y0 = 140, pitch = 20, off = new Date(days[0][0]).getUTCDay(), max = Math.max(1, ...days.map(x => x[1]));
  const GC = process.env.GRAPH_COLOR || c.graphColor || '#39D353', LV = [mixc(INK, GC, .12), mixc(INK, GC, .5), mixc(INK, GC, .75), GC, mixc(GC, '#ffffff', .45)];
  let o = title('Contribution Graph', `${d.total} contributions in the last year`);
  o += T(1000, 58, 'Less', SB, 13, 'text-anchor="end"') + LV.map((cc, i) => `<rect x="${1012 + i * 22}" y="45" width="16" height="16" rx="4" fill="${cc}"/>`).join('') + T(1134, 58, 'More', SB, 13);
  let lastM = -1; days.forEach(([dt], i) => { const m = +dt.slice(5, 7), k = i + off; if (m !== lastM) { if (k % 7 < 4) o += T(x0 + Math.floor(k / 7) * pitch, y0 - 14, fmtD(dt, { month: 'short' }), SB, 13); lastM = m; } });
  ['Mon', 'Wed', 'Fri'].forEach((t, i) => { o += T(x0 - 16, y0 + (1 + i * 2) * pitch + 13, t, SB, 13, 'text-anchor="end"'); });
  const cols = {};
  days.forEach(([, v], i) => { const k = i + off, w = Math.floor(k / 7), x = x0 + w * pitch, y = y0 + (k % 7) * pitch; if (!v) o += `<rect x="${x}" y="${y}" width="16" height="16" rx="4" fill="${LV[0]}"/>`; else (cols[w] ??= []).push(`<rect x="${x}" y="${y}" width="16" height="16" rx="4" fill="${LV[Math.max(2, Math.min(4, Math.ceil(v / max * 4)))]}"/>`); });
  Object.entries(cols).forEach(([w, cells]) => { o += `<g ${an(3 + w * 1.3, 8 + w * 1.3, 'opacity:0;transform:translateY(-16px)', 'opacity:1;transform:none', 'ease-out')}>${cells.join('')}</g>`; });
  const bi = days.reduce((b, x, i) => x[1] > days[b][1] ? i : b, 0), act = days.filter(x => x[1]).length;
  [['current streak', `${run.length} ${run.length === 1 ? 'day' : 'days'}`, range(run), CY], ['longest streak', `${best.length} ${best.length === 1 ? 'day' : 'days'}`, range(best), VI], ['best day', `${days[bi][1]}`, fmtD(days[bi][0]), LI], ['active days', `${act}`, `of ${days.length}`, CO]].forEach(([l, v, sub, col], i) => { const x = 36 + i * 306; o += `<g ${pop(an, 50 + i * 5)}><rect x="${x}" y="318" width="290" height="104" rx="18" fill="${PN}" stroke="${col}" stroke-opacity=".5"/>${T(x + 20, 346, l.toUpperCase(), SB, 12)}${H(x + 20, 390, v, col, 40)}${T(x + 20, 410, sub, SB, 13)}</g>`; });
  return o;
}, true);

/* 7 ACTIVITY: smooth area */
await card('activity', 1280, 430, an => {
  const last = days.slice(-60), max = Math.max(1, ...last.map(x => x[1])), tot = last.reduce((a, x) => a + x[1], 0), act = last.filter(x => x[1]).length;
  const x0 = 70, x1 = 1210, yb = 340, yt = 170, pts = last.map(([, v], i) => [+(x0 + i * (x1 - x0) / 59).toFixed(1), +(yb - v / max * (yb - yt)).toFixed(1)]);
  const sm = ps => { let s = `M${ps[0][0]} ${ps[0][1]}`; for (let i = 0; i < ps.length - 1; i++) { const p0 = ps[i - 1] || ps[i], p1 = ps[i], p2 = ps[i + 1], p3 = ps[i + 2] || p2; s += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${Math.min(yb, p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${Math.min(yb, p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`; } return s; };
  const line = sm(pts), pk = last.reduce((b, x, i) => x[1] > last[b][1] ? i : b, 0);
  let o = `<defs><linearGradient id="al" gradientUnits="userSpaceOnUse" x1="70" x2="1210">${STOPS}</linearGradient><linearGradient id="af" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${VI}" stop-opacity=".4"/><stop offset="1" stop-color="${VI}" stop-opacity="0"/></linearGradient><clipPath id="rv"><rect x="0" y="0" width="1280" height="430" ${an(5, 40, 'transform:scaleX(0)', 'transform:scaleX(1)', 'ease-in-out', 'transform-origin:0px 0')}/></clipPath></defs>` + title('Recent Activity', `last 60 days · ${tot} contributions`);
  [['peak day', max, CY], ['avg / day', (tot / 60).toFixed(1), VI], ['active days', `${act}/60`, LI]].forEach(([l, v, col], i) => { o += H(900 + i * 120 + 100, 52, v, col, 32, 'text-anchor="end"') + T(900 + i * 120 + 100, 74, l.toUpperCase(), SB, 11, 'text-anchor="end"'); });
  [0, 1, 2].forEach(i => { const y = yb - i * (yb - yt) / 2; o += `<path d="M${x0} ${y}H${x1}" stroke="${LN}" stroke-dasharray="4 6"/>`; });
  o += `<g clip-path="url(#rv)"><path d="${line} L${x1} ${yb} L${x0} ${yb}Z" fill="url(#af)"/><path d="${line}" fill="none" stroke="url(#al)" stroke-width="4" stroke-linecap="round"/>${pts.map(([x, y], i) => last[i][1] ? `<circle cx="${x}" cy="${y}" r="5" fill="${INK}" stroke="${grad(i / 59)}" stroke-width="3"/>` : '').join('')}</g>`;
  last.forEach(([dt], i) => { if (i % 10 === 0) o += T(pts[i][0], 382, fmtD(dt), SB, 13, 'text-anchor="middle"'); });
  if (last[pk][1]) { const [px, py] = pts[pk], t = `Peak · ${last[pk][1]} on ${fmtD(last[pk][0])}`, w = t.length * 9.2 + 28; o += `<g ${an(48, 54, 'opacity:0', 'opacity:1')}><rect x="${(px - w / 2).toFixed(1)}" y="${py - 54}" width="${w.toFixed(1)}" height="32" rx="10" fill="${TX}"/><path d="M${px - 6} ${py - 22}l6 9 6-9z" fill="${TX}"/>${T(px, py - 33, t, INK, 15, 'text-anchor="middle"')}</g>`; }
  return o;
}, true);

/* 8 CERTIFICATIONS */
await card('certs', 1280, 250, (an) => {
  let o = `<defs><clipPath id="cc"><rect x="2" y="2" width="1276" height="246" rx="22"/></clipPath><linearGradient id="cs"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` + title('Certifications', 'courses and programs completed');
  c.certs.forEach(([org, ti], i) => { const x = 36 + i * 612, col = ACC[i * 2 % 4]; o += `<g ${pop(an, 5 + i * 8)}><rect x="${x}" y="104" width="592" height="116" rx="20" fill="${PN}" stroke="${col}" stroke-opacity=".5"/><circle cx="${x + 62}" cy="148" r="26" fill="none" stroke="${col}" stroke-width="3"/><circle cx="${x + 62}" cy="148" r="12" fill="${col}" fill-opacity=".25"/><path d="M${x + 50} 172l-6 30 18-8 18 8-6-30" fill="${col}" fill-opacity=".8"/>${T(x + 112, 140, org.toUpperCase(), col, 14, 'letter-spacing="2"')}${wrap(ti, 30).map((l, k) => H(x + 112, 174 + k * 28, l, TX, 26)).join('')}</g>`; });
  return o + `<g clip-path="url(#cc)"><rect x="-120" y="2" width="120" height="246" fill="url(#cs)" style="animation:sw 7s linear infinite"/></g>`;
});

/* 9 PROJECTS */
await card('projects', 1280, 120, an => H(36, 68, 'Projects', TX, 46) + T(36, 98, 'things I have built and shipped', SB, 15) + [...Array(c.projects.length)].map((_, i) => `<rect x="${1244 - (c.projects.length - i) * 34}" y="54" width="22" height="22" rx="7" fill="${ACC[i % 4]}"/>`).join(''));
for (const [i, p] of c.projects.entries()) await card(`project-${i}`, 630, 280, (an, add) => {
  const col = ACC[i % 4]; let x = 36;
  return `<defs><clipPath id="pc"><rect x="2" y="2" width="626" height="276" rx="22"/></clipPath><linearGradient id="pl" x1="0" x2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>` +
    H(600, 236, String(i + 1).padStart(2, '0'), col, 150, 'text-anchor="end" opacity=".09"') + [0, 1, 2].map(k => `<circle cx="${42 + k * 18}" cy="34" r="5" fill="${[CO, VI, LI][k]}" opacity=".8"/>`).join('') + T(130, 39, `~/${p.repo}`, SB, 13) +
    `<g ${pop(an, 4)}>${H(36, 96, p.name, TX, 36)}</g>` + wrap(p.text, 46).map((l, j) => T(36, 140 + j * 26, l, SB, 18)).join('') +
    `<circle cx="42" cy="208" r="6" fill="${LC[p.lang] || col}"/>${T(56, 213, p.lang, TX, 15)}` + p.tags.map((g, j) => { const w = g.length * 9 + 26, tc = ACC[(i + j + 1) % 4], o = `<g ${pop(an, 14 + j * 4)}><rect x="${x}" y="228" width="${w}" height="28" rx="8" fill="none" stroke="${tc}" stroke-opacity=".6"/>${T(x + w / 2, 247, g, tc, 14, 'text-anchor="middle"')}</g>`; x += w + 10; return o; }).join('') +
    `<g clip-path="url(#pc)"><rect x="-300" y="274" width="300" height="4" fill="url(#pl)" style="animation:sw 5s ${-i}s linear infinite"/></g>`;
});

/* 10 LINKS + 11 FOOTER */
for (const [i, [n, , slug]] of c.links.entries()) await card(`link-${i}`, 405, 84, an => { const col = ACC[i % 4]; return `<g ${pop(an, 4)}><rect x="10" y="10" width="385" height="64" rx="32" fill="${PN}" stroke="${LN}" stroke-width="2"/><rect x="10" y="10" width="385" height="64" rx="32" fill="none" stroke="${col}" stroke-width="3" pathLength="1" stroke-dasharray=".22 .78" style="animation:run 4s ${-i}s linear infinite"/>` + (slug ? icon(slug, 40, 28, 28, col) : H(54, 56, 'in', col, 28, 'text-anchor="middle"')) + H(88, 53, n, TX, 26) + H(366, 52, '→', col, 26, 'text-anchor="end"') + '</g>'; });
await card('footer', 1280, 130, () => {
  let o = H(640, 42, 'Thanks for stopping by', TX, 28, 'text-anchor="middle"');
  for (let i = 0; i < 72; i++) o += `<rect x="${36 + i * 16.7}" y="58" width="10" height="56" rx="5" fill="${grad(i / 71)}" style="transform-box:fill-box;transform-origin:50% 100%;animation:eq${i % 6} ${(1.1 + (i * 7 % 13) / 10).toFixed(2)}s ease-in-out ${-(i * 3 % 10) / 5}s infinite"/>`;
  return o;
});

const img = (n, alt, w) => `<img src="profile/cards/${n}.svg" width="${w}" alt="${esc(alt)}" />`;
const lnk = (u, i) => `<a href="${u}">${i}</a>`;
const md = [
  img('header', `${c.fullName}, ${c.role}`, '100%'), img('about', 'About me', '100%'), img('stack', 'Tech stack', '100%'),
  img('stats', 'GitHub stats', '49%') + ' ' + img('langs', 'Most used languages', '49%'), img('heatmap', 'Contribution year dial', '100%'), img('activity', 'Recent activity, last 60 days', '100%'), img('certs', 'Certifications', '100%'), img('projects', 'Projects', '100%'),
  c.projects.map((p, i) => lnk(`https://github.com/${c.username}/${p.repo}`, img(`project-${i}`, `${p.name}: ${p.text}`, '49%'))).join(''),
  c.links.map(([n, u], i) => lnk(u, img(`link-${i}`, n, '32%'))).join(''), img('footer', 'Thanks for stopping by', '100%')
].join('\n<br/>\n');
await fs.writeFile('README.md', `<div align="center">\n\n${md}\n\n</div>\n`);
console.log('Rendered', names.length, 'cards.', sample ? '(sample data)' : '');