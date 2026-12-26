// Places, prices and sources. Edit this file to change spots, shops or limits.
const DATA = {
  checked: '26.12.2026',
  // Surf height in metres, wind and gusts in km/h. min-good is rated good, above max is rated stay out.
  // guided: needs an instructor. hours: when a window counts.
  levels: {
    1: { name: 'Absolute beginner', about: 'First lessons, whitewater', min: 0.3, good: 0.8, max: 1.1, wind: 25, gust: 45, guided: true, hours: [9, 17] },
    2: { name: 'Beginner', about: 'Standing up, first small green waves', min: 0.4, good: 1.0, max: 1.3, wind: 25, gust: 45, guided: true, hours: [9, 17] },
    3: { name: 'Intermediate', about: 'Catching and turning on green waves', min: 0.6, good: 1.5, max: 2.0, wind: 28, gust: 50, hours: [6, 18] },
    4: { name: 'Advanced', about: 'Comfortable on reef and in current', min: 0.9, good: 2.2, max: 3.0, wind: 30, gust: 55, hours: [6, 18] },
    5: { name: 'Seasoned expert', about: 'Fast, shallow, and heavy waves', min: 1.2, good: 3.0, max: 4.0, wind: 35, gust: 60, hours: [6, 18] }
  },
  rules: { onshore: 15, boatWind: 20, paddleOffshore: 15, paddleMax: 25, rain24: 20 },
  bases: {
    flic: { name: 'Flic en Flac', at: [-20.284, 57.364] },
    port: { name: 'Port Louis', at: [-20.1625, 57.5012] },
    baie: { name: 'Grand Baie', at: [-20.013, 57.5846] },
    moka: { name: 'Moka', at: [-20.2196, 57.4957] }
  },
  // levels: [lowest, highest]. size: range the local school gives. at: where you leave the road. pin: false hides the marker.
  spots: [
    { id: 'tamarin', name: 'Tamarin Bay', kind: 'surf', levels: [1, 5], at: [-20.3268, 57.3770], sea: [-20.33, 57.33], onshore: [225, 315], swell: [[140, .1], [160, .25], [180, .5], [190, .75], [205, 1], [300, 1], [330, .6], [350, .35], [380, .1]], drive: { flic: 15, port: 32, baie: 51, moka: 30 }, lowTide: 'care',
      text: 'Sand inside, reef under the main peak. Mostly lefts. The surf school is on the beach.', watch: 'No lifeguard. Stay away from the river mouth after heavy rain.', src: 'https://surf-mauritius.com/surf-spots-in-mauritius/' },
    { id: 'smallreef', name: 'Small Reef, Le Morne', kind: 'boat', levels: [1, 5], size: [0.5, 2], at: [-20.4559, 57.3114], sea: [-20.47, 57.29], onshore: [225, 315], swell: [[120, .1], [150, .4], [170, .7], [190, 1], [270, 1], [300, .7], [330, .3], [350, .1]], drive: { flic: 37, port: 54, baie: 73, moka: 52 },
      text: 'Long, easy wave on days without wind. 15 minutes of paddling, or go by boat.', watch: 'Strong current in bigger swell.', src: 'https://surf-mauritius.com/surf-spots-in-mauritius/' },
    { id: 'patin', name: 'Patin Rouge, Le Morne', kind: 'boat', levels: [4, 5], size: [0.5, 2], at: [-20.4559, 57.3114], pin: false, sea: [-20.47, 57.29], onshore: [225, 315], swell: [[120, .1], [150, .4], [170, .7], [190, 1], [270, 1], [300, .7], [330, .3], [350, .1]], drive: { flic: 37, port: 54, baie: 73, moka: 52 }, lowTide: 'care',
      text: 'Left along the reef beside the main pass. Best at high tide, by boat.', watch: 'Reef, and current on the way back.', src: 'https://surf-mauritius.com/surf-spots-in-mauritius/' },
    { id: 'blackstone', name: 'Black Stone, Tamarin', kind: 'surf', levels: [4, 5], size: [1, 3], at: [-20.3268, 57.3770], pin: false, sea: [-20.33, 57.33], onshore: [225, 315], swell: [[140, .1], [160, .25], [180, .5], [190, .75], [205, 1], [300, 1], [330, .6], [350, .35], [380, .1]], drive: { flic: 15, port: 32, baie: 51, moka: 30 },
      text: 'Long wall in a strong south-west swell, sometimes a barrel. Better at low tide.', watch: 'Breaks in front of black rocks.', src: 'https://surf-mauritius.com/surf-spots-in-mauritius/' },
    { id: 'manawa', name: 'Manawa, Le Morne', kind: 'boat', levels: [4, 5], size: [0.5, 1.5], at: [-20.4559, 57.3114], pin: false, sea: [-20.47, 57.29], onshore: [225, 315], swell: [[120, .1], [150, .4], [170, .7], [190, 1], [270, 1], [300, .7], [330, .3], [350, .1]], drive: { flic: 37, port: 54, baie: 73, moka: 52 },
      text: 'Outer reef. The boat stays with you for the whole session.', watch: 'Very strong current.', src: 'https://surf-mauritius.com/surf-spots-in-mauritius/' },
    { id: 'oneeye', name: 'One Eye, Le Morne', kind: 'surf', levels: [5, 5], at: [-20.4672, 57.3057], sea: [-20.47, 57.29], onshore: [225, 315], swell: [[120, .1], [150, .4], [170, .7], [190, 1], [270, 1], [300, .7], [330, .3], [350, .1]], drive: { flic: 37, port: 54, baie: 73, moka: 52 }, lowTide: 'no',
      text: 'Fast left over shallow reef. Best on a rising tide.', watch: 'Strong current, and rescue is not possible.', src: 'https://www.flyedelweiss.com/ch/en/destinations/tips/surf/mauritius.html' },
    { id: 'flicflac', name: 'Flic en Flac lagoon', kind: 'flat', levels: [1, 2], at: [-20.2838, 57.3640], sea: [-20.33, 57.33], offshore: [45, 135], drive: { flic: 0, port: 30, baie: 50, moka: 28 },
      text: 'Flat water for paddling practice.', watch: 'East wind pushes you out. Stay where you can stand.', src: 'https://www.openstreetmap.org/?mlat=-20.2838&mlon=57.3640#map=15/-20.2838/57.3640' },
    { id: 'choisy', name: 'Mont Choisy lagoon', kind: 'flat', levels: [1, 2], at: [-20.0161, 57.5571], sea: [-20.0, 57.53], offshore: [45, 180], drive: { flic: 50, port: 23, baie: 6, moka: 35 },
      text: 'Flat water for paddling practice in the north.', watch: 'Speedboats and water scooters.', src: 'https://www.openstreetmap.org/?mlat=-20.0161&mlon=57.5571#map=15/-20.0161/57.5571' }
  ],
  // quote: exact words from the business website.
  shops: [
    { name: 'Tamarin Bay Surf School', where: 'Veranda Hotel, Tamarin', at: [-20.3272, 57.3780], drive: { flic: 15, port: 32, baie: 51, moka: 30 }, tag: 'Lessons and rental',
      facts: [['Boards', "Rs 500 for 1 hour, Rs 1'000 for 2 to 4 hours, Rs 1'500 a day"], ['Wetsuits', 'Also rash vests and booties. Ask for prices'], ['Lessons', "Rs 2'500 an hour, or Rs 3'500 for two people. Equipment included"], ['Deposit', "Rs 2'000 per board, plus ID"], ['Open', 'Daily 9h-17h']],
      quote: ['We were 3 beginners and Cyril managed to get us surfing in 20 minutes.', 'Jovian Hediger, on the school website'],
      tel: '+230 5257 5050', wa: '23052575050', url: 'https://surf-mauritius.com/rent-a-surf/' },
    { name: 'Lokal Surf', where: 'Tamarin Bay and Le Morne', tag: 'Lessons and guiding with Hugo', facts: [['Prices', 'On request']],
      quote: ['As soon as the 1st lesson ended, we directly booked for another one the next day', 'Antoine, Belgium, on the Lokal Surf website'],
      tel: '+230 5491 5309', wa: '23054915309', url: 'https://www.lokalsurf.com/' },
    { name: 'Pryde Club', where: 'Le Morne', at: [-20.4546, 57.3121], drive: { flic: 37, port: 54, baie: 73, moka: 52 }, tag: 'Lessons and boat transfers',
      facts: [['Lessons', "2 hours by boat, equipment included. Group Rs 4'600 each, private Rs 6'900"], ['Boat only', "Small Reef Rs 1'150 return, other spots Rs 2'300"]],
      tel: '+230 5989 1060', url: 'https://prydeclub.com/school/surfing/' },
    { name: 'Kitecamp Mauritius', where: 'Le Morne area', tag: 'Lessons and rental',
      facts: [['Boards', 'EUR 35 a day, EUR 150 a week'], ['Lessons', 'Group EUR 80 for 2 hours, boat not included']],
      tel: '+230 5429 7341', url: 'http://kitecampmauritius.com/surf_school/' },
    { name: 'Decathlon Bagatelle', where: 'Moka', at: [-20.2217, 57.4944], drive: { flic: 26, port: 11, baie: 30, moka: 5 }, tag: 'Rash vests, wetsuits, booties, and boards to buy', facts: [], url: 'https://www.decathlon.mu/search?q=surf' },
    { name: 'Decathlon Beau Plan', where: 'Pamplemousses', at: [-20.1038, 57.5671], drive: { flic: 38, port: 11, baie: 14, moka: 23 }, tag: 'Rash vests, wetsuits, booties, and boards to buy', facts: [], url: 'https://www.decathlon.mu/search?q=surf' }
  ]
};
if (typeof module !== 'undefined') module.exports = DATA;
