// The trip update. See update/README.md. Runs on request only, never by itself.
const fs = require('fs'), path = require('path'), { execFile } = require('child_process'), L = require('./lib.js');
const UA = 'Mozilla/5.0 (compatible; page-change-check/1.0)', wait = ms => new Promise(r => setTimeout(r, ms));
const curl = (url, ...more) => new Promise(r => execFile('curl', ['-sSL', '-m', '15', '--compressed', '-A', UA, '-w', '\n@@%{http_code}', ...more, url], { maxBuffer: 5e7, encoding: 'buffer' }, (e, out = Buffer.alloc(0)) => { const i = out.lastIndexOf('\n@@'); r({ code: +out.subarray(i + 3).toString() || 0, raw: out.subarray(0, i), body: out.subarray(0, i).toString() }); }));
// PDF text needs pdftotext (poppler). Without it, the page counts as not readable.
const pdf = raw => new Promise(r => { const p = execFile('pdftotext', ['-layout', '-', '-'], { maxBuffer: 5e7 }, (e, out) => r(e ? '' : out)); p.on('error', () => r('')); p.stdin.on('error', () => {}); p.stdin.end(raw); });
async function readPage(url) {
  let r = await curl(url); if (!r.code || r.code >= 500) { await wait(1500); r = await curl(url); }
  if (r.code === 404 || r.code === 410) return { state: 'gone' };
  if (r.code >= 400 && r.code < 500) return { state: 'blocked' };
  if (r.code !== 200) return { state: 'failed' };
  const blocks = r.body.startsWith('%PDF') ? [...new Set((await pdf(r.raw)).split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean))] : L.blocks(r.body); return blocks.join('').length < 200 ? { state: 'empty' } : { state: 'ok', blocks };
}
// Version number of each OpenStreetMap entry. It rises with every edit. null: removed from the map.
async function readOsm(ids) {
  const out = {};
  for (const type of ['node', 'way', 'relation']) {
    const n = ids.filter(i => i.startsWith(type)).map(i => i.split('/')[1]); if (!n.length) continue;
    try { for (const e of JSON.parse((await curl(`https://api.openstreetmap.org/api/0.6/${type}s.json?${type}s=${n.join()}`)).body).elements) out[`${type}/${e.id}`] = { version: e.visible === false ? null : e.version, tags: e.tags || {} }; } catch { }
  }
  return out;
}

function updater({ root, read = readPage, osm = readOsm, today = new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10), gap = 4000, log = console.log }) {
  const at = (...p) => path.join(root, ...p), json = f => JSON.parse(fs.readFileSync(f, 'utf8')), NAMES = ['places', 'facts', 'sources', 'prints', 'changes'];
  const load = () => Object.fromEntries(NAMES.map(n => [n, json(at('data', n + '.json'))]));
  const save = d => NAMES.forEach(n => fs.writeFileSync(at('data', n + '.json'), n === 'prints' ? JSON.stringify(d[n]).replace(/\],"/g, '],\n"') + '\n' : L.pretty(d[n]) + '\n'));
  const work = (...p) => at('.update', ...p), check = d => { const bad = L.validate(d); if (bad.length) throw Error('The data did not pass:\n' + bad.join('\n')); };
  // Reads pages eight at a time. A page that seems changed is read again, and only lines present both times count.
  async function pages(urls, prints, always) {
    const out = {}, queue = [...urls];
    await Promise.all([...Array(8)].map(async () => { for (let u; (u = queue.shift());) {
      let p = await read(u);
      if (p.state === 'ok') {
        const quick = prints[u] && !always && L.compare(prints[u], p.blocks), same = q => q && !q.added.length && !q.gone;
        if (!same(quick)) { await wait(gap); const b = await read(u); if (b.state === 'ok') { const s = new Set(b.blocks); p = { state: 'ok', blocks: p.blocks.filter(x => s.has(x)) }; } }
        const diff = prints[u] ? L.compare(prints[u], p.blocks) : { added: p.blocks, gone: 0 }; p = { ...p, ...diff, same: same(diff), text: p.blocks.join('\n') };
      }
      out[u] = p;
    } }));
    return out;
  }
  const osmId = f => f.source?.startsWith('osm:') ? f.source.slice(4) : null;
  const pagesOf = facts => [...new Set(facts.filter(f => f.source && !osmId(f) && !f.until).map(f => f.source))];

  // Records the starting point: what each page says today, and whether it shows the value we hold.
  async function start() {
    const d = load(), got = await pages(pagesOf(d.facts), {}, true), map = await osm([...new Set(d.facts.map(osmId).filter(Boolean))]);
    for (const u in got) { d.sources[u].state = got[u].state; if (got[u].state === 'ok') { d.sources[u].read = today; d.prints[u] = got[u].blocks.map(L.hash); } }
    d.prints.osm = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, v.version]));
    for (const f of d.facts) { const p = got[f.source]; if (p?.state === 'ok' && f.kind !== 'link') { const s = L.onPage(L.get(d.places, f.path), f.kind, p.text); if (s === null) delete f.on_page; else f.on_page = s; } }
    check(d); save(d); fs.mkdirSync(work('pages'), { recursive: true });
    Object.keys(got).filter(u => got[u].text).forEach((u, i) => fs.writeFileSync(work('pages', `start-${i + 1}.txt`), u + '\n' + got[u].text));
    const n = s => Object.values(got).filter(p => p.state === s).length;
    log(`Read ${Object.keys(got).length} pages: ${n('ok')} recorded, ${n('blocked')} refused, ${n('empty')} without text, ${n('gone')} gone, ${n('failed')} failed. Map entries: ${Object.keys(map).length}.`);
    log(`Value not found on its page: ${d.facts.filter(f => f.on_page === false).length}`); d.facts.filter(f => f.on_page === false).forEach(f => log(`  ${L.id(f)}: ${L.get(d.places, f.path)}`));
  }

  // Compares the sources of one or more areas with the last reading. Changes nothing in data/.
  async function run(areas, from, to = from) {
    if (!/^\d{4}-\d\d-\d\d$/.test(from || '') || !/^\d{4}-\d\d-\d\d$/.test(to) || to < from) throw Error('Give the trip dates as 2027-02-12 2027-02-15');
    const want = areas.split(','); for (const a of want) if (a !== 'all' && !L.AREAS[a]) throw Error(`Unknown area ${a}. Use ${Object.keys(L.AREAS).join(', ')}, or all`);
    const d = load(); check(d); const mine = d.facts.filter(f => f.area === 'all' || want.includes('all') || want.includes(f.area));
    const [got, map] = await Promise.all([pages(pagesOf(mine), d.prints), osm([...new Set(mine.map(osmId).filter(Boolean))])]);
    const groups = { look: [], read: [], hand: [], confirmed: [], fine: [] };
    for (const f of mine) {
      const o = osmId(f), m = map[o], known = d.prints.osm?.[o];
      const page = !o ? got[f.source] || { state: 'new' } : m === undefined ? { state: 'failed' } : m.version === null ? { state: 'gone' } : { state: 'ok', same: m.version === known };
      const [g, why] = L.judge(f, L.get(d.places, f.path), page, to); groups[g].push({ fact: L.id(f), path: f.path, value: f.kind === 'tides' ? `until ${L.show(f.until)}` : L.get(d.places, f.path), as_of: f.as_of, source: f.source, why, ...(o && g === 'read' ? { now: m.tags } : {}) });
    }
    fs.rmSync(work('pages'), { recursive: true, force: true }); fs.mkdirSync(work('pages'), { recursive: true }); // Changes already noted are kept.
    const files = {}; Object.keys(got).filter(u => got[u].text && !got[u].same).forEach((u, i) => { files[u] = `${i + 1}.txt`; fs.writeFileSync(work('pages', files[u]), `${u}\n\nNEW LINES\n${got[u].added.join('\n')}\n\nWHOLE PAGE\n${got[u].text}`); });
    fs.writeFileSync(work('state.json'), JSON.stringify({ today, areas, from, to, confirmed: groups.confirmed.map(x => x.fact), pages: Object.fromEntries(Object.entries(got).map(([u, p]) => [u, { state: p.state, print: p.blocks?.map(L.hash) }])), osm: Object.fromEntries(Object.entries(map).map(([k, v]) => [k, v.version])) }));
    if (!fs.existsSync(work('changes.json'))) fs.writeFileSync(work('changes.json'), '[]\n');
    const n = Object.values(got), same = n.filter(p => p.same).length, odd = Object.entries(got).filter(([, p]) => p.state !== 'ok');
    log(`Trip: ${areas}, ${L.show(from)} to ${L.show(to)}. ${mine.length} facts, ${n.length} pages, ${Object.keys(map).length} map entries.`);
    log(`Pages: ${same} unchanged, ${n.filter(p => p.state === 'ok').length - same} changed, ${odd.length} not readable.`);
    log(`Confirmed without reading: ${groups.confirmed.length}. Not due: ${groups.fine.length}.`);
    const print = (t, l) => { if (l.length) log(`\n${t}: ${l.length}`); const by = {}; l.forEach(x => (by[`${x.source || 'no source page'}${files[x.source] ? `  [.update/pages/${files[x.source]}, ${got[x.source].added.length} new lines]` : ''}`] ||= []).push(x)); for (const s in by) { log(`  ${s}`); by[s].forEach(x => log(`    ${x.fact}: ${x.value || '(no details)'}  | ${x.why}, checked ${L.show(x.as_of)}${x.now ? '  | map now: ' + JSON.stringify(x.now) : ''}`)); } };
    print('LOOK FIRST', groups.look); print('READ AGAIN, the page changed', groups.read); print('CHECK BY HAND', groups.hand);
    log('\nFor these dates, also look up public holidays and any closures.');
    return groups;
  }

  // Shows old value, new value, and source. Prints the code that apply needs.
  const readChanges = () => { const s = json(work('state.json')), c = json(work('changes.json')); return { s, c, code: L.hash(JSON.stringify([s, c])).slice(0, 6) }; };
  async function preview() {
    const { s, c, code } = readChanges(), d = load();
    for (const x of c) {
      const f = d.facts.find(f => L.id(f) === x.path.join(' / ')); if (!f) throw Error(`No fact record: ${x.path.join(' / ')}`);
      const old = f.kind === 'tides' ? '' : L.get(d.places, x.path), src = x.source || (f.kind === 'link' && x.new) || f.source; if (!src) throw Error(`${L.id(f)}: give a source`);
      let seen = ''; if (/^https?:/.test(src) && typeof x.new === 'string' && f.kind !== 'link') { const p = await read(src); seen = p.state !== 'ok' ? 'page not readable by machine' : { true: 'yes', false: 'NO', null: 'nothing to compare' }[L.onPage(x.new, f.kind, p.blocks.join('\n'))]; }
      if (f.kind === 'link' && typeof x.new === 'string') { const p = await read(x.new); seen = p.state === 'ok' ? 'page opens' : `page is ${p.state}`; }
      log(`${L.label(d.places, x.path)}\n  Old:    ${old}\n  New:    ${x.confirm ? '(same, checked by hand)' : x.new === null ? '(removed)' : typeof x.new === 'object' ? '(new table)' : x.new}\n  Source: ${src}${seen ? `\n  On the source page: ${seen}` : ''}${x.why ? `\n  Why:    ${x.why}` : ''}`);
    }
    log(`\n${c.filter(x => !x.confirm).length} changes and ${c.filter(x => x.confirm).length} checks by hand. ${s.confirmed.length} facts confirmed by unchanged pages.\nAfter approval: node update/update.js apply ${code}`); return code;
  }

  function apply(code) {
    const { s, c, code: want } = readChanges(); if (code !== want) throw Error('Run preview first. The code must be the one it printed for these exact changes.');
    const d = load(), list = [], done = [];
    for (const x of c) {
      const f = d.facts.find(f => L.id(f) === x.path.join(' / ')), name = L.label(d.places, x.path), src = x.source || f.source;
      if (src && !src.startsWith('osm:') && !d.sources[src]) d.sources[src] = { kind: 'added', state: 'new', read: null };
      f.source = src; f.as_of = s.today; delete f.on_page;
      if (x.confirm) { if (x.until) f.until = x.until; continue; }
      const old = f.kind === 'tides' ? null : L.get(d.places, x.path);
      list.push({ what: name, old, new: typeof x.new === 'object' && x.new ? 'New table' : x.new, source: f.kind === 'link' && x.new ? x.new : src });
      done.push([x, f]);
    }
    for (const [x, f] of done.filter(([x]) => x.new !== null)) {
      L.set(d.places, x.path, x.new); if (f.kind === 'tides') f.until = Object.keys(x.new).at(-1); else if (x.until) f.until = x.until;
      if (f.kind === 'link') { d.sources[x.new] ||= { kind: d.sources[f.source]?.kind || 'added', state: 'new', read: null }; f.source = x.new; }
    }
    for (const [x, f] of done.filter(([x]) => x.new === null)) { L.set(d.places, x.path, null); d.facts.splice(d.facts.indexOf(f), 1); }
    const ok = new Set(s.confirmed); for (const f of d.facts) if (ok.has(L.id(f))) f.as_of = s.today;
    for (const u in s.pages) if (d.sources[u]) { d.sources[u].state = s.pages[u].state; if (s.pages[u].print) { d.sources[u].read = s.today; d.prints[u] = s.pages[u].print; } }
    d.prints.osm = { ...d.prints.osm, ...s.osm };
    const used = new Set(d.facts.map(f => f.source)); for (const u in d.sources) if (!used.has(u)) { delete d.sources[u]; delete d.prints[u]; }
    d.changes.unshift({ date: s.today, areas: s.areas, trip: [s.from, s.to], changes: list });
    check(d); fs.mkdirSync(at('data', 'previous'), { recursive: true }); NAMES.forEach(n => fs.copyFileSync(at('data', n + '.json'), at('data', 'previous', n + '.json')));
    save(d); build(true); fs.rmSync(work(), { recursive: true, force: true }); log(`${list.length} changes applied. The version before is in data/previous. New sources are read at the next check.`);
  }
  // Goes back to the version before the last apply. Running it again returns to the newer one.
  function rollback() {
    if (!fs.existsSync(at('data', 'previous', 'places.json'))) throw Error('There is no previous version yet.');
    for (const n of NAMES) { const a = at('data', n + '.json'), b = at('data', 'previous', n + '.json'), x = fs.readFileSync(a), y = fs.readFileSync(b); fs.writeFileSync(a, y); fs.writeFileSync(b, x); }
    build(true); log('Back to the previous version.');
  }
  // Writes data.js for the app. bump gives the page a new version number, so phones fetch it.
  function build(bump) {
    const d = load(); check(d); const last = d.changes[0];
    const DATA = { checked: L.checkedText(d.facts), ...(last?.changes.length ? { update: { date: L.show(last.date), changes: last.changes } } : {}), ...d.places };
    fs.writeFileSync(at('data.js'), `// Written by update/update.js from the files in data/. Edit those, then run: node update/update.js build\nconst DATA = ${L.pretty(DATA)};\nif (typeof module !== 'undefined') module.exports = DATA;\n`);
    const sw = fs.readFileSync(at('sw.js'), 'utf8'), n = +sw.match(/mu-surf-(\d+)/)[1];
    if (bump) for (const f of ['sw.js', 'index.html']) fs.writeFileSync(at(f), fs.readFileSync(at(f), 'utf8').replaceAll(`?v=${n}`, `?v=${n + 1}`).replaceAll(`mu-surf-${n}`, `mu-surf-${n + 1}`));
    log(`data.js written, page version ${bump ? n + 1 : n}.`);
  }
  return { start, check: run, preview, apply, rollback, build };
}
module.exports = { updater };
if (require.main === module) {
  const [cmd, ...args] = process.argv.slice(2), u = updater({ root: path.join(__dirname, '..') });
  const go = { start: () => u.start(), check: () => u.check(...args), preview: () => u.preview(), apply: () => u.apply(args[0]), rollback: () => u.rollback(), build: () => u.build(args[0] === 'bump') }[cmd];
  if (!go) { console.log('Use: start | check <area> <first day> <last day> | preview | apply <code> | rollback | build [bump]'); process.exitCode = 1; }
  else Promise.resolve().then(go).catch(e => { console.error(e.message); process.exitCode = 1; });
}
