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
