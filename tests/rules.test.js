const test = require('node:test'), a = require('node:assert/strict'), R = require('../rules.js'), D = require('../data.js');
const spot = id => D.spots.find(s => s.id === id), L = D.limits;
const calm = { wind: 8, gust: 14, windDir: 120, code: 1, swellH: .6, swellT: 10, swellD: 212, swell2H: 0, swell2T: 8, swell2D: 212, windH: 0, windT: 0, windD: 0, tideFrac: .6, rain24: 0, waveH: 1 };
const rate = (o, id = 'tamarin') => R.rate(spot(id), { ...calm, ...o }, L);
test('small clean surf is good', () => a.equal(rate({}).level, 'good'));
test('dangerous conditions are never good', () => { for (const o of [{ swellH: 1.8 }, { code: 95 }, { gust: 60 }, { dark: true }, { cyclone: true }]) a.equal(rate(o).level, 'no', JSON.stringify(o)); });
test('marginal conditions ask for care', () => { for (const o of [{ swellH: 1.0 }, { swellH: .1 }, { wind: 28 }, { wind: 18, windDir: 270 }, { tideFrac: .1 }, { rain24: 40 }, { dim: true }]) a.equal(rate(o).level, 'caution', JSON.stringify(o)); });
test('missing data is unknown, never good', () => { a.equal(R.rate(spot('tamarin'), undefined, L).level, 'unknown'); a.equal(rate({ swellH: NaN }).level, 'unknown'); a.equal(rate({ wind: NaN }).level, 'unknown'); });
test('small reef is never rated good', () => { a.equal(rate({}, 'smallreef').level, 'caution'); a.equal(rate({ wind: 22 }, 'smallreef').level, 'no'); });
test('lagoon warns when wind blows out to sea', () => { a.equal(rate({ wind: 18 }, 'flicflac').level, 'caution'); a.equal(rate({ wind: 30 }, 'flicflac').level, 'no'); a.equal(rate({}, 'flicflac').level, 'good'); });
test('swell share follows direction and wraps through north', () => { const t = spot('tamarin').swell; a.equal(R.share(212, t), 1); a.equal(R.share(100, t), .1); a.ok(Math.abs(R.share(5, t) - R.share(364.999, t)) < .01); a.equal(R.share(90, t), .1); a.ok(R.share(0, t) < .35 && R.share(0, t) > .1); });
test('windows need two good hours inside 9h-17h', () => {
  const mk = (h, l) => ({ time: `2026-12-27T${String(h).padStart(2, '0')}:00`, rating: { level: l } });
  a.deepEqual(R.windows([mk(8, 'good'), mk(9, 'good'), mk(10, 'good'), mk(11, 'no'), mk(12, 'good'), mk(13, 'no'), mk(15, 'good'), mk(16, 'good'), mk(17, 'good')], '2026-12-27T00:00').map(w => [w.start, w.end]), [[9, 11], [15, 17]]);
});
test('every spot and shop has usable data', () => { for (const p of [...D.spots, ...D.shops]) { a.match(p.src || p.url, /^https?:/); if (p.at) for (const b in D.bases) a.ok(Number.isFinite(p.drive[b]), p.name); } });
