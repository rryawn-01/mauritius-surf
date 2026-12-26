# Mauritius surf check

A web page that shows whether surf conditions in Mauritius suit a first lesson. It has a map, a weather and surf panel, a 7-day hourly rating, beginner spots, and surf shops.

The page loads live data in the browser on opening and every 15 minutes. It needs no server, build step, or API key.

- `data.js`: spots, shops, prices, driving times, and rating limits. Edit this file to make changes.
- `rules.js`: the rating rules.
- `app.js`: data loading and display.
- `tests/`: run with `node --test tests/*.test.js`.

Data: Open-Meteo (weather and marine), GDACS (cyclones), OpenStreetMap (map), OSRM (driving times). Leaflet 1.9.4 is included under its BSD 2-Clause licence.
