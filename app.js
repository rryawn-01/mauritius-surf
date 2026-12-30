{
const $ = id => document.getElementById(id), KEY = 'mu-surf-v2';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const nowMu = (ms = Date.now()) => new Date(ms + 4 * 36e5).toISOString().slice(0, 16); // Mauritius is UTC+4 all year
const nowHour = () => nowMu().slice(0, 13) + ':00';
const dayName = d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(d + 'T12:00Z').getUTCDay()];
const dayText = d => { const t = nowMu().slice(0, 10); return d === t ? 'today' : `${dayName(d)} ${d.slice(8, 10)}.${d.slice(5, 7)}`; };
const clock = t => `${+t.slice(11, 13)}h${t.slice(14, 16)}`;
const WMO = c => c === 0 ? 'Clear' : c <= 2 ? 'Partly cloudy' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : c <= 86 ? 'Snow showers' : 'Thunderstorm';
const LABEL = { good: 'Good', caution: 'Take care', small: 'Too small', no: 'Stay out', unknown: 'No forecast' };
const word = (spot, r) => spot.kind === 'beach' && r === 'no' ? 'Not now' : spot.kind === 'flat' && r === 'good' ? 'Good for practice' : LABEL[r];
let level = +store.get('mu-level') || 1; if (!DATA.levels[level]) level = 1;
let mode = store.get('mu-mode') === 'beach' ? 'beach' : 'surf';
const beachy = () => mode === 'beach', PLACES = DATA.leisure.flatMap(g => g.places);
const lv = () => beachy() ? { ...DATA.levels[level], hours: [8, 18] } : DATA.levels[level], mine = () => beachy() ? DATA.beaches : DATA.spots.filter(s => level >= s.levels[0] && level <= s.levels[1]);
const TURNS = RULES.turns(DATA.tides);
let suns = {}, best = null, hours = {}, days = [], picked = null, spotId = 'tamarin', base = store.get('mu-from') || 'moka', chosen = false, refused = false, touched = false, live = null, cyclone = null, fetchedAt = 0, first = true, stale = false;
if (!DATA.bases[base]) base = 'moka';
// Lists and dropdowns: by quadrant, then A to Z.
const byName = (a, b) => a.name.localeCompare(b.name, 'en');
const quads = items => Object.entries(RULES.QUADS).map(([k, title]) => ({ title, items: items.filter(p => RULES.quad(p) === k).sort(byName) })).filter(g => g.items.length);
const grouped = (items, html) => quads(items).map(g => `<h3 class="group">${g.title}</h3>${g.items.map(html).join('')}`).join('');
const options = items => quads(items).map(g => `<optgroup label="${g.title}">${g.items.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</optgroup>`).join('');

async function get(url, tries = navigator.onLine === false ? 1 : 3, as = 'json') {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error(r.status); return await r[as](); }
    catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, 2000 * i + Math.random() * 1000)); }
  }
}
const list = v => Array.isArray(v) ? v : [v];
async function load() {
  findStart(); $('refresh').disabled = true; if (!first) $('bulletin').src = $('bulletin').src;
  const lat = k => DATA.spots.map(s => s[k][0]).join(), lon = k => DATA.spots.map(s => s[k][1]).join(), tz = '&timezone=Indian%2FMauritius&forecast_days=7&past_days=1';
  const sea = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat('sea')}&longitude=${lon('sea')}&hourly=wave_height,swell_wave_height,swell_wave_period,swell_wave_direction,secondary_swell_wave_height,secondary_swell_wave_period,secondary_swell_wave_direction,wind_wave_height,wind_wave_period,wind_wave_direction,sea_surface_temperature,sea_level_height_msl${tz}`;
  const air = `https://api.open-meteo.com/v1/forecast?latitude=${lat('at')}&longitude=${lon('at')}&hourly=temperature_2m,precipitation,precipitation_probability,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,uv_index&daily=sunrise,sunset${tz}`;
  loadCyclone();
  const [m, w] = await Promise.allSettled([get(sea), get(air)]);
  if (m.status === 'fulfilled' && w.status === 'fulfilled') {
    const pack = { at: Date.now(), sea: list(m.value), air: list(w.value) };
    store.set(KEY, pack); use(pack, false);
  } else {
    const old = store.get(KEY);
    if (old && Date.now() - old.at < 24 * 36e5) use(old, true);
    else { $('verdict').textContent = 'The live forecast did not load'; $('lead').textContent = 'Check your connection, then press Refresh.'; $('stamp').textContent = 'No data'; showAlert(); }
  }
  $('refresh').disabled = false;
}
// Cyclones load on their own, so a slow feed never holds up the forecast.
// GDACS gives positions. The US Navy (JTWC) feed is the independent backup. A failed check repeats every minute.
let cycloneBusy = false;
async function loadCyclone() {
  if (cycloneBusy) return; cycloneBusy = true;
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), G = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/';
  const small = get(`${G}SEARCH?eventlist=TC&fromDate=${day(-10)}&toDate=${day(1)}&alertlevel=Green;Orange;Red`).then(RULES.gdacs);
  const backup = get('https://www.metoc.navy.mil/jtwc/rss/jtwc.rss', 3, 'text').then(RULES.jtwc); backup.catch(() => {});
  let found, ok = true;
  try { found = await small; } catch { try { found = await get(G + 'EVENTS4APP').then(RULES.gdacs); } catch { try { found = await backup; } catch { ok = false; } } }
  if (ok) { cyclone = { at: Date.now(), ...(found ? { name: found.name, km: Number.isFinite(found.km) ? found.km : null } : {}) }; store.set('mu-cyclone', cyclone); }
  else { const old = store.get('mu-cyclone'); cyclone = old && Date.now() - old.at < 6 * 36e5 ? old : { failed: true }; setTimeout(loadCyclone, 6e4); }
  cycloneBusy = false;
  if (days.length) { rateAll(); render(); } else showAlert();
}
const dayTurns = d => TURNS.filter(x => new Date(x[0]).toISOString().startsWith(d)), dayRange = d => { const v = dayTurns(d).map(x => x[2]); return [Math.min(...v), Math.max(...v)]; };
function use(pack, old) {
  fetchedAt = pack.at; stale = old; hours = {};
  DATA.spots.forEach((s, i) => {
    const a = pack.air[i].hourly, m = pack.sea[i].hourly, mi = new Map(m.time.map((t, k) => [t, k])), d = pack.air[i].daily;
    const sun = Object.fromEntries(d.time.map((t, k) => [t, [d.sunrise[k], d.sunset[k]]]));
    const range = {}; m.time.forEach((t, k) => { const v = m.sea_level_height_msl[k], r = range[t.slice(0, 10)] ||= [9, -9]; if (v != null) { r[0] = Math.min(r[0], v); r[1] = Math.max(r[1], v); } });
    const n = v => v == null ? NaN : v;
    hours[s.id] = a.time.map((time, k) => {
      const j = mi.get(time), g = f => j === undefined ? NaN : n(m[f][j]), day = time.slice(0, 10), [up, down] = sun[day], mins = t => +t.slice(11, 13) * 60 + +t.slice(14, 16), t = mins(time), when = RULES.ms(time), real = RULES.tideAt(TURNS, when + 36e5), official = Number.isFinite(real) && Number.isFinite(RULES.tideAt(TURNS, when));
      const r = official ? dayRange(day) : range[day] || [0, 0], sl = official ? RULES.tideAt(TURNS, when) : g('sea_level_height_msl');
      const h = { time, temp: n(a.temperature_2m[k]), rainP: n(a.precipitation_probability[k]), rain24: a.precipitation.slice(Math.max(0, k - 23), k + 1).reduce((x, y) => x + (y || 0), 0),
        code: n(a.weather_code[k]), wind: n(a.wind_speed_10m[k]), gust: n(a.wind_gusts_10m[k]), windDir: n(a.wind_direction_10m[k]), uv: n(a.uv_index[k]),
        waveH: g('wave_height'), swellH: g('swell_wave_height'), swellT: g('swell_wave_period'), swellD: g('swell_wave_direction'), swell2H: g('secondary_swell_wave_height'), swell2T: g('secondary_swell_wave_period'), swell2D: g('secondary_swell_wave_direction'),
        windH: g('wind_wave_height'), windT: g('wind_wave_period'), windD: g('wind_wave_direction'), water: g('sea_surface_temperature'), official, tide: sl, tideNext: official ? real : j === undefined ? NaN : n(m.sea_level_height_msl[j + 1]), tideFrac: (sl - r[0]) / (r[1] - r[0]),
        dark: t < mins(up) || t > mins(down), dim: t < mins(up) + 60 || t > mins(down) - 60 };
      return h;
    });
  });
  suns = Object.fromEntries(pack.air[0].daily.time.map((t, k) => [t, [pack.air[0].daily.sunrise[k], pack.air[0].daily.sunset[k]]]));
  rateAll();
  const today = nowMu().slice(0, 10);
  days = [...new Set(hours.tamarin.map(h => h.time.slice(0, 10)))].filter(d => d >= today);
  if (picked && picked < nowHour()) picked = null;
  if (first) { first = false; setLevel(level); } else render();
}
const rateAll = () => { for (const s of DATA.spots) for (const h of hours[s.id] || []) { h.cyclone = near(800); h.rating = RULES.official(s, h, RULES.rate(s, h, lv(), DATA.rules), level, DATA.bulletin); } for (const b of DATA.beaches) hours[b.id] = (hours[b.like] || []).map(h => ({ ...h, rating: RULES.beach(b, h, DATA.bulletin) })); };
const near = km => cyclone?.km != null && cyclone.km < km;
// Good windows across all surf spots for this level, soonest day first. On the same day, levels 4 and 5 see the harder spots first.
const windows = () => mine().filter(s => s.kind !== 'flat').flatMap(s => RULES.windows(hours[s.id] || [], nowHour(), lv().hours).map(w => ({ ...w, spot: s }))).sort((a, b) => a.day.localeCompare(b.day) || (!beachy() && level > 3 ? b.spot.levels[0] - a.spot.levels[0] : 0) || a.start - b.start || (beachy() ? (mins(a.spot) ?? 999) - (mins(b.spot) ?? 999) : 0));
const at = (id, t) => hours[id]?.find(h => h.time === t);
const num = (v, d = 0) => Number.isFinite(v) ? v.toFixed(d) : 'n/a';
function showAlert() {
  const msg = [];
  if (stale) msg.push(`No live forecast. This one was saved at ${clock(nowMu(fetchedAt))} on ${nowMu(fetchedAt).slice(8, 10)}.${nowMu(fetchedAt).slice(5, 7)}.`);
  if (cyclone?.name && cyclone.km == null) msg.push(`${cyclone.name}. Check the official warnings.`);
  if (near(1500)) msg.push(`${cyclone.name} is about ${Math.round(cyclone.km)} km away. Check the official warnings.`);
  if (cyclone?.failed) msg.push('Cyclone alerts are not loading. Check the official warnings.');
  $('storm').textContent = cyclone?.at && !near(1500) && !(cyclone.name && cyclone.km == null) ? `No cyclone near Mauritius. Checked ${clock(nowMu(cyclone.at))}.` : '';
  $('alert').textContent = msg.join(' '); $('alert').hidden = !msg.length;
}
function render() {
  const t = picked || nowHour(), spot = mine().find(s => s.id === spotId), h = at(spotId, t);
  showAlert(); $('backnow').hidden = !picked;
  const age = Date.now() - fetchedAt > 36e5; $('stamp').textContent = `Updated ${clock(nowMu(fetchedAt))}, Mauritius time${age ? '. Press Refresh' : ''}`;
  const b = DATA.bulletin, on = nowMu() >= b.from && nowMu() < b.until; $('official').innerHTML = on ? `<b>Met service, ${b.issued}.</b> ${b.text}` : ''; $('official').hidden = !on;
  const wins = windows(), w = wins[0], today = nowMu().slice(0, 10), hr = +nowMu().slice(11, 13), here = w?.spot || spot, cur = at(here.id, nowHour())?.rating;
  const span = x => `${x.start}h-${x.end}h`;
  $('verdict').textContent = !w ? beachy() ? 'No good beach weather this week' : `Nothing good at level ${level} this week` : w.day === today && w.start <= hr ? `${w.spot.name}, now until ${w.end}h` : `${w.spot.name}, ${dayText(w.day)} ${span(w)}`;
  best = w || null; $('plan').hidden = !w;
  const next = w && wins.find(x => x.day !== w.day);
  $('lead').textContent = (cur ? `${here.name.split(',')[0]} now: ${word(here, cur.level).toLowerCase()}. ${cur.reasons[0]}.` : '') + (next ? ` Next: ${next.spot === here ? '' : next.spot.name.split(',')[0] + ', '}${dayText(next.day)} ${span(next)}.` : '');
  if (h) {
    const surf = beachy() ? ['Waves offshore', `${num(h.waveH, 1)} m`, spot.open ? 'reach the beach' : 'reef in front'] : spot.kind === 'flat' ? ['Surf', 'Flat', 'lagoon'] : ['Surf at beach', `${num(h.rating.height, 1)} m`, 'estimate'];
    $('now').innerHTML = [surf, ['Swell offshore', `${num(h.swellH, 1)} m`, `${num(h.swellT)} s from ${RULES.compass(h.swellD)}`], ['Wind', `${num(h.wind)} km/h`, `from ${RULES.compass(h.windDir)}, gusts ${num(h.gust)}`],
      ['Tide', h.tideNext > h.tide ? 'Rising' : 'Falling', `${num(h.tide, 1)} m`], ['Weather', `${num(h.temp)}°C`, `${WMO(h.code)}, rain ${num(h.rainP)}%`], ['Water', `${num(h.water)}°C`, `UV index ${num(h.uv)}`]]
      .map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b>${c}</dd></div>`).join('');
    $('nowfor').textContent = `${spot.name}, ${dayText(t.slice(0, 10))} at ${+t.slice(11, 13)}h${picked ? '' : ' (now)'}`;
    $('dtitle').textContent = `${dayText(t.slice(0, 10)).replace('today', 'Today')} at ${+t.slice(11, 13)}h: ${word(spot, h.rating.level).toLowerCase()}`;
    $('reasons').innerHTML = h.rating.reasons.map(r => `<li>${esc(r)}</li>`).join('');
  }
  models(spot, t); week(spot, t); tide(t); spots(); shops(); pins();
  const water = at('tamarin', nowHour())?.water;
  $('wetsuit').textContent = !Number.isFinite(water) ? '' : `Water is ${num(water)}°C. ` + (water >= 26 ? 'A rash vest is enough, no wetsuit needed.' : water >= 23 ? 'A short wetsuit is comfortable.' : 'Rent a wetsuit.');
}
// Second opinion: the same hour from three wave models and three wind models, for the chosen spot only.
const second = {};
async function models(spot, t) {
  if (beachy()) return void ($('models').textContent = '');
  const el = $('models'), key = spot.id; let s = second[key]; el.textContent = '';
  if (!s || s.at !== fetchedAt) {
    const q = (k, v, m) => `?latitude=${spot[k][0]}&longitude=${spot[k][1]}&hourly=${v}&models=${m}&timezone=Indian%2FMauritius&forecast_days=7`;
    s = second[key] = { at: fetchedAt, data: Promise.all([get('https://marine-api.open-meteo.com/v1/marine' + q('sea', 'wave_height', 'ecmwf_wam025,ncep_gfswave025,meteofrance_wave')), get('https://api.open-meteo.com/v1/forecast' + q('at', 'wind_speed_10m', 'ecmwf_ifs025,gfs_seamless,icon_seamless'))]) };
    s.data.catch(() => { if (second[key] === s) delete second[key]; });
  }
  try {
    const [a, b] = await s.data; if (spotId !== spot.id || (picked || nowHour()) !== t) return;
    const at = j => { const i = j.hourly.time.indexOf(t); return Object.entries(j.hourly).filter(([k]) => k !== 'time').map(([, v]) => v[i] ?? NaN); }, r = RULES.agree(at(a), at(b));
    if (r) el.textContent = `Three forecasts ${r.close ? 'agree' : 'differ'}: waves offshore ${r.waves.map(v => v.toFixed(1)).join('-')} m, wind ${r.winds.map(v => Math.round(v)).join('-')} km/h.${r.close ? '' : ' Check again before you go.'}`;
  } catch { }
}
function week(spot, t) {
  const hs = [...Array(11)].map((_, i) => i + 7), pad = n => String(n).padStart(2, '0'), focus = document.activeElement?.dataset?.t;
  $('week').tHead.innerHTML = `<tr><th scope="col">Hour</th>${hs.map(h => `<th scope="col">${h}</th>`).join('')}</tr>`;
  $('week').tBodies[0].innerHTML = days.map(d => `<tr><th scope="row">${dayName(d)} ${innerWidth > 500 ? d.slice(8, 10) + '.' + d.slice(5, 7) : d.slice(8, 10)}</th>${hs.map(n => {
    const time = `${d}T${pad(n)}:00`, h = at(spot.id, time), r = h?.rating || { level: 'unknown' }, past = time < nowHour(), v = Number.isFinite(r.height) ? r.height.toFixed(1) : beachy() && Number.isFinite(h?.temp) ? `${Math.round(h.temp)}°` : { good: '✓', caution: '!', no: '×' }[r.level] || '?';
    return `<td><button type="button" data-t="${time}" class="${r.level}${past ? ' past' : ''}" ${past ? 'disabled' : ''} aria-pressed="${time === t}" aria-label="${dayText(d)} ${n}h, ${word(spot, r.level)}${Number.isFinite(r.height) ? ', ' + r.height.toFixed(1) + ' metres' : ''}" title="${esc(word(spot, r.level))}${r.reasons ? ': ' + esc(r.reasons[0]) : ''}">${v}</button></td>`;
  }).join('')}</tr>`).join('');
  if (focus) document.querySelector(`[data-t="${focus}"]`)?.focus();
}
function tide(t) {
  const d = t.slice(0, 10), hs = (hours[spotId] || []).filter(h => h.time.startsWith(d) && Number.isFinite(h.tide)), svg = $('tide'), W = svg.clientWidth || 400, H = 150;
  if (hs.length < 3) { svg.innerHTML = ''; $('tidesum').textContent = 'No tide forecast.'; return; }
  const lo = Math.min(...hs.map(h => h.tide)), hi = Math.max(...hs.map(h => h.tide)), x = i => 14 + i * (W - 28) / (hs.length - 1), y = v => 112 - (v - lo) / (hi - lo || 1) * 80;
  const turn = hs.map((h, i) => { const p = hs[i - 1]?.tide, n = hs[i + 1]?.tide; return i && i < hs.length - 1 && (h.tide > p && h.tide >= n ? 'High' : h.tide < p && h.tide <= n ? 'Low' : ''); });
  const sel = hs.findIndex(h => h.time === t), [up, down] = suns[d] || [], uv = hs.filter(h => h.uv >= 8);
  $('sun').textContent = (up ? `Sunrise ${clock(up)}, sunset ${clock(down)}.` : '') + (uv.length ? ` Very strong sun ${+uv[0].time.slice(11, 13)}h-${+uv.at(-1).time.slice(11, 13) + 1}h.` : '');
  // Exact turning points: official times where we have them, otherwise the modelled hour.
  const real = hs[0].official && hs.at(-1).official, marks = real ? dayTurns(d).map(([ms, k, v]) => [(ms - RULES.ms(d + 'T00:00')) / 36e5, k === 'H' ? 'High' : 'Low', v]) : turn.map((k, i) => k && [i, k, hs[i].tide]).filter(Boolean);
  const line = [...hs.map((h, i) => [i, h.tide]), ...(real ? marks.map(m => [m[0], m[2]]) : [])].sort((a, b) => a[0] - b[0]), hm = v => clock('2000-01-01T' + new Date(Math.round(v * 60) * 6e4).toISOString().slice(11, 16));
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<path d="M${line.map(([i, v]) => x(i) + ' ' + y(v)).join('L')}" fill="none" stroke="currentColor" stroke-width="2"/>` +
    marks.map(([i, k, v]) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="currentColor"/><text x="${Math.min(W - 40, Math.max(40, x(i)))}" y="${y(v) + (k === 'High' ? -11 : 21)}" text-anchor="middle" font-size="14" fill="currentColor">${k} ${hm(i)}</text>`).join('') +
    (sel >= 0 ? `<line x1="${x(sel)}" x2="${x(sel)}" y1="${turn[sel] === 'High' ? y(hs[sel].tide) : 10}" y2="${turn[sel] === 'High' ? 146 : y(hs[sel].tide)}" stroke="var(--coral)" stroke-width="2"/><circle cx="${x(sel)}" cy="${y(hs[sel].tide)}" r="6" fill="var(--coral)" stroke="var(--bg)" stroke-width="2"/>` : '') +
    hs.map((h, i) => `<rect x="${x(i) - (W - 28) / 46}" y="0" width="${(W - 28) / 23}" height="${H}" fill="transparent"><title>${i}h: ${num(h.tide, 2)} m</title></rect>`).join('');
  $('ttitle').textContent = `Tide ${dayText(d)}`;
  $('tidesum').textContent = marks.map(([i, k, v], n) => `${n ? k.toLowerCase() : k} ${real ? '' : 'about '}${hm(i)} (${num(v, 1)} m)`).join(', ') + (real ? '. Official times.' : '. Modelled, and can be more than an hour early.');
}
const mins = p => live ? live.get(p.name) ?? null : p.drive ? p.drive[base] : null;
const driveText = p => { const m = mins(p); return m == null ? '' : m < 3 ? 'Close by' : `${Math.round(m)} min drive`; };
const dirs = p => `https://www.google.com/maps/dir/?api=1&destination=${p.at.join('%2C')}`;
const quote = (words, who, url) => `<blockquote>${words.startsWith('“') ? words : `"${words}"`}<cite>${url ? `<a href="${url}">${who}</a>` : who}</cite></blockquote>`;
const toilets = k => { const w = DATA.toilets[k]; return `<p class="wc"><b>Toilets:</b> ${w.places.map(([n, a, b]) => `<a href="${dirs({ at: [a, b] })}">${n}</a>`).join(', ')}. ${w.note}</p>`; };
function spots() {
  const t = picked || nowHour();
  $('spots').innerHTML = grouped(mine(), s => { const r = at(s.id, t)?.rating || { level: 'unknown', reasons: ['No forecast'] };
    return `<article><h3>${s.name}</h3><p><span class="pill ${r.level}">${word(s, r.level)}</span> ${driveText(s)}</p><p>${esc(r.reasons[0])}.</p><p>${s.text} ${s.watch}</p>${toilets(s.wc)}${(s.said || []).filter(q => !q[3] || (level >= q[3][0] && level <= q[3][1])).map(q => quote(q[0], q[1], q[2])).join('')}<p class="links"><a href="${dirs(s)}">Directions</a><a href="${s.src}">Source</a></p></article>`; });
}
const card = s => `<article><h3>${s.name}</h3><p>${s.tag}.${s.where || driveText(s) ? ' ' + (s.where ? [s.where, driveText(s).toLowerCase()].filter(Boolean).join(', ') : driveText(s)) + '.' : ''}</p><dl>${s.facts.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${s.quote ? quote(...s.quote) : ''}<p class="links">${s.tel ? `<a href="tel:${s.tel.replace(/ /g, '')}">${s.tel}</a>` : ''}${s.wa ? `<a href="https://wa.me/${s.wa}">WhatsApp</a>` : ''}${s.at ? `<a href="${dirs(s)}">Directions</a>` : ''}${s.url ? `<a href="${s.url}">Website</a>` : ''}</p></article>`;
function shops() {
  $('shops').innerHTML = grouped(DATA.shops, card);
  $('leisure').innerHTML = quads(PLACES).map(g => `<h3 class="group">${g.title}</h3><div class="cards">${g.items.map(card).join('')}</div>`).join('');
}
let map, layer;
function pins() {
  if (!map) return; layer.clearLayers();
  const add = (p, cls, sign, html) => L.marker(p.at, { icon: L.divIcon({ className: `pin ${cls}`, html: sign, iconSize: [30, 30], iconAnchor: ({ shop: [-3, 15] })[cls] || [15, 15] }), title: p.name, alt: p.name, zIndexOffset: cls === 'shop' ? 0 : 500 }).bindPopup(html).addTo(layer);
  mine().filter(s => s.pin !== false).forEach(s => { const r = at(s.id, picked || nowHour())?.rating || { level: 'unknown', reasons: [''] }; add(s, r.level, { good: '✓', caution: '!', small: '~', no: '×', unknown: '?' }[r.level], `<b>${s.name}</b><br>${word(s, r.level)}<br>${esc(r.reasons[0])}<br><a href="${dirs(s)}">Directions</a>`); });
  (beachy() ? PLACES : DATA.shops).filter(s => s.at).forEach(s => add(s, 'shop', beachy() ? '•' : 'S', `<b>${s.name}</b><br>${s.tag}<br>${s.tel || ''}<br><a href="${dirs(s)}">Directions</a>`));
}
if (window.L) {
  map = L.map('map', { scrollWheelZoom: false }).fitBounds([[-20.49, 57.30], [-19.99, 57.81]]);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
  const key = L.control({ position: 'topright' }); key.onAdd = () => { const d = L.DomUtil.create('div'); d.style.cssText = 'background:#fff;color:#062a2b;padding:6px 10px;border-radius:6px;font:14px/1.5 system-ui'; d.id = 'mapkey'; d.textContent = '✓ good · ! care · ~ small · × no · S shop'; return d; }; key.addTo(map);
  // Quadrant borders and names, under the pins.
  const C = RULES.CENTRE, out = d => { const a = d * Math.PI / 180; return [C[0] + 90 * Math.cos(a) / 111, C[1] + 90 * Math.sin(a) / 104.3]; };
  Object.values(RULES.BORDERS).forEach(d => L.polyline([C, out(d)], { color: '#062a2b', weight: 2, opacity: .55, dashArray: '6 6', interactive: false }).addTo(map));
  Object.entries({ north: [-19.935, 57.6], east: [-20.27, 57.96], south: [-20.565, 57.55], west: [-20.26, 57.24] }).forEach(([k, at]) => L.marker(at, { interactive: false, keyboard: false, zIndexOffset: -1000, icon: L.divIcon({ className: 'quad', html: RULES.QUADS[k], iconSize: [80, 24] }) }).addTo(map));
  layer = L.layerGroup().addTo(map);
  // Toilets show only when zoomed in, so they do not cover the beaches.
  const wc = L.layerGroup(Object.values(DATA.toilets).flatMap(w => w.places.map(([n, a, b]) => L.marker([a, b], { icon: L.divIcon({ className: 'pin wcpin', html: 'WC', iconSize: [30, 24] }), title: `Toilets, ${n}`, alt: `Toilets, ${n}` }).bindPopup(`<b>Toilets</b><br>${n}<br>${w.note}<br><a href="${dirs({ at: [a, b] })}">Directions</a>`))));
  const showWc = () => map.getZoom() >= 12 ? wc.addTo(map) : wc.remove(); map.on('zoomend', showWc); showWc();
 new ResizeObserver(() => map.invalidateSize()).observe($('map'));
}
const drawBase = () => { $('base').innerHTML = (live ? '<option value="me">My location</option>' : '') + options(Object.entries(DATA.bases).map(([id, b]) => ({ id, ...b }))); $('base').value = live ? 'me' : base; };
document.querySelectorAll('.checked').forEach(e => { e.textContent = DATA.checked; }); $('tideend').textContent = Object.keys(DATA.tides).at(-1).split('-').reverse().join('.');
// What the last trip update changed. Nothing shows until there is a change.
if (DATA.update) {
  const end = t => esc(t) + (/[.!?…]$/.test(t) ? '' : '.');
  const web = u => /^https?:/.test(u || '') ? ` <a href="${esc(u)}">Source</a>` : /^osm:/.test(u || '') ? ` <a href="https://www.openstreetmap.org/${esc(u.slice(4))}">Source</a>` : '';
  $('changed').hidden = false; $('changedon').textContent = `Updated ${DATA.update.date}.`;
  $('changes').innerHTML = DATA.update.changes.map(c => `<dt>${esc(c.what)}</dt><dd>${c.new === null ? 'Removed.' : end(c.new || 'No details')}${c.old ? ` Before: ${end(c.old)}` : ''}${web(c.source)}</dd>`).join('');
} else $('changed').remove();
$('nearby').innerHTML = grouped(DATA.nearby.map(a => ({ ...a, at: a.places.find(p => p[3])[3] })), a => `<article><h3>${a.name}</h3><dl>${a.places.map(([k, n, t, p], i) => `<dt>${i && a.places[i - 1][0] === k ? '' : k}</dt><dd>${p ? `<a href="${dirs({ at: p })}">${n}</a>` : `<b>${n}</b>`}${t ? ', ' + t.replace(/\+230 [\d ]+\d/, n => `<a href="tel:${n.replace(/ /g, '')}">${n}</a>`) : ''}</dd>`).join('')}</dl></article>`);
$('levels').innerHTML = Object.entries(DATA.levels).map(([k, l]) => `<label title="${l.name}"><input type="radio" name="level" value="${k}" aria-label="${k}, ${l.name}"><span>${k}</span></label>`).join('');
function setLevel(n) {
  level = n; store.set('mu-level', n); document.querySelector(`#levels [value="${n}"]`).checked = true;
  const l = lv(), hard = DATA.spots.filter(s => s.levels[0] > level);
  $('levelname').innerHTML = `<b>${l.name}.</b> ${l.about}`;
  $('limits').textContent = `Surf height in metres. Good for you: ${l.min.toFixed(1)}-${l.good.toFixed(1)} m, wind up to ${l.wind} km/h.`;
  $('avoid').textContent = hard.length ? `Not at your level: ${hard.map(s => s.name.split(',')[0]).join(', ')}.` : ''; $('avoid').hidden = !hard.length;
  if (beachy()) { $('limits').textContent = 'Air temperature by hour. Good means dry, not too windy, and sun you can sit in.'; $('avoid').hidden = true; }
  document.body.dataset.mode = mode; document.querySelector(`#modes [value="${mode}"]`).checked = true;
  $('spotstitle').textContent = beachy() ? 'Beaches' : 'Spots for you'; if ($('mapkey')) $('mapkey').textContent = beachy() ? '✓ good · ! care · × not now · • things to do' : '✓ good · ! care · ~ small · × no · S shop';
  rateAll(); spotId = (days.length && windows()[0]?.spot.id) || mine()[0].id;
  touched = false; $('spot').innerHTML = options(mine()); $('spot').value = spotId;
  if (days.length) render(); else { spots(); pins(); }
}
$('modes').onchange = e => { mode = e.target.value; store.set('mu-mode', mode); picked = null; setLevel(level); };
$('levels').onchange = e => setLevel(+e.target.value);
setLevel(level);
drawBase(); shops(); spots(); pins();
$('spot').onchange = e => { spotId = e.target.value; touched = true; if (days.length) render(); };
$('base').onchange = e => { if (e.target.value === 'me') return; base = e.target.value; chosen = true; live = null; $('locmsg').textContent = ''; store.set('mu-from', base); drawBase(); shops(); spots(); if (days.length) render(); };
$('week').onclick = e => { const t = e.target.dataset?.t; if (t) { picked = t === nowHour() ? null : t; render(); } };
$('backnow').onclick = () => { picked = null; render(); };
$('refresh').onclick = load;
const plan = () => `${best.spot.name}, ${dayName(best.day)} ${best.day.slice(8, 10)}.${best.day.slice(5, 7)}, ${best.start}h-${best.end}h`;
$('share').onclick = async () => {
  const text = `${beachy() ? 'Beach' : 'Surf at'} ${beachy() ? 'time: ' : ''}${plan()}. ${beachy() ? '' : `Level ${level}.`}`.trim(), url = location.origin + location.pathname;
  try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); $('planmsg').textContent = 'Copied.'; } }
  catch (e) { if (e.name !== 'AbortError') $('planmsg').textContent = 'Sharing did not work in this browser.'; }
};
$('calendar').onclick = () => {
  const utc = h => new Date(RULES.ms(`${best.day}T00:00`) + (h - 4) * 36e5).toISOString().replace(/[-:]|\.\d+/g, ''), txt = s => s.replace(/[,;]/g, '\\$&');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mauritius surf check//EN', 'BEGIN:VEVENT', `UID:${best.spot.id}-${best.day}-${best.start}@mauritius-surf`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${utc(best.start)}`, `DTEND:${utc(best.end)}`,
    `SUMMARY:${txt((beachy() ? 'Beach, ' : 'Surf, ') + best.spot.name)}`, `GEO:${best.spot.at.join(';')}`, `DESCRIPTION:${txt('Check the forecast again before you go. ' + location.origin + location.pathname)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `surf-${best.day}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
};
// The start is the listed town nearest to you, or Moka without a location. A town chosen by hand stays. The position is not sent anywhere.
function findStart() {
  if (chosen || live || refused || !navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(p => {
    const me = [p.coords.latitude, p.coords.longitude]; if (chosen || live || RULES.km(me, [-20.28, 57.55]) > 60) return;
    const k = RULES.nearest(me, DATA.bases); $('locmsg').textContent = `${DATA.bases[k].name} is the nearest to you.`;
    if (k === base) return; base = k; drawBase();
    if (days.length && !touched && !picked) setLevel(level); shops(); spots(); if (days.length) render();
  }, e => { refused = e.code === 1; }, { timeout: 10000, maximumAge: 6e5 });
}
$('locate').onclick = () => {
  if (!navigator.geolocation) return void ($('locmsg').textContent = 'Location is not available in this browser.');
  $('locmsg').textContent = 'Finding your location…';
  navigator.geolocation.getCurrentPosition(async p => {
    const me = [p.coords.latitude, p.coords.longitude], pts = [...DATA.spots, ...DATA.beaches, ...DATA.shops, ...PLACES].filter(x => x.at);
    if (RULES.km(me, [-20.28, 57.55]) > 60) return void ($('locmsg').textContent = 'You are not in Mauritius, so the start point stays the same.');
    try {
      // Position is rounded to about 1 km before it is sent to the routing service.
      const j = await get(`https://router.project-osrm.org/table/v1/driving/${[me.map(v => +v.toFixed(2)), ...pts.map(x => x.at)].map(([a, b]) => b + ',' + a).join(';')}?sources=0`);
      live = new Map(pts.map((x, i) => [x.name, j.durations[0][i + 1] == null ? null : j.durations[0][i + 1] / 60])); $('locmsg').textContent = ''; drawBase(); shops(); spots(); if (days.length) render();
    } catch { $('locmsg').textContent = 'Driving times did not load. Choose a town instead.'; }
  }, () => { $('locmsg').textContent = 'Location was refused. Choose a town instead.'; }, { timeout: 10000 });
};
let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW && days.length) { lastW = innerWidth; render(); } });
// New data only when the page opens or Refresh is pressed. Coming back to the page just moves "now" along.
document.addEventListener('visibilitychange', () => { if (!document.hidden && days.length) { if (picked && picked < nowHour()) picked = null; render(); } });
load();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
