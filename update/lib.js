// Rules for the trip update. No network and no files here, so everything can be tested.
const crypto = require('crypto'), RULES = require('../rules.js');
// Days before a fact is due again. 0 is every trip.
const EVERY = { price: 0, hours: 0, link: 0, contact: 180, toilets: 180, review: 180, safety: 180, place: 180, description: 365 };
const AREAS = { north: 'north', east: 'east coast', south: 'south-west', west: 'west coast', centre: 'centre' };
const id = f => f.path.join(' / ');
const find = (list, k) => { const m = list.map((e, i) => [e, i]).filter(([e]) => Array.isArray(e) ? e[0] === k || e[1] === k : e && [e.id, e.name, e.title].includes(k)); if (m.length !== 1) throw Error(`${m.length} entries match "${k}"`); return m[0][1]; };
const step = (o, k) => Array.isArray(o) && typeof k === 'string' ? find(o, k) : k;
const get = (data, path) => path.reduce((o, k) => { const v = o?.[step(o, k)]; if (v === undefined) throw Error(`Nothing at ${path.join(' / ')}`); return v; }, data);
// A new value of null removes the entry: the whole [label, text] pair, or the field.
function set(data, path, value) {
  let up = path.slice(0, -1), last = path.at(-1), o = get(data, up);
  if (value === null && Array.isArray(o) && typeof last === 'number') { last = up.at(-1); up = up.slice(0, -1); o = get(data, up); }
  const k = step(o, last);
  if (value !== null) o[k] = value; else if (Array.isArray(o)) o.splice(k, 1); else delete o[k];
}
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const due = (f, by) => f.until ? f.until < by : EVERY[f.kind] === 0 || addDays(f.as_of, EVERY[f.kind]) <= by;
const show = d => d.split('-').reverse().join('.');

// Page text, one block per line. Scripts, styles, and tags are left out.
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', ndash: '–', mdash: '—', euro: '€', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', icirc: 'î', ocirc: 'ô' };
const decode = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => { if (e[0] !== '#') return NAMED[e] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m; });
const blocks = html => [...new Set(decode(html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(p|div|li|ul|ol|br|h\d|tr|td|th|table|section|article|header|footer|nav|main|aside|dd|dt|dl|blockquote|figure|figcaption|form|option|button)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')).split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(s => /[\p{L}\d]{2}/u.test(s)))];
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

// The checkable parts of a value: amounts, times, phone numbers, and the full words of a review.
const squash = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const plain = s => s.toLowerCase().replace(/(\d)[,'’](?=\d{3}(?!\d))/g, '$1').replace(/(?<!\d)(\d{1,3})\s(\d{3})(?=\s?(?:rs|mur|eur|€))/g, '$1$2').replace(/((?:rs|mur|eur|€)\s?\d{1,3})\s(\d{3})(?!\d)/g, '$1$2');
function parts(value, kind) {
  const v = plain(String(value));
  if (kind === 'review') return [{ words: squash(v) }];
  if (kind === 'contact') return (v.match(/\+230[\d ]+/g) || []).map(p => ({ words: p.replace(/\D/g, '').slice(3) }));
  if (kind !== 'price' && kind !== 'hours' && kind !== 'description') return [];
  const phones = (v.match(/\+230[\d ]+\d/g) || []).map(p => ({ words: p.replace(/\D/g, '').slice(3) })), rest = v.replace(/\+230[\d ]+\d/g, ' ');
  const money = kind === 'price' ? [...rest.matchAll(/(?:rs|eur)\s?(\d+)(?: to (\d+))?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean).map(n => ({ amount: n })) : [];
  return [...phones, ...money, ...[...rest.matchAll(/\b(\d{1,2})h(\d\d)?(?!\w)/g)].map(m => ({ h: +m[1], m: m[2] || '00' }))];
}
function has(part, text) {
  if (part.words) return squash(text).includes(part.words);
  const t = plain(text);
  if (part.amount) return RegExp(`(?<![\\d.:])${part.amount}(?:\\.00)?(?![\\d:]|\\.\\d)`).test(t);
  const h12 = part.h % 12 || 12, half = part.h < 12 ? 'a' : 'p', full = part.m === '00';
  return RegExp(`(?<![\\d:])0?${part.h}\\s?(?:[:h.]\\s?${part.m}${full ? '|h' : ''})(?!\\d)(?!\\s?${half === 'a' ? 'p' : 'a'}\\.?m)|(?<![\\d:])0?${h12}(?:[:.]${part.m})${full ? '?' : ''}\\s?${half}\\.?m|(?<![\\d:])0?${h12}(?:[:.]${part.m})${full ? '?' : ''}\\s?[-–]\\s?\\d{1,2}(?:[:.]\\d\\d)?\\s?${half}\\.?m`).test(t);
}
// true: every checkable part is on the page. false: at least one is not. null: nothing to check by machine.
const onPage = (value, kind, text) => { const p = parts(value, kind); return p.length ? p.every(x => has(x, text)) : null; };

const compare = (old, now) => { const o = new Set(old), n = new Set(now.map(hash)); return { added: now.filter(b => !o.has(hash(b))), gone: old.filter(h => !n.has(h)).length }; };
// What to do with one fact. page: { state: 'ok' | 'blocked' | 'empty' | 'gone' | 'failed', same, text }
function judge(f, value, page, by) {
  const d = due(f, by);
  if (f.until) return d ? ['look', `Out of date after ${show(f.until)}`] : ['fine'];
  if (!f.source) return d ? ['hand', 'No source page'] : ['fine'];
  if (page.state === 'gone') return ['look', 'The source page no longer exists'];
  if (page.state !== 'ok') return d ? ['hand', { blocked: 'The site refuses automatic reading', empty: 'The page shows almost no text', failed: 'The page did not load', new: 'Not read before' }[page.state]] : ['fine'];
  if (f.kind === 'link') return ['confirmed'];
  if (page.same) return f.on_page === false ? d ? ['hand', 'The page has not changed, but it never showed this value'] : ['fine'] : ['confirmed'];
  const now = page.text === undefined ? null : onPage(value, f.kind, page.text);
  if (f.on_page && now === false) return ['look', 'The value is no longer on the page'];
  if (f.kind === 'review' && now) return ['confirmed'];
  return d || now === null ? ['read', 'The page changed'] : ['fine'];
}

function validate({ places, facts, sources }) {
  const bad = [], seen = new Set(), text = s => typeof s === 'string' && s;
  for (const f of facts) {
    const n = id(f); if (seen.has(n)) bad.push(`Listed twice: ${n}`); seen.add(n);
    try { get(places, f.path); } catch (e) { bad.push(`${n}: ${e.message}`); }
    if (f.kind !== 'tides' && f.kind !== 'holiday' && !(f.kind in EVERY)) bad.push(`${n}: unknown kind ${f.kind}`);
    if (!/^\d{4}-\d\d-\d\d$/.test(f.as_of)) bad.push(`${n}: no date`);
    if (f.area !== 'all' && !AREAS[f.area]) bad.push(`${n}: unknown area ${f.area}`);
    if ((f.kind === 'tides' || f.kind === 'holiday') && !f.until) bad.push(`${n}: no end date`);
    if (f.source && !f.source.startsWith('osm:') && !sources[f.source]) bad.push(`${n}: source not listed`);
  }
  const need = (...p) => { if (!seen.has(p.join(' / '))) bad.push(`No fact record: ${p.join(' / ')}`); };
  for (const g of ['spots', 'beaches']) for (const s of places[g]) { need(g, s.id, 'text'); need(g, s.id, 'watch'); (s.said || []).forEach((_, i) => need(g, s.id, 'said', i, 0)); if (!places.toilets[s.wc]) bad.push(`${s.id}: no toilets entry`); if (!text(s.src)) bad.push(`${s.id}: no source`); if (s.like && !places.spots.some(x => x.id === s.like)) bad.push(`${s.id}: no forecast spot`); }
  const cards = (list, ...at) => { for (const s of list) { s.facts.forEach(([k]) => need(...at, s.name, 'facts', k, 1)); for (const k of ['tel', 'url']) if (s[k]) need(...at, s.name, k); if (s.quote) need(...at, s.name, 'quote', 0); if (s.wa && s.tel && s.wa !== s.tel.replace(/\D/g, '')) bad.push(`${s.name}: WhatsApp and phone differ`); } };
  cards(places.shops, 'shops'); for (const g of places.leisure) cards(g.places, 'leisure', g.title, 'places');
  for (const [k, w] of Object.entries(places.toilets)) { need('toilets', k, 'note'); w.places.forEach(p => need('toilets', k, 'places', p[0], 0)); }
  for (const g of places.nearby) g.places.forEach(p => need('nearby', g.name, 'places', p[1], 2));
  for (const s of [...places.spots, ...places.beaches, ...places.shops, ...places.leisure.flatMap(g => g.places)]) if (s.drive) for (const b in places.bases) if (!Number.isFinite(s.drive[b])) bad.push(`${s.name}: no drive time from ${places.bases[b].name}`);
  for (const p of [...places.shops, ...places.leisure.flatMap(g => g.places)]) if (!RULES.quad(p)) bad.push(`${p.name}: no position and no quadrant`);
  return bad;
}
// "26.12.2026, and 30.12.2026 for the east coast": the oldest check of a price or opening time in each area.
function checkedText(facts) {
  const by = {}; for (const f of facts) if ((f.kind === 'price' || f.kind === 'hours') && AREAS[f.area] && (f.path[0] === 'shops' || f.path[0] === 'leisure')) if (!by[f.area] || f.as_of < by[f.area]) by[f.area] = f.as_of;
  const dates = {}; for (const a in by) (dates[by[a]] ||= []).push(AREAS[a]);
  const [main, ...rest] = Object.entries(dates).sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1));
  const and = l => l.length < 2 ? l[0] : l.length === 2 ? l.join(' and ') : `${l.slice(0, -1).join(', ')}, and ${l.at(-1)}`;
  return show(main[0]) + rest.map(([d, a]) => `, and ${show(d)} for the ${and(a)}`).join('');
}
// Name shown to the reader, for example "Pryde Club, Lessons".
const WORDS = { text: 'description', watch: 'what to watch for', tel: 'phone', url: 'website', src: 'source', note: 'toilets', tag: 'description', said: 'review', quote: 'review' };
function label(places, path) {
  if (path[0] === 'tides') return 'Tide table';
  const p = path.filter(k => typeof k === 'string'), i = p[0] === 'leisure' ? 3 : 1, last = p.at(-1);
  if (p[0] === 'toilets') return `Toilets, ${p[2] === 'places' ? p[3] : [...places.beaches, ...places.spots].find(b => b.wc === p[1])?.name || p[1]}`;
  if (p[0] === 'nearby') return `${p[3]}, ${p[1]}`;
  const name = p[0] === 'spots' || p[0] === 'beaches' ? get(places, p.slice(0, 2)).name : p[i];
  return p.length > i + 1 ? `${name}, ${WORDS[last] || last.toLowerCase()}` : name;
}
// JSON with short records on one line, so a change shows as one changed line.
function pretty(v, pad = '') {
  const flat = JSON.stringify(v); if (v === null || typeof v !== 'object' || flat.length < 150) return flat;
  const next = pad + ' ', open = Array.isArray(v) ? '[]' : '{}';
  return `${open[0]}\n${(Array.isArray(v) ? v.map(x => next + pretty(x, next)) : Object.entries(v).map(([k, x]) => `${next}${JSON.stringify(k)}: ${pretty(x, next)}`)).join(',\n')}\n${pad}${open[1]}`;
}
module.exports = { EVERY, AREAS, id, get, set, addDays, due, show, blocks, hash, onPage, compare, judge, validate, checkedText, label, pretty };
