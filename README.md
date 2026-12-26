# Mauritius surf check

Surf conditions in Mauritius, rated for five levels from absolute beginner to seasoned expert. Map, weather and surf panel, 7-day hourly table, spots, and shops.

The page loads live data in the browser on opening and every 15 minutes. It needs no server, build step, or API key.

- `data.js`: spots, shops, prices, driving times, and the limits for each level. Edit this file to make changes.
- `rules.js`: the rating rules.
- `app.js`: data loading and display.
- `tests/`: run with `node --test tests/*.test.js`.

Data: Open-Meteo (weather and marine), GDACS and JTWC (cyclones), OpenStreetMap (map), OSRM (driving times). Leaflet 1.9.4 is included under its BSD 2-Clause licence.
