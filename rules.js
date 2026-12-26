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

  // Returns {level: good|caution|no|unknown, height, reasons[]}.
  function rate(spot, h, L) {
    const no = [], care = [], ok = [];
    if (!h || !finite(h.wind, h.gust, h.windDir, h.code)) return { level: 'unknown', height: NaN, reasons: ['Forecast missing for this hour'] };
    const flat = spot.kind === 'flat', height = flat ? NaN : surfHeight(h, spot.swell);
    if (!flat && !finite(height)) return { level: 'unknown', height, reasons: ['Wave forecast missing for this hour'] };
    if (h.cyclone) no.push('A tropical cyclone is within 800 km');
    if (h.dark) no.push('It is dark');
    else if (h.dim) care.push('Low light, close to sunrise or sunset');
    if (h.code >= 95) no.push('Thunderstorm forecast');
    if (h.gust > L.gust) no.push(`Gusts of ${Math.round(h.gust)} km/h`);
    if (flat) {
      const out = inSector(h.windDir, spot.offshore);
      if (h.wind > L.paddleMax) no.push(`Wind of ${Math.round(h.wind)} km/h is too strong for paddling practice`);
      else if (out && h.wind > L.paddleOffshore) care.push('Wind blows away from the beach');
      if (h.waveH > 2.5) care.push('Large sea outside the reef can cause lagoon currents');
      if (!no.length && !care.length) ok.push('Light enough wind for paddling practice');
    } else {
      const m = height.toFixed(1);
      if (height > L.max) no.push(`Surf of about ${m} m is too big for a first lesson`);
      else if (height > L.good) care.push(`Surf of about ${m} m is on the big side`);
      else if (height < L.flat) care.push(`Surf of about ${m} m may be too small to ride`);
      else ok.push(`Surf of about ${m} m suits a first lesson`);
      if (h.wind > L.wind) care.push(`Wind of ${Math.round(h.wind)} km/h`);
      else if (inSector(h.windDir, spot.onshore) && h.wind > L.onshore) care.push('Onshore wind makes the waves messy');
      else ok.push('Wind is light enough');
      if (spot.tideMatters && h.tideFrac < 0.25) care.push('Low tide, so less water over the reef');
      if (h.rain24 > L.rain24) care.push('Heavy rain in the past 24 hours, so avoid the river mouth');
      if (spot.kind === 'boat') {
        if (h.wind > 20) no.push('This spot needs a day without wind');
        care.push('Only with an instructor and a boat');
      }
    }
    return { level: no.length ? 'no' : care.length ? 'caution' : 'good', height, reasons: [...no, ...care, ...ok] };
  }

  // Runs of at least two "good" hours that fit within lesson hours, 9h-17h.
  function windows(hours, from) {
    const out = []; let run = null;
    for (const h of hours) {
      const hr = +h.time.slice(11, 13), day = h.time.slice(0, 10);
      const fits = h.time >= from && hr >= 9 && hr < 17 && h.rating.level === 'good';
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
  return { compass, share, periodFactor, surfHeight, rate, windows, km };
})();
if (typeof module !== 'undefined') module.exports = RULES;
