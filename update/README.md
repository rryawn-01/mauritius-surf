# Trip update

Run this before a trip. It re-reads the sources for one area, shows what changed, and changes the app only after approval. It never runs by itself. It needs Node 18 or later and `curl`, and `pdftotext` for price lists in PDF.

1. `node update/update.js check east 2027-02-12 2027-02-15` compares the sources with the last reading. Areas: `north`, `east`, `south` (Le Morne, La Gaulette, Chamarel), `west` (Pointe aux Sables to La Preneuse), `centre`, or `all`. Join several with a comma. Nothing in `data/` changes.
2. Work through the three lists: look first, read again, and check by hand. Page text is in `.update/pages/`. Put each result in `.update/changes.json`:

```json
[
  { "path": ["shops", "Tamarin Bay Surf School", "facts", "Boards", 1], "new": "Rs 600 for 1 hour", "source": "https://…", "why": "New price list" },
  { "path": ["leisure", "East coast, near Belle Mare", "places", "Flacq market", "facts", "Holidays", 1], "new": null, "why": "The holidays are over" },
  { "path": ["toilets", "mare", "note"], "confirm": true, "source": "https://…" }
]
```

   `new` replaces the value, `null` removes it, and `confirm` records that it was checked and is the same. `source` can be left out when it is the same page. A dated note or the tide table also takes `until`.
3. `node update/update.js preview` shows old value, new value, and source, and says whether the new value is on the source page. It prints a code.
4. After approval, `node update/update.js apply <code>` updates the data and the page version. The code works only for the changes that were shown. Then run the tests, commit, and push.
5. `node update/update.js rollback` returns to the version before.

## Files in `data/`

- `places.json`: everything the app shows. Coordinates, driving times, and limits for each level are here too.
- `facts.json`: one record for each fact, with its place in `places.json`, kind, area, source, and the date it was last confirmed. `on_page` says whether the source page showed the value at the last full reading.
- `sources.json`: each source page, its kind, and when it was last read.
- `prints.json`: a short code for each line of each source page, and the version of each map entry. The page text itself is not stored.
- `changes.json`: every change, with old value, new value, and source.
- `previous/`: the version before the last update.

`data.js` is written from these files. After editing them by hand, run `node update/update.js build bump`.

## When a fact is due

- Every trip: prices, opening hours, and links.
- After 180 days: phone numbers, toilets, reviews, warnings, and nearby places.
- After 365 days: descriptions.
- On its end date: holiday notes and the tide table.

A fact whose source page has not changed is confirmed without reading. A page that refuses automatic reading is never counted as unchanged. A new place needs an entry in `places.json`, with a position (`at`) or a quadrant (`quad`), and a record for each of its facts, and the build stops if one is missing. After adding places, run `node update/update.js start` to record all sources again. Emergency numbers, first aid, and camera links are in `index.html` and are not covered.
