// Places, prices and sources. Edit this file to change spots, shops or limits.
const DATA = {
  checked: '26.12.2026',
  // Limits for a first-lesson surfer: metres and km/h.
  limits: { flat: 0.3, good: 0.8, max: 1.1, wind: 25, onshore: 15, gust: 45, paddleOffshore: 15, paddleMax: 25, rain24: 20 },
  bases: {
    flic: { name: 'Flic en Flac', at: [-20.284, 57.364] },
    port: { name: 'Port Louis', at: [-20.1625, 57.5012] },
    baie: { name: 'Grand Baie', at: [-20.013, 57.5846] },
    moka: { name: 'Moka', at: [-20.2196, 57.4957] }
  },
  spots: [
    { id: 'tamarin', name: 'Tamarin Bay', kind: 'surf', at: [-20.3268, 57.3770], sea: [-20.33, 57.33],
      onshore: [225, 315], swell: [[140, .1], [160, .25], [180, .5], [190, .75], [205, 1], [300, 1], [330, .6], [350, .35], [380, .1]], tideMatters: true,
      drive: { flic: 15, port: 32, baie: 51, moka: 30 },
      text: 'The first choice for a first lesson. The surf school is on the beach and teaches in shallow water with foam boards.',
      watch: 'Reef lies under the main peak, so stay in the inside whitewater. There is no lifeguard. Avoid the river mouth after heavy rain.',
      src: 'https://surf-mauritius.com/surf-spots-in-mauritius/' },
    { id: 'smallreef', name: 'Small Reef, Le Morne', kind: 'boat', at: [-20.4559, 57.3114], sea: [-20.47, 57.29],
      onshore: [225, 315], swell: [[120, .1], [150, .4], [170, .7], [190, 1], [270, 1], [300, .7], [330, .3], [350, .1]], tideMatters: false,
      drive: { flic: 37, port: 54, baie: 73, moka: 52 },
      text: 'A gentle wave on days without wind, reached by a school boat. Book a lesson and do not paddle out alone.',
      watch: 'It is about 15 minutes of paddling from shore and the current is strong in larger swell. The marker shows the beach, not the wave.',
      src: 'https://surf-mauritius.com/surf-spots-in-mauritius/' },
    { id: 'flicflac', name: 'Flic en Flac lagoon', kind: 'flat', at: [-20.2838, 57.3640], sea: [-20.33, 57.33], offshore: [45, 135],
      drive: { flic: 0, port: 30, baie: 50, moka: 28 },
      text: 'Flat water for practising paddling and standing up. There are no waves to ride inside the lagoon.',
      watch: 'East wind blows away from the beach. Stay where you can stand, wear reef shoes, and keep clear of the reef passes.',
      src: 'https://www.openstreetmap.org/?mlat=-20.2838&mlon=57.3640#map=15/-20.2838/57.3640' },
    { id: 'choisy', name: 'Mont Choisy lagoon', kind: 'flat', at: [-20.0161, 57.5571], sea: [-20.0, 57.53], offshore: [45, 180],
      drive: { flic: 50, port: 23, baie: 6, moka: 35 },
      text: 'The flat-water option in the north. Use it for paddling practice, not for surfing.',
      watch: 'Speedboats and water scooters use this coast. Stay in the swimming zone.',
      src: 'https://www.openstreetmap.org/?mlat=-20.0161&mlon=57.5571#map=15/-20.0161/57.5571' }
  ],
  avoid: [
    { name: 'One Eye', at: [-20.4672, 57.3057], why: 'Fast wave over shallow reef with strong current. Experts only.' },
    { name: 'Manawa', why: 'Offshore reef reached by boat, with a very strong current at times.' },
    { name: 'Black Stone, Tamarin', why: 'Breaks in front of rocks. For experienced surfers.' },
    { name: 'Patin Rouge, Le Morne', why: 'Breaks along the reef beside the main pass.' }
  ],
  shops: [
    { name: 'Tamarin Bay Surf School', where: 'Veranda Hotel, Tamarin', at: [-20.3272, 57.3780], drive: { flic: 15, port: 32, baie: 51, moka: 30 }, tag: 'Lessons and rental', first: true,
      facts: [['Board rental', "Rs 500 for 1 hour, Rs 1'000 for 2 to 4 hours, Rs 1'500 for a day"], ['Wetsuits', 'Wetsuits, rash vests and booties for rent. Prices not published, so ask'], ['Lesson', "Private Rs 2'500 per hour, two people Rs 3'500. Foam board, booties and wetsuit included"], ['Bring', "Passport or ID, and Rs 2'000 deposit per board"], ['Hours', 'Every day, 9h-17h']],
      tel: '+230 5257 5050', wa: '23052575050', url: 'https://surf-mauritius.com/rent-a-surf/' },
    { name: 'Lokal Surf', where: 'Tamarin Bay and Le Morne', drive: null, tag: 'Lessons',
      facts: [['Lesson', 'First-wave lessons with Hugo. Prices not published'], ['Rental', 'Not listed on the website, so ask']],
      tel: '+230 5491 5309', wa: '23054915309', url: 'https://www.lokalsurf.com/' },
    { name: 'Pryde Club', where: 'Le Morne', at: [-20.4546, 57.3121], drive: { flic: 37, port: 54, baie: 73, moka: 52 }, tag: 'Lessons by boat',
      facts: [['Lesson', "Group Rs 4'600, private Rs 6'900 per person for 2 hours. Boat and equipment included"]],
      tel: '+230 5989 1060', url: 'https://prydeclub.com/school/surfing/' },
    { name: 'Kitecamp Mauritius', where: 'Le Morne area', drive: null, tag: 'Lessons and rental',
      facts: [['Board rental', 'EUR 35 per day, EUR 150 per week'], ['Lesson', 'Group EUR 80 for 2 hours. Boat costs extra']],
      tel: '+230 5429 7341', url: 'http://kitecampmauritius.com/surf_school/' },
    { name: 'Decathlon Bagatelle', where: 'Bagatelle, Moka', at: [-20.2217, 57.4944], drive: { flic: 26, port: 11, baie: 30, moka: 5 }, tag: 'Buy equipment',
      facts: [['Stock', 'Online shop lists rash vests, neoprene shoes, surf wetsuits and boards'], ['Before you go', 'Check store stock and opening hours online']],
      url: 'https://www.decathlon.mu/search?q=surf' },
    { name: 'Decathlon Beau Plan', where: 'Pamplemousses', at: [-20.1038, 57.5671], drive: { flic: 38, port: 11, baie: 14, moka: 23 }, tag: 'Buy equipment',
      facts: [['Best for', 'The nearest of these shops to Grand Baie'], ['Before you go', 'Check store stock and opening hours online']],
      url: 'https://www.decathlon.mu/search?q=surf' }
  ]
};
if (typeof module !== 'undefined') module.exports = DATA;
