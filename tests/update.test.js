const test = require('node:test'), a = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), L = require('../update/lib.js'), { updater } = require('../update/update.js');
const ROOT = path.join(__dirname, '..');
test('the data files are complete and data.js is built from them', () => {
  const j = n => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', n + '.json'))), d = { places: j('places'), facts: j('facts'), sources: j('sources') };
  a.deepEqual(L.validate(d), []); const { checked, update, ...rest } = require('../data.js'); a.deepEqual(JSON.parse(JSON.stringify(rest)), d.places); a.equal(checked, L.checkedText(d.facts));
});
test('page text leaves out scripts and tags', () => a.deepEqual(L.blocks('<p>Rs&nbsp;500 <b>an hour</b></p><script>x=1</script><div>Caf&eacute;</div><p>Caf&#233;</p>'), ['Rs 500 an hour', 'Café']));
test('finds amounts, times, phones, and reviews in other formats', () => {
  const yes = (v, k, t) => a.equal(L.onPage(v, k, t), true, `${v} in ${t}`), no = (v, k, t) => a.equal(L.onPage(v, k, t), false, `${v} not in ${t}`);
  yes("Rs 1'000 for 2 hours", 'price', 'Price: 1,000 Rs'); no("Rs 1'000", 'price', 'Rs 11,000'); no('Rs 500', 'price', 'Rs 5000'); yes('EUR 60 to 100', 'price', '€60.00 or €100'); no('EUR 60 to 100', 'price', '78 euros');
  yes("Rs 4'600", 'price', 'Group lesson 4 600 Rs / 2 hours'); no('Rs 600', 'price', '4 600 Rs');
  yes('Daily 8h30-17h', 'hours', '08:30 - 5 pm'); yes('18h-22h', 'hours', 'Mon 6–10PM'); no('9h-17h', 'hours', '9 pm to 5 am'); no('17h', 'hours', '17:30'); no('8h', 'hours', '8 pm');
  yes('+230 5257 5050', 'contact', 'Tel 52 57 50 50'); yes('It’s a "great" beach!', 'review', "“It's a great beach” said Ann"); a.equal(L.onPage('Quiet beach', 'description', 'x'), null);
});
test('a fact is due by its kind, its date, or its end date', () => {
  a.equal(L.due({ kind: 'price', as_of: '2026-12-26' }, '2026-12-27'), true); a.equal(L.due({ kind: 'review', as_of: '2026-12-26' }, '2027-02-12'), false); a.equal(L.due({ kind: 'review', as_of: '2026-12-26' }, '2027-07-01'), true);
  a.equal(L.due({ kind: 'tides', as_of: '2026-12-26', until: '2027-01-31' }, '2027-01-31'), false); a.equal(L.due({ kind: 'tides', as_of: '2026-12-26', until: '2027-01-31' }, '2027-02-01'), true);
});
test('never calls an unread page unchanged', () => {
  const f = { kind: 'price', as_of: '2026-12-26', source: 'x', on_page: true }, J = (x, p) => L.judge({ ...f, ...x }, 'Rs 500', p, '2027-02-12')[0];
  for (const state of ['blocked', 'empty', 'failed']) a.equal(J({}, { state }), 'hand'); a.equal(J({}, { state: 'gone' }), 'look'); a.equal(J({}, { state: 'ok', same: true }), 'confirmed'); a.equal(J({ on_page: false }, { state: 'ok', same: true }), 'hand');
  a.equal(J({}, { state: 'ok', text: 'Rs 600' }), 'look'); a.equal(J({}, { state: 'ok', text: 'Rs 500, new menu' }), 'read');
});
test('a whole trip update: check, preview, apply, and back again', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mu-')); for (const f of ['data', 'sw.js', 'index.html', 'data.js']) fs.cpSync(path.join(ROOT, f), path.join(root, f), { recursive: true });
  // Fixed sample values, so later updates of the real data do not break this test.
  const J = n => path.join(root, 'data', n + '.json'), edit = (n, f) => { const d = JSON.parse(fs.readFileSync(J(n))); f(d); fs.writeFileSync(J(n), JSON.stringify(d)); }, url = 'https://example.com/boards', dead = 'https://example.com/gone', web = {}, out = [], rec = (d, k) => d.find(f => L.id(f) === k);
  edit('places', d => { L.set(d, ['shops', 'Tamarin Bay Surf School', 'facts', 'Boards', 1], "Rs 500 for 1 hour, Rs 1'000 for 2 hours"); L.set(d, ['shops', 'Pryde Club', 'url'], dead); });
  edit('facts', d => { rec(d, 'shops / Tamarin Bay Surf School / facts / Boards / 1').source = url; rec(d, 'shops / Pryde Club / url').source = dead; rec(d, 'tides').until = '2027-01-31'; });
  edit('sources', d => { d[url] = d[dead] = { kind: 'business', state: 'new', read: null }; });
  const read = async u => u === dead ? { state: 'gone' } : { state: 'ok', blocks: web[u] || ['Welcome to the page', 'Board Rs 500, Rs 1000, Rs 1500', 'Open 9:00 to 17:00'] };
  let v = 1; const mk = today => updater({ root, read, osm: async ids => Object.fromEntries(ids.map(i => [i, { version: v, tags: {} }])), today, gap: 0, log: s => out.push(s) }), files = () => ['places', 'facts', 'prints', 'sources', 'changes'].map(n => fs.readFileSync(path.join(root, 'data', n + '.json'), 'utf8')).join();
  await mk('2027-01-10').start(); const u = mk('2027-02-10'), before = files();
  web[url] = ['Welcome to the page', 'Board Rs 600, Rs 1000, Rs 1500', 'Open 9:00 to 17:00'];
  const g = await u.check('west,south', '2027-02-12', '2027-02-15'), has = (k, s) => g[k].some(x => x.fact.includes(s));
  a.equal(files(), before); a.ok(has('look', 'Tamarin Bay Surf School / facts / Boards')); a.ok(has('look', 'Pryde Club / url')); a.ok(has('look', 'tides')); a.ok(has('confirmed', 'Billabong / url')); a.ok(!Object.values(g).flat().some(x => x.fact.includes('Belle Mare')));
  const boards = ['shops', 'Tamarin Bay Surf School', 'facts', 'Boards', 1], old = L.get(JSON.parse(fs.readFileSync(path.join(root, 'data/places.json'))), boards);
  const write = c => fs.writeFileSync(path.join(root, '.update/changes.json'), JSON.stringify(c)); write([{ path: boards, new: 'Rs 600 for 1 hour' }]);
  const code = await u.preview(); a.ok(out.some(s => /On the source page: yes/.test(s))); a.throws(() => u.apply('000000')); write([{ path: boards, new: 'Rs 700 for 1 hour' }]); a.throws(() => u.apply(code)); a.equal(files(), before);
  write([{ path: boards, new: 'Rs 600 for 1 hour' }]); u.apply(code); const js = () => { const p = path.join(root, 'data.js'); delete require.cache[p]; return require(p); }, n = s => +fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/mu-surf-(\d+)/)[1];
  a.equal(js().shops[0].facts[0][1], 'Rs 600 for 1 hour'); a.deepEqual(js().update, { date: '10.02.2027', changes: [{ what: 'Tamarin Bay Surf School, boards', old, new: 'Rs 600 for 1 hour', source: url }] }); const v1 = n();
  await u.check('west', '2027-02-12'); write([{ path: boards, confirm: true }]); await u.check('west', '2027-02-12'); a.equal(JSON.parse(fs.readFileSync(path.join(root, '.update/changes.json'))).length, 1);
  a.equal((await u.check('west', '2027-02-12')).look.some(x => x.fact.includes('Boards')), false);
  u.rollback(); a.equal(files(), before); a.equal(js().shops[0].facts[0][1], old); a.equal(n(), v1 + 1); fs.rmSync(root, { recursive: true });
});
test('a removed value leaves the card, and a mistake stops the update', () => {
  const p = { shops: [{ name: 'A', facts: [['Open', '9h'], ['Holidays', 'Closed']] }] }; L.set(p, ['shops', 'A', 'facts', 'Holidays', 1], null); a.deepEqual(p.shops[0].facts, [['Open', '9h']]); a.throws(() => L.get(p, ['shops', 'B']));
});
