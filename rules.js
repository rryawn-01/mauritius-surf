// Rating rules. No page access here, so tests/rules.test.js can run them in Node.
const RULES = (() => {
  const finite = (...v) => v.every(Number.isFinite);
  const inSector = (d, [a, b]) => d >= a && d <= b;
  const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const compass = d => DIRS[Math.round(d / 45) % 8];

  // Share of a swell that reaches the spot, read from [bearing, share] pairs.
  function share(dir, table) {
    const first = table[0], last = table[table.length - 1];
    let d = dir; if (d < first[0] && d + 360 <= last[0]) d += 360;
    if (d <= first[0]) return first[1];
    if (d >= last[0]) return last[1];
    const i = table.findIndex(p => p[0] >= d), [x1, y1] = table[i - 1], [x2, y2] = table[i];
    return y1 + (y2 - y1) * (d - x1) / (x2 - x1);
  }
  // Longer periods make taller breaking waves from the same offshore height.
  const periodFactor = t => Math.min(1.2, Math.max(0.7, 0.7 + (t - 6) * 0.05));

  // Combines the separate wave trains by energy (root of the summed squares).
  function surfHeight(h, table) {
    const trains = [[h.swellH, h.swellT, h.swellD], [h.swell2H, h.swell2T, h.swell2D], [h.windH, h.windT, h.windD]];
    if (!finite(h.swellH, h.swellT, h.swellD)) return NaN;
    return Math.sqrt(trains.filter(t => finite(...t)).reduce((s, [H, T, D]) => s + (H * share(D, table) * periodFactor(T)) ** 2, 0));
  }

  // level is an entry of DATA.levels, k is DATA.rules.
  // Returns {level: good|caution|small|no|unknown, height, reasons[]}, most important reason first.
  function rate(spot, h, level, k) {
    const no = [], care = [], ok = []; let small = false;
    if (!h || !finite(h.wind, h.gust, h.windDir, h.code)) return { level: 'unknown', height: NaN, reasons: ['No forecast for this hour'] };
    const flat = spot.kind === 'flat', height = flat ? NaN : surfHeight(h, spot.swell), wind = `${Math.round(h.wind)} km/h wind`;
    if (!flat && !finite(height)) return { level: 'unknown', height, reasons: ['No wave forecast for this hour'] };
    if (h.cyclone) no.push('Cyclone within 800 km');
    if (h.dark) no.push('Dark');
    else if (h.dim && level.guided) care.push('Low light');
    if (h.code >= 95) no.push('Thunderstorm');
    if (h.gust > level.gust) no.push(`Gusts of ${Math.round(h.gust)} km/h`);
    if (flat) {
      if (h.wind > k.paddleMax) no.push(wind);
      else if (inSector(h.windDir, spot.offshore) && h.wind > k.paddleOffshore) care.push('Wind pushes you out to sea');
      if (h.waveH > 2.5) care.push('Big sea outside, so expect current in the lagoon');
      if (!no.length && !care.length) ok.push('Calm enough to practise');
    } else {
      const m = height.toFixed(1) + ' m', guided = spot.kind === 'boat' && level.guided;
      if (height > level.max) no.push(`${m}, too big for you`);
      else if (height > level.good) care.push(`${m}, at your limit`);
      else if (height < level.min) small = true;
      else ok.push(`${m}, a good size for you`);
      if (spot.size && height > spot.size[1]) care.push(`Over the ${spot.size[1]} m the local school suggests here`);
      if (spot.size && height < spot.size[0]) small = true;
      if (spot.kind === 'boat' && h.wind > k.boatWind) (level.guided ? no : care).push(`${wind}, and this spot needs a calm day`);
      else if (h.wind > level.wind) care.push(wind);
      else if (inSector(h.windDir, spot.onshore) && h.wind > k.onshore) care.push('Onshore wind, so messy waves');
      else ok.push(h.wind < 12 ? 'Light wind' : wind);
      if (spot.lowTide && !(h.tideFrac >= 0.25)) (spot.lowTide === 'no' ? no : care).push('Low tide, so shallow over the reef');
      if (h.rain24 > k.rain24) care.push('Heavy rain in the past day');
      if (guided) care.push('Go with an instructor, by boat');
      if (small) return { level: no.length ? 'no' : 'small', height, reasons: [...no, `${m}, you want ${Math.max(level.min, spot.size ? spot.size[0] : 0)} m or more`, ...care] };
    }
    return { level: no.length ? 'no' : care.length ? 'caution' : 'good', height, reasons: [...no, ...care, ...ok] };
  }

  // Beach day: dry, not too windy, sun not extreme, sea calm where waves reach the sand.
  function beach(b, h, bulletin) {
    if (!h || !finite(h.temp, h.wind, h.gust, h.code)) return { level: 'unknown', height: NaN, reasons: ['No forecast for this hour'] };
    const no = [], care = [], swell = bulletin && h.time >= bulletin.from && h.time < bulletin.until ? Math.max(bulletin.swell, h.waveH || 0) : h.waveH;
    if (h.cyclone) no.push('Cyclone within 800 km');
    if (h.dark) no.push('Dark');
    if (h.code >= 95) no.push('Thunderstorm');
    if (h.gust > 60) no.push(`Gusts of ${Math.round(h.gust)} km/h`);
    if (h.rainP >= 50 || (h.code >= 61 && h.code < 95)) care.push(`Rain likely, ${Math.round(h.rainP) || 0}%`);
    if (h.wind > 28 || h.gust > 45) care.push('Windy, blowing sand');
    if (b.open && !(swell < 1.5)) care.push('Waves on the beach, not for swimming');
    else if (swell > 2.5) care.push('Big sea outside, so expect current in the lagoon');
    if (b.river && h.rain24 > 20) care.push('Heavy rain in the past day, so stay out of the water by the river');
    if (h.uv >= 8) care.push('Very strong sun, stay in the shade');
    return { level: no.length ? 'no' : care.length ? 'caution' : 'good', height: NaN, reasons: [...no, ...care, ...(no.length || care.length ? [] : [`Dry, ${Math.round(h.temp)}°C, ${h.wind < 12 ? 'light wind' : Math.round(h.wind) + ' km/h wind'}`])] };
  }
  // Runs of at least two "good" hours between the two given hours of a day.
  function windows(hours, from, [first, last]) {
    const out = []; let run = null;
    for (const h of hours) {
      const hr = +h.time.slice(11, 13), day = h.time.slice(0, 10);
      const fits = h.time >= from && hr >= first && hr < last && h.rating.level === 'good';
      if (fits && run && run.day === day && run.end === hr) run.end = hr + 1;
      else { if (run) out.push(run); run = fits ? { day, start: hr, end: hr + 1 } : null; }
    }
    if (run) out.push(run);
    return out.filter(w => w.end - w.start >= 2);
  }
  function km([a, b], [c, d]) {
    const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  }
  // Nearest active cyclone from GDACS, or null. Throws if the reply is not a GDACS list.
  function gdacs(j) {
    if (!Array.isArray(j?.features)) throw Error('not a GDACS list');
    return j.features.filter(f => f.properties?.eventtype === 'TC' && String(f.properties.iscurrent) === 'true' && f.geometry?.type === 'Point' && finite(...f.geometry.coordinates.slice(0, 2)))
      .map(f => ({ name: f.properties.name, km: km([-20.3, 57.5], [f.geometry.coordinates[1], f.geometry.coordinates[0]]) })).sort((a, b) => a.km - b.km)[0] || null;
  }
  // The US Navy feed has no positions. Returns null when it says the Southern Hemisphere is clear.
  function jtwc(text) {
    if (!/JTWC TROPICAL CYCLONE/i.test(text)) throw Error('not the JTWC feed');
    return /No Active Tropical Warnings in[^<]*Southern Hemisphere/i.test(text) ? null : { name: 'A cyclone may be active in the Southern Hemisphere', km: NaN };
  }
  // Official tide. turns: [[ms, H or L, metres]]. tideAt gives the height between two turns, or NaN outside the table.
  const ms = t => Date.parse(t + 'Z');
  const turns = table => Object.entries(table).flatMap(([d, s]) => s.split(' ').map(x => [ms(`${d}T${x.slice(0, 5)}`), x[5], +x.slice(6) / 100])).sort((a, b) => a[0] - b[0]);
  function tideAt(list, t) {
    const i = list.findIndex(x => x[0] > t); if (i < 1) return NaN;
    const [a, , p] = list[i - 1], [b, , q] = list[i];
    return p + (q - p) * (1 - Math.cos(Math.PI * (t - a) / (b - a))) / 2;
  }
  // A bigger official swell than the model lowers "good" and "too small" to "take care" for levels 1 to 3.
  function official(spot, h, r, n, b) {
    if (!b || n > 3 || spot.kind === 'flat' || h.time < b.from || h.time >= b.until || !(b.swell > h.waveH * 1.4) || !['good', 'small'].includes(r.level)) return r;
    return { ...r, level: 'caution', reasons: [`Official bulletin says ${b.swell} m swell, more than this forecast. Ask the surf school first`, ...r.reasons] };
  }
  // Do the forecast models agree? waves in metres, winds in km/h, one value per model.
  function agree(waves, winds) {
    waves = waves.filter(Number.isFinite); winds = winds.filter(Number.isFinite);
    if (waves.length < 2 || winds.length < 2) return null;
    const r = v => [Math.min(...v), Math.max(...v)], a = r(waves), b = r(winds);
    return { waves: a, winds: b, close: a[1] - a[0] <= Math.max(0.3, a[1] * 0.25) && b[1] - b[0] <= 12 };
  }
  // Quadrants: bearings from the middle of the island. The borders bend slightly from 45 degrees so that each village stays whole.
  const CENTRE = [-20.27, 57.55], QUADS = { north: 'North', east: 'East', south: 'South', west: 'West' }, BORDERS = { north: 320, east: 33, south: 125, west: 236 };
  function quad(p) {
    if (!p.at) return QUADS[p.quad] ? p.quad : null;
    const d = (Math.atan2((p.at[1] - CENTRE[1]) * 104.3, (p.at[0] - CENTRE[0]) * 111) * 180 / Math.PI + 360) % 360;
    return d >= BORDERS.north || d < BORDERS.east ? 'north' : d < BORDERS.south ? 'east' : d < BORDERS.west ? 'south' : 'west';
  }
  const nearest = (me, bases) => Object.keys(bases).reduce((a, b) => km(me, bases[b].at) < km(me, bases[a].at) ? b : a);
  return { CENTRE, QUADS, BORDERS, quad, nearest, beach, ms, turns, tideAt, agree, official, gdacs, jtwc, compass, share, periodFactor, surfHeight, rate, windows, km };
})();
if (typeof module !== 'undefined') module.exports = RULES;
