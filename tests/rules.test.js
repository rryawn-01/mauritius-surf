const test = require('node:test'), a = require('node:assert/strict'), R = require('../rules.js'), D = require('../data.js');
const spot = id => D.spots.find(s => s.id === id), ALL = [1, 2, 3, 4, 5];
const calm = { wind: 8, gust: 14, windDir: 120, code: 1, swellH: .6, swellT: 10, swellD: 212, swell2H: 0, swell2T: 8, swell2D: 212, windH: 0, windT: 0, windD: 0, tideFrac: .6, rain24: 0, waveH: 1 };
const rate = (o, id = 'tamarin', n = 1) => R.rate(spot(id), { ...calm, ...o }, D.levels[n], D.rules);
test('level 1: small clean surf is good', () => a.equal(rate({}).level, 'good'));
test('storms, gusts, dark, and cyclones are a no at every level', () => { for (const n of ALL) for (const o of [{ code: 95 }, { gust: 65 }, { dark: true }, { cyclone: true }, { swellH: 5 }]) a.equal(rate({ swellH: 1.6, ...o }, 'tamarin', n).level, 'no', n + JSON.stringify(o)); });
test('level 1: marginal conditions ask for care', () => { for (const o of [{ swellH: 1.0 }, { wind: 28 }, { wind: 18, windDir: 270 }, { tideFrac: .1 }, { tideFrac: NaN }, { rain24: 40 }, { dim: true }]) a.equal(rate(o).level, 'caution', JSON.stringify(o)); });
test('the same sea rates differently by level', () => {
  a.deepEqual(ALL.map(n => rate({ swellH: .7 }, 'tamarin', n).level), ['good', 'good', 'good', 'small', 'small']);
  a.deepEqual(ALL.map(n => rate({ swellH: 1.8 }, 'tamarin', n).level), ['no', 'no', 'caution', 'good', 'good']);
  a.deepEqual(ALL.map(n => rate({ swellH: 2.9 }, 'tamarin', n).level), ['no', 'no', 'no', 'caution', 'good']);
});
test('danger outranks small surf', () => a.equal(rate({ swellH: .1, code: 95 }, 'tamarin', 5).level, 'no'));
test('missing data is unknown, never good', () => { a.equal(R.rate(spot('tamarin'), undefined, D.levels[1], D.rules).level, 'unknown'); a.equal(rate({ swellH: NaN }).level, 'unknown'); a.equal(rate({ wind: NaN }).level, 'unknown'); });
test('small reef needs an instructor at levels 1 and 2', () => { a.deepEqual(ALL.slice(0, 3).map(n => rate({ swellH: .8 }, 'smallreef', n).level), ['caution', 'caution', 'good']); a.equal(rate({ wind: 22 }, 'smallreef', 1).level, 'no'); });
test('one eye is a no at low tide', () => { a.equal(rate({ swellH: 2, tideFrac: .1 }, 'oneeye', 5).level, 'no'); a.equal(rate({ swellH: 2 }, 'oneeye', 5).level, 'good'); });
test('lagoon warns when wind blows out to sea', () => { a.equal(rate({ wind: 18 }, 'flicflac').level, 'caution'); a.equal(rate({ wind: 30 }, 'flicflac').level, 'no'); a.equal(rate({}, 'flicflac').level, 'good'); });
test('swell share follows direction and wraps through north', () => { const t = spot('tamarin').swell; a.equal(R.share(212, t), 1); a.equal(R.share(100, t), .1); a.ok(R.share(0, t) < .35 && R.share(0, t) > .1); });
test('windows need two good hours inside the given hours', () => {
  const mk = (h, l) => ({ time: `2026-12-27T${String(h).padStart(2, '0')}:00`, rating: { level: l } });
  a.deepEqual(R.windows([mk(8, 'good'), mk(9, 'good'), mk(10, 'good'), mk(11, 'no'), mk(12, 'good'), mk(13, 'no'), mk(15, 'good'), mk(16, 'good'), mk(17, 'good')], '2026-12-27T00:00', [9, 17]).map(w => [w.start, w.end]), [[9, 11], [15, 17]]);
});
test('limits rise with level, and every level has a surf spot', () => { for (const n of ALL) { const l = D.levels[n]; a.ok(l.min < l.good && l.good < l.max); if (n > 1) for (const k of ['min', 'good', 'max']) a.ok(l[k] > D.levels[n - 1][k]); a.ok(D.spots.some(s => s.kind !== 'flat' && n >= s.levels[0] && n <= s.levels[1])); } });
test('every spot and shop has usable data', () => { for (const p of [...D.spots, ...D.shops]) { a.match(p.src || p.url, /^https?:/); if (p.at) for (const b in D.bases) a.ok(Number.isFinite(p.drive[b]), p.name); } });
const tc = (lon, lat, cur = 'true') => ({ properties: { eventtype: 'TC', name: 'X', iscurrent: cur }, geometry: { type: 'Point', coordinates: [lon, lat] } });
test('gdacs: finds the nearest active cyclone and ignores old ones', () => { a.ok(R.gdacs({ features: [tc(150, 20), tc(60, -18), tc(57, -20, 'false')] }).km < 400); a.equal(R.gdacs({ features: [tc(57, -20, 'false')] }), null); a.throws(() => R.gdacs({ message: 'error' })); });
test('jtwc: clear, active, and broken replies', () => { const x = s => '<title>JTWC TROPICAL CYCLONE INFORMATION FEED</title>' + s; a.equal(R.jtwc(x('No Active Tropical Warnings in the Northwest Pacific, or Southern Hemisphere')), null); a.ok(R.jtwc(x('No Active Tropical Warnings in the Northwest Pacific<b>Southern Hemisphere TC 05S'))); a.throws(() => R.jtwc('<html>blocked</html>')); });
test('official tide: turning points, halfway, and past the table', () => { const t = R.turns({ '2026-12-26': '03:02H71 08:54L34 14:18H75' }); a.equal(R.tideAt(t, R.ms('2026-12-26T08:54')), 0.34); a.ok(Math.abs(R.tideAt(t, R.ms('2026-12-26T05:58')) - 0.525) < 1e-9); a.ok(Number.isNaN(R.tideAt(t, R.ms('2026-12-26T15:00')))); a.ok(Number.isNaN(R.tideAt(t, R.ms('2026-12-26T01:00')))); });
test('agree: close, far apart, and missing models', () => { a.equal(R.agree([1, 1.1, 1.2], [10, 14, 18]).close, true); a.equal(R.agree([0.8, 1.6, 1], [10, 12, 14]).close, false); a.equal(R.agree([1, 1, 1], [5, 10, 30]).close, false); a.equal(R.agree([NaN, 1, NaN], [5, 6, 7]), null); });
test('official swell lowers beginner ratings only while the bulletin is valid', () => { const b = { from: '2026-12-26T04:00', until: '2026-12-27T04:00', swell: 2 }, h = { time: '2026-12-26T10:00', waveH: 1 }, r = { level: 'good', reasons: [] }, s = { kind: 'surf' }; a.equal(R.official(s, h, r, 1, b).level, 'caution'); a.equal(R.official(s, h, r, 5, b).level, 'good'); a.equal(R.official(s, { ...h, time: '2026-12-27T04:00' }, r, 1, b).level, 'good'); a.equal(R.official(s, { ...h, waveH: 1.8 }, r, 1, b).level, 'good'); a.equal(R.official(s, h, { level: 'no', reasons: [] }, 1, b).level, 'no'); });
test('beach: good, hot, wet, windy, wavy, and no forecast', () => { const h = { time: '2026-12-28T09:00', temp: 28, wind: 10, gust: 20, code: 1, rainP: 5, rain24: 0, uv: 5, waveH: 1 }, L = (b, x = {}, o) => R.beach(b, { ...h, ...x }, o).level; a.equal(L({}), 'good'); a.equal(L({}, { uv: 9 }), 'caution'); a.equal(L({}, { rainP: 70 }), 'caution'); a.equal(L({}, { code: 95 }), 'no'); a.equal(L({}, { dark: true }), 'no'); a.equal(L({ open: true }, { waveH: 1.8 }), 'caution'); a.equal(L({ open: true }, {}, { from: '2026-12-28T04:00', until: '2026-12-29T04:00', swell: 2 }), 'caution'); a.equal(L({}, { temp: NaN }), 'unknown'); });
test('every place has a quadrant that agrees with its area', () => {
  const facts = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../data/facts.json'))), places = D.leisure.flatMap(g => g.places);
  for (const p of [...D.spots, ...D.beaches, ...D.shops, ...places]) { const q = R.quad(p), area = facts.find(f => f.path.includes(p.id || p.name)).area; a.ok(R.QUADS[q], p.name); if (area !== 'centre') a.equal(q, area, p.name); }
  for (const n of D.nearby) for (const x of n.places) if (x[3]) a.equal(R.quad({ at: x[3] }), facts.find(f => f.path[1] === n.name).area, `${n.name}, ${x[1]}`);
  a.equal(R.quad({ at: [-20.408, 57.7] }), 'south'); a.equal(R.quad({ at: [-20.1625, 57.5012] }), 'north'); a.equal(R.quad({}), null);
});
test('the start is the nearest town', () => { for (const [p, k] of [[[-20.23, 57.5], 'moka'], [[-20.2, 57.78], 'mare'], [[-20.327, 57.377], 'flic'], [[-20.03, 57.55], 'baie'], [[-20.16, 57.5], 'port']]) a.equal(R.nearest(p, D.bases), k); });
