// Written by update/update.js from the files in data/. Edit those, then run: node update/update.js build
const DATA = {
 "checked": "30.12.2026, and 26.12.2026 for the west coast",
 "update": {
  "date": "30.12.2026",
  "changes": [
   {
    "what": "Boat to Île aux Cerfs, last boat back",
    "old": "16h-17h, so ask when you pay",
    "new": "About 16h-16h30, so ask when you pay",
    "source": "https://www.avygeo.com/en/activities/61682-ile-aux-cerfs"
   },
   {
    "what": "Bras d'Eau National Park, open",
    "old": "About 9h-17h",
    "new": "Until about 16h30",
    "source": "https://getyourtoursmauritius.pages.dev/attractions/bras-deau-national-park"
   },
   {
    "what": "Aquacity, prices",
    "old": "Call first, also for opening hours",
    "new": "Call first. Open about 8h30-16h",
    "source": "https://aquacity.mu/product/undersea-walk/"
   },
   {
    "what": "Île aux Bénitiers by catamaran, price",
    "old": "About EUR 60 to 100 each",
    "new": "EUR 78 each, EUR 38 for children aged 3 to 12",
    "source": "https://www.sejour-maurice.com/en/activity/catamaran-cruise-to-ile-aux-benitiers/"
   }
  ]
 },
 "levels": {
  "1": {"name":"Absolute beginner","about":"First lessons, whitewater","min":0.3,"good":0.8,"max":1.1,"wind":25,"gust":45,"guided":true,"hours":[9,17]},
  "2": {"name":"Beginner","about":"Standing up, first small green waves","min":0.4,"good":1,"max":1.3,"wind":25,"gust":45,"guided":true,"hours":[9,17]},
  "3": {"name":"Intermediate","about":"Catching and turning on green waves","min":0.6,"good":1.5,"max":2,"wind":28,"gust":50,"hours":[6,18]},
  "4": {"name":"Advanced","about":"Comfortable on reef and in current","min":0.9,"good":2.2,"max":3,"wind":30,"gust":55,"hours":[6,18]},
  "5": {"name":"Seasoned expert","about":"Fast, shallow, and heavy waves","min":1.2,"good":3,"max":4,"wind":35,"gust":60,"hours":[6,18]}
 },
 "rules": {"onshore":15,"boatWind":20,"paddleOffshore":15,"paddleMax":25,"rain24":20},
 "bases": {
  "flic": {"name":"Flic en Flac","at":[-20.284,57.364]},
  "port": {"name":"Port Louis","at":[-20.1625,57.5012]},
  "baie": {"name":"Grand Baie","at":[-20.013,57.5846]},
  "moka": {"name":"Moka","at":[-20.2196,57.4957]},
  "mare": {"name":"Belle Mare","at":[-20.1911,57.7752]}
 },
 "spots": [
  {
   "id": "tamarin",
   "wc": "tamarin",
   "name": "Tamarin Bay",
   "kind": "surf",
   "levels": [1,5],
   "at": [-20.3268,57.377],
   "sea": [-20.33,57.33],
   "onshore": [225,315],
   "swell": [[140,0.1],[160,0.25],[180,0.5],[190,0.75],[205,1],[300,1],[330,0.6],[350,0.35],[380,0.1]],
   "drive": {"flic":15,"port":32,"baie":51,"moka":30,"mare":65},
   "lowTide": "care",
   "text": "Sand inside, reef under the main peak. Mostly lefts. The surf school is on the beach.",
   "watch": "No lifeguard. Stay away from the river mouth after heavy rain.",
   "said": [
    [
     "there is a playful sandbar that is great for learning how to surf",
     "Evan Quarnstrom, visiting surfer, 2023",
     "https://evanquarnstrom.com/2023/05/27/the-irony-of-surfing-at-tamarin-bay/",
     [1,2]
    ],
    [
     "“Locals only,” he firmly stated with a finger pointing to the beach",
     "Evan Quarnstrom, on the main peak, 2023",
     "https://evanquarnstrom.com/2023/05/27/the-irony-of-surfing-at-tamarin-bay/",
     [3,5]
    ],
    ["Try and avoid the key surf spots on the weekend.","Surfd, 2018","https://surfd.com/travel/surfing-in-mauritius-and-the-myth-of-santosha",[3,5]]
   ],
   "src": "https://surf-mauritius.com/surf-spots-in-mauritius/"
  },
  {
   "id": "smallreef",
   "wc": "morne",
   "name": "Small Reef, Le Morne",
   "kind": "boat",
   "levels": [1,5],
   "size": [0.5,2],
   "at": [-20.4559,57.3114],
   "sea": [-20.47,57.29],
   "onshore": [225,315],
   "swell": [[120,0.1],[150,0.4],[170,0.7],[190,1],[270,1],[300,0.7],[330,0.3],[350,0.1]],
   "drive": {"flic":37,"port":54,"baie":73,"moka":52,"mare":87},
   "text": "Long, easy wave on days without wind. 15 minutes of paddling, or go by boat.",
   "watch": "Strong current in bigger swell.",
   "said": [
    ["perfect for learning to ride waves","IKSURF kite guide","https://www.iksurfmag.com/travel-guides/africa/mauritius/le-morne/",[1,3]],
    [
     "less hectic and localized than Tamarin, and they are often very uncrowded during the week",
     "Surfd, on the Le Morne waves, 2018",
     "https://surfd.com/travel/surfing-in-mauritius-and-the-myth-of-santosha"
    ]
   ],
   "src": "https://surf-mauritius.com/surf-spots-in-mauritius/"
  },
  {
   "id": "patin",
   "wc": "morne",
   "name": "Patin Rouge, Le Morne",
   "kind": "boat",
   "levels": [4,5],
   "size": [0.5,2],
   "at": [-20.4559,57.3114],
   "pin": false,
   "sea": [-20.47,57.29],
   "onshore": [225,315],
   "swell": [[120,0.1],[150,0.4],[170,0.7],[190,1],[270,1],[300,0.7],[330,0.3],[350,0.1]],
   "drive": {"flic":37,"port":54,"baie":73,"moka":52,"mare":87},
   "lowTide": "care",
   "text": "Left along the reef beside the main pass. Best at high tide, by boat.",
   "watch": "Reef, and current on the way back.",
   "src": "https://surf-mauritius.com/surf-spots-in-mauritius/"
  },
  {
   "id": "blackstone",
   "wc": "tamarin",
   "name": "Black Stone, Tamarin",
   "kind": "surf",
   "levels": [4,5],
   "size": [1,3],
   "at": [-20.3268,57.377],
   "pin": false,
   "sea": [-20.33,57.33],
   "onshore": [225,315],
   "swell": [[140,0.1],[160,0.25],[180,0.5],[190,0.75],[205,1],[300,1],[330,0.6],[350,0.35],[380,0.1]],
   "drive": {"flic":15,"port":32,"baie":51,"moka":30,"mare":65},
   "text": "Long wall in a strong south-west swell, sometimes a barrel.",
   "watch": "Breaks in front of black rocks. Guides disagree on the best tide, and one reports sharks at times, so ask locally.",
   "src": "https://surf-mauritius.com/surf-spots-in-mauritius/"
  },
  {
   "id": "manawa",
   "wc": "morne",
   "name": "Manawa, Le Morne",
   "kind": "boat",
   "levels": [3,5],
   "size": [0.5,1.5],
   "at": [-20.4559,57.3114],
   "pin": false,
   "sea": [-20.47,57.29],
   "onshore": [225,315],
   "swell": [[120,0.1],[150,0.4],[170,0.7],[190,1],[270,1],[300,0.7],[330,0.3],[350,0.1]],
   "drive": {"flic":37,"port":54,"baie":73,"moka":52,"mare":87},
   "text": "Big left on the outer reef, breaking into deep water. The boat stays with you.",
   "watch": "Very strong current.",
   "said": [
    [
     "It’s an easy wave to ride but should still be treated with respect, especially when it is big.",
     "IKSURF kite guide",
     "https://www.iksurfmag.com/travel-guides/africa/mauritius/le-morne/"
    ]
   ],
   "src": "https://surf-mauritius.com/surf-spots-in-mauritius/"
  },
  {
   "id": "oneeye",
   "wc": "morne",
   "name": "One Eye, Le Morne",
   "kind": "surf",
   "levels": [5,5],
   "at": [-20.4672,57.3057],
   "sea": [-20.47,57.29],
   "onshore": [225,315],
   "swell": [[120,0.1],[150,0.4],[170,0.7],[190,1],[270,1],[300,0.7],[330,0.3],[350,0.1]],
   "drive": {"flic":37,"port":54,"baie":73,"moka":52,"mare":87},
   "lowTide": "no",
   "text": "Fast left over shallow reef. Best on a rising tide.",
   "watch": "The lagoon drains through one pass, and nobody can fetch you on a big day.",
   "said": [
    [
     "if you're wondering whether you have the level for One Eye, you don't yet",
     "Kite in Moris, on the local rule, 2026",
     "https://www.kiteinmoris.com/en/blog_pages/one-eye-le-morne-spot-de-vagues-mythique-a-maurice"
    ],
    [
     "It breaks onto a shallow reef, and the consequences for failure are high.",
     "IKSURF kite guide",
     "https://www.iksurfmag.com/travel-guides/africa/mauritius/le-morne/"
    ]
   ],
   "src": "https://www.flyedelweiss.com/ch/en/destinations/tips/surf/mauritius.html"
  },
  {
   "id": "flicflac",
   "wc": "flic",
   "name": "Flic en Flac lagoon",
   "kind": "flat",
   "levels": [1,2],
   "at": [-20.2838,57.364],
   "sea": [-20.33,57.33],
   "offshore": [45,135],
   "drive": {"flic":0,"port":30,"baie":50,"moka":28,"mare":62},
   "text": "Flat water for paddling practice.",
   "watch": "East wind pushes you out. Stay where you can stand.",
   "src": "https://www.openstreetmap.org/?mlat=-20.2838&mlon=57.3640#map=15/-20.2838/57.3640"
  },
  {
   "id": "choisy",
   "wc": "choisy",
   "name": "Mont Choisy lagoon",
   "kind": "flat",
   "levels": [1,2],
   "at": [-20.0161,57.5571],
   "sea": [-20,57.53],
   "offshore": [45,180],
   "drive": {"flic":50,"port":23,"baie":6,"moka":35,"mare":42},
   "text": "Flat water for paddling practice in the north.",
   "watch": "Speedboats and water scooters.",
   "src": "https://www.openstreetmap.org/?mlat=-20.0161&mlon=57.5571#map=15/-20.0161/57.5571"
  },
  {
   "id": "bellemare",
   "wc": "mare",
   "name": "Belle Mare lagoon",
   "kind": "flat",
   "levels": [1,2],
   "at": [-20.1911,57.7752],
   "sea": [-20.19,57.83],
   "offshore": [225,315],
   "drive": {"flic":62,"port":49,"baie":39,"moka":46,"mare":0},
   "text": "Shallow, flat water for paddling practice in the east. The reef stops the waves, so there is no surf.",
   "watch": "Strong current near the reef passes. Keep to the marked swimming zones, away from the boats.",
   "src": "https://mauritiusmaps.com/en/place/belle-mare"
  },
  {
   "id": "palmar",
   "wc": "mare",
   "name": "Palmar lagoon",
   "kind": "flat",
   "levels": [1,2],
   "at": [-20.2015,57.7845],
   "sea": [-20.21,57.84],
   "offshore": [225,315],
   "drive": {"flic":64,"port":50,"baie":42,"moka":47,"mare":4},
   "text": "Flat and shallow, and quieter than Belle Mare.",
   "watch": "Wind usually builds after midday, so go in the morning.",
   "src": "https://unwindmauritius.com/experience-mauritius/beaches/palmar-beach/"
  }
 ],
 "shops": [
  {
   "name": "Tamarin Bay Surf School",
   "where": "Veranda Hotel, Tamarin",
   "at": [-20.3272,57.378],
   "drive": {"flic":15,"port":32,"baie":51,"moka":30,"mare":65},
   "tag": "Lessons and rental",
   "facts": [
    ["Boards","Rs 500 for 1 hour, Rs 1'000 for 2 to 4 hours, Rs 1'500 a day"],
    ["Wetsuits","Also rash vests and booties. Ask for prices"],
    ["Lessons","Rs 2'500 an hour, or Rs 3'500 for two people. Equipment included"],
    ["Deposit","Rs 2'000 per board, plus ID"],
    ["Open","Daily 9h-17h"]
   ],
   "quote": ["We were 3 beginners and Cyril managed to get us surfing in 20 minutes.","Jovian Hediger, on the school website"],
   "tel": "+230 5257 5050",
   "wa": "23052575050",
   "url": "https://surf-mauritius.com/rent-a-surf/"
  },
  {
   "name": "Tou Korek",
   "where": "Village Walk, La Gaulette, with a branch in Tamarin",
   "at": [-20.4259,57.3622],
   "drive": {"flic":30,"port":46,"baie":66,"moka":45,"mare":79},
   "tag": "The big surf and kite shop",
   "facts": [
    ["Stock","Boards, wetsuits, leashes, fins, sun cream"],
    ["Also","Rental, repairs, and second-hand gear"],
    ["Open","Mon-Sat 9h-19h, Sun 9h-13h"],
    ["Or call","+230 451 6017"]
   ],
   "quote": ["Broke my leash and they had a leash that I needed as well screws for my surfboard.","Charles O, Google review, October 2026"],
   "tel": "+230 5252 2633",
   "url": "http://www.kitesurf.mu/"
  },
  {
   "name": "Lokal Surf",
   "quad": "west",
   "where": "Tamarin Bay and Le Morne",
   "tag": "Lessons and guiding with Hugo",
   "facts": [["Prices","On request"]],
   "quote": ["As soon as the 1st lesson ended, we directly booked for another one the next day","Antoine, Belgium, on the Lokal Surf website"],
   "tel": "+230 5491 5309",
   "wa": "23054915309",
   "url": "https://www.lokalsurf.com/"
  },
  {
   "name": "Pryde Club",
   "where": "Le Morne",
   "at": [-20.4546,57.3121],
   "drive": {"flic":37,"port":54,"baie":73,"moka":52,"mare":87},
   "tag": "Lessons and boat transfers",
   "facts": [
    ["Lessons","2 hours, equipment included. Group Rs 4'600 each, two people Rs 5'750 each, private Rs 6'900. Boat extra"],
    ["Boat only","Small Reef Rs 1'150 return, other spots Rs 2'300"]
   ],
   "tel": "+230 5989 1060",
   "url": "https://prydeclub.com/"
  },
  {
   "name": "Kitecamp Mauritius",
   "quad": "south",
   "where": "Le Morne area",
   "tag": "Lessons and rental",
   "facts": [["Boards","EUR 35 a day, EUR 150 a week"],["Lessons","Group EUR 80 for 2 hours, boat not included"]],
   "tel": "+230 5429 7341",
   "url": "http://kitecampmauritius.com/surf_school/"
  },
  {
   "name": "Kitesurf Paradise",
   "quad": "east",
   "where": "Poste Lafayette and Anse la Raie",
   "tag": "Paddle boards and kitesurfing on the east coast",
   "facts": [
    ["Paddle board","EUR 20 for 1 hour, EUR 35 for 2 hours, EUR 60 a day, 10h-17h. Short wetsuit and life vest included"],
    ["Delivery","Free around Trou d'Eau Douce, EUR 15 to 50 elsewhere"],
    ["Lessons","Paddle board EUR 40 for 2 hours, on waves EUR 60"],
    ["Deposit","Yes, cash or cheque"]
   ],
   "tel": "+230 5491 4040",
   "url": "https://www.kiteschool-mauritius.com/index.php/en/tarifs"
  },
  {
   "name": "Aquacity",
   "quad": "east",
   "where": "Coastal Road, Belle Mare",
   "tag": "Kayaking, parasailing, and water-skiing",
   "facts": [["Prices","Call first. Open about 8h30-16h"]],
   "tel": "+230 5834 4620",
   "url": "https://aquacitymauritius.com/"
  },
  {
   "name": "Decathlon Bagatelle",
   "where": "Moka",
   "at": [-20.2217,57.4944],
   "drive": {"flic":26,"port":11,"baie":30,"moka":5,"mare":45},
   "tag": "Rash vests, wetsuits, booties, and boards to buy",
   "facts": [],
   "url": "https://www.decathlon.mu/search?q=surf"
  },
  {
   "name": "Decathlon Beau Plan",
   "where": "Pamplemousses",
   "at": [-20.1038,57.5671],
   "drive": {"flic":38,"port":11,"baie":14,"moka":23,"mare":41},
   "tag": "Rash vests, wetsuits, booties, and boards to buy",
   "facts": [],
   "url": "https://www.decathlon.mu/search?q=surf"
  },
  {
   "name": "Billabong",
   "where": "Coastal Road, Flic en Flac",
   "at": [-20.2791,57.3682],
   "drive": {"flic":1,"port":29,"baie":48,"moka":27,"mare":61},
   "tag": "Surfwear",
   "facts": [],
   "url": "https://www.exoticgroup.mu/fashion-retail/billabong"
  },
  {
   "name": "Quiksilver",
   "where": "Grand Baie",
   "at": [-20.013,57.5846],
   "drive": {"flic":49,"port":21,"baie":0,"moka":33,"mare":39},
   "tag": "Surfwear",
   "facts": [],
   "url": "https://www.exoticgroup.mu/fashion-retail/quiksilver"
  }
 ],
 "toilets": {
  "mare": {
   "places": [["Belle Mare, main beach",-20.19422,57.77488],["Belle Mare, north end",-20.18379,57.77409]],
   "note": "The main one has a shower. None mapped at Palmar, so use these."
  },
  "park": {
   "places": [["Bras d'Eau Road, by the national park",-20.14527,57.72667]],
   "note": "None mapped at the beach. This is the nearest, a few minutes by car."
  },
  "trou": {
   "places": [["By the beach",-20.23913,57.79214],["Near the boat jetty",-20.24346,57.78672]],
   "note": "The jetty one is free. One guide says they are not always working."
  },
  "cerfs": {
   "places": [["On the island",-20.26429,57.80395],["Trou d'Eau Douce, near the jetty",-20.24346,57.78672]],
   "note": "Some visitors advise avoiding the ones on the island."
  },
  "choisy": {"places":[["North end",-20.00934,57.55636]],"note":"About 750 m from the middle of the beach. Outdoor shower in the middle."},
  "biches": {"places":[["By the beach",-20.0354,57.54528],["North side",-20.03228,57.54548]],"note":"Outdoor showers along the beach."},
  "sables": {"places":[["Pointe aux Sables",-20.17441,57.43759],["Petit Verger (Ti Lac)",-20.17521,57.4347]],"note":"Free."},
  "albion": {"places":[["Behind the beach",-20.20995,57.40386]],"note":"Free, with changing rooms. Limited wheelchair access."},
  "flic": {
   "places": [["North",-20.28139,57.36534],["Middle",-20.28286,57.36464],["South",-20.28545,57.36409]],
   "note": "The north block is free and has wheelchair access. The south one has a shower."
  },
  "wolmar": {"places":[["Behind the beach",-20.30696,57.36717]],"note":"One visitor in June 2026 said they need repair."},
  "tamarin": {"places":[["Avenue Rose",-20.32672,57.37886]],"note":"Free, about 200 m behind the beach. None on the sand."},
  "preneuse": {"places":[["Royal Road",-20.3538,57.3656]],"note":"About 550 m inland. Visitors also report toilets and showers at the beach."},
  "morne": {
   "places": [["North end of the public beach",-20.45289,57.3129]],
   "note": "About 400 m from the main access. Reports differ on whether they are open. Bring paper."
  },
  "prairie": {
   "places": [["Coastal road, towards Baie du Cap",-20.48753,57.36634]],
   "note": "None mapped at the beach. This one is about 1.5 km east, open 6h-20h, and 6h-19h from May to September."
  }
 },
 "beaches": [
  {
   "id": "b-noires",
   "wc": "park",
   "name": "Roches Noires",
   "kind": "beach",
   "like": "bellemare",
   "at": [-20.1027,57.7184],
   "drive": {"flic":60,"port":32,"baie":23,"moka":44,"mare":20},
   "text": "Small beach between dark volcanic rocks, with lava caves nearby.",
   "watch": "Shallow coral and rocks, and no lifeguard. Guides disagree on swimming, so look first.",
   "src": "https://mauritiusmaps.com/en/place/roches-noires"
  },
  {
   "id": "b-lafayette",
   "wc": "park",
   "name": "Poste Lafayette",
   "kind": "beach",
   "like": "bellemare",
   "at": [-20.1282,57.7569],
   "drive": {"flic":63,"port":38,"baie":29,"moka":46,"mare":16},
   "text": "Wild and windy, with rocks, waves, and shade for a picnic. Bring your own food.",
   "watch": "Rocky and full of seaweed, so better for a walk than a swim. No lifeguard.",
   "src": "https://unwindmauritius.com/experience-mauritius/beaches/poste-lafayette-beach/",
   "said": [
    [
     "Great place for kite surfers, nature lovers and photographers, but not for swimmers.",
     "Visitor review on Airial",
     "https://airial.travel/attractions/mauritius/poste-lafayette-beach-86C7FWYT"
    ]
   ]
  },
  {
   "id": "b-brasdeau",
   "wc": "park",
   "name": "Bras d'Eau",
   "kind": "beach",
   "like": "bellemare",
   "at": [-20.1423,57.7434],
   "drive": {"flic":60,"port":40,"baie":31,"moka":44,"mare":13},
   "text": "Quiet, shallow bay next to the national park, with shade under the trees.",
   "watch": "Seagrass and coral underfoot, so wear shoes. No lifeguard, shops, or stalls.",
   "src": "https://unwindmauritius.com/experience-mauritius/beaches/bras-deau-beach/"
  },
  {
   "id": "b-bellemare",
   "wc": "mare",
   "name": "Belle Mare",
   "kind": "beach",
   "like": "bellemare",
   "at": [-20.1911,57.7752],
   "drive": {"flic":62,"port":49,"baie":39,"moka":46,"mare":0},
   "text": "Kilometres of white sand and a calm, shallow lagoon, with shade, food stalls, and free parking. Best at sunrise.",
   "watch": "Busy on Sundays. Current near the reef passes.",
   "src": "https://mauritiusmaps.com/en/place/belle-mare",
   "said": [
    [
     "The toilets were clean as well, which always makes a difference for a full day out.",
     "Tdavs, Google review, March 2026",
     "https://wanderlog.com/place/details/1229195/belle-mare-public-beach"
    ],
    [
     "Belle Mare beach is lovely and long, stony in places particularly the northern end.",
     "K T, Google review, April 2026",
     "https://wanderlog.com/place/details/1229195/belle-mare-public-beach"
    ]
   ]
  },
  {
   "id": "b-palmar",
   "wc": "mare",
   "name": "Palmar",
   "kind": "beach",
   "like": "palmar",
   "at": [-20.2015,57.7845],
   "drive": {"flic":64,"port":50,"baie":42,"moka":47,"mare":4},
   "text": "Same sand and lagoon as Belle Mare, with fewer people. Shade, and parking by the beach.",
   "watch": "Few facilities, no lifeguard, and wind in the afternoon.",
   "src": "https://unwindmauritius.com/experience-mauritius/beaches/palmar-beach/",
   "said": [
    [
     "Quiet beach if you just want to take a stroll and enjoy nature.",
     "Thia G, Google review, July 2026",
     "https://wanderlog.com/place/details/33730/palmar-public-beach"
    ]
   ]
  },
  {
   "id": "b-trou",
   "wc": "trou",
   "name": "Trou d'Eau Douce",
   "kind": "beach",
   "like": "palmar",
   "at": [-20.2391,57.7921],
   "drive": {"flic":67,"port":53,"baie":47,"moka":50,"mare":9},
   "text": "Village beach with shallow water and restaurants close by.",
   "watch": "Boats to Île aux Cerfs leave from here, so swim away from them.",
   "src": "https://www.vialala.com/en/blog/que-faire-a-trou-d-eau-douce"
  },
  {
   "id": "b-cerfs",
   "wc": "cerfs",
   "name": "Île aux Cerfs",
   "kind": "beach",
   "like": "palmar",
   "at": [-20.2435,57.7867],
   "drive": {"flic":67,"port":53,"baie":47,"moka":50,"mare":11},
   "text": "Island with white sand and a clear lagoon, 10 minutes by boat from Trou d'Eau Douce. Quieter coves are 15 minutes on foot from the jetty.",
   "watch": "Crowded at weekends and on public holidays, so take one of the first boats. Keep clear of the boat lanes.",
   "src": "https://mauritiusmaps.com/en/place/ile-aux-cerfs"
  },
  {
   "id": "b-choisy",
   "wc": "choisy",
   "name": "Mont Choisy",
   "kind": "beach",
   "like": "choisy",
   "at": [-20.0161,57.5571],
   "drive": {"flic":50,"port":23,"baie":6,"moka":35,"mare":42},
   "text": "Two kilometres of white sand backed by trees, with a wide shallow lagoon.",
   "watch": "Keep clear of the speedboats.",
   "src": "https://bellemaretours.com/blog/best-beaches-in-mauritius"
  },
  {
   "id": "b-biches",
   "wc": "biches",
   "name": "Trou aux Biches",
   "kind": "beach",
   "like": "choisy",
   "at": [-20.035,57.5445],
   "drive": {"flic":48,"port":21,"baie":8,"moka":33,"mare":43},
   "text": "Shallow, sheltered lagoon in the north. Good for swimming and snorkelling from the sand.",
   "watch": "Busy at weekends.",
   "src": "https://bellemaretours.com/blog/best-beaches-in-mauritius"
  },
  {
   "id": "b-sables",
   "wc": "sables",
   "name": "Pointe aux Sables",
   "kind": "beach",
   "like": "flicflac",
   "at": [-20.174,57.4379],
   "drive": {"flic":23,"port":14,"baie":34,"moka":17,"mare":56},
   "text": "Small local beaches close to Port Louis, including Petit Verger (Ti Lac).",
   "watch": "Rocks in the shallows, and some visitors found it dirty. Better for a walk than a swim.",
   "src": "https://www.worldbeachguide.com/mauritius/pointe-aux-sables.htm"
  },
  {
   "id": "b-albion",
   "wc": "albion",
   "name": "Albion",
   "kind": "beach",
   "like": "flicflac",
   "at": [-20.2113,57.403],
   "drive": {"flic":17,"port":18,"baie":37,"moka":19,"mare":58},
   "text": "Quiet on weekdays, with clear water, snorkelling, and some shade.",
   "watch": "Rocky entry with sea urchins, so wear shoes. No lifeguard.",
   "src": "https://www.airial.travel/attractions/mauritius/albion/albion-public-beach-S8eHqNuM",
   "said": [
    [
     "The water was so clear I could snorkel and see fish swimming below me.",
     "Visitor review on Airial",
     "https://www.airial.travel/attractions/mauritius/albion/albion-public-beach-S8eHqNuM"
    ]
   ]
  },
  {
   "id": "b-flic",
   "wc": "flic",
   "name": "Flic en Flac",
   "kind": "beach",
   "like": "flicflac",
   "at": [-20.2811,57.3646],
   "drive": {"flic":1,"port":30,"baie":49,"moka":28,"mare":62},
   "text": "Long white beach with shade, a calm lagoon, and snorkelling over the reef.",
   "watch": "Wear shoes in the water against urchins and coral.",
   "src": "https://beachverdict.com/guides/best-beaches-in-mauritius"
  },
  {
   "id": "b-wolmar",
   "wc": "wolmar",
   "name": "Wolmar",
   "kind": "beach",
   "like": "flicflac",
   "at": [-20.307,57.3657],
   "drive": {"flic":4,"port":33,"baie":53,"moka":31,"mare":66},
   "text": "Calm and less crowded, at the south end of Flic en Flac by the hotels. Shade and parking.",
   "watch": "Some visitors report sewage in the water, so look before you swim.",
   "src": "https://wanderlog.com/place/details/2224788/wolmar-public-beach",
   "said": [
    [
     "Beautiful beautiful beach perfect for sunset walk.",
     "Martin K, Google review, February 2026",
     "https://wanderlog.com/place/details/2224788/wolmar-public-beach"
    ],
    [
     "The worst thing about the beach is the toilet...",
     "Tracy M, Google review, June 2026",
     "https://wanderlog.com/place/details/2224788/wolmar-public-beach"
    ]
   ]
  },
  {
   "id": "b-tamarin",
   "wc": "tamarin",
   "name": "Tamarin beach",
   "kind": "beach",
   "like": "tamarin",
   "open": true,
   "river": true,
   "at": [-20.3262,57.3772],
   "drive": {"flic":15,"port":32,"baie":51,"moka":30,"mare":65},
   "text": "Next to the surf, with coffee and food stalls.",
   "watch": "Waves and current, so better for sitting than swimming.",
   "src": "https://wanderlog.com/place/details/33725/tamarin-public-beach",
   "said": [["great coffee and good vibes all around","M B, Google review, November 2025","https://wanderlog.com/place/details/33725/tamarin-public-beach"]]
  },
  {
   "id": "b-preneuse",
   "wc": "preneuse",
   "name": "La Preneuse",
   "kind": "beach",
   "like": "tamarin",
   "at": [-20.3538,57.3604],
   "drive": {"flic":19,"port":36,"baie":56,"moka":35,"mare":69},
   "text": "Small and quiet, just south of Tamarin, with a view of Le Morne.",
   "watch": "Boats and rocks, and little shade.",
   "src": "https://wanderlog.com/list/geoCategory/1593967/top-things-to-do-and-attractions-in-riviere-noire",
   "said": [
    ["Amazing sunset views","Trent M, Google review","https://wanderlog.com/list/geoCategory/1593967/top-things-to-do-and-attractions-in-riviere-noire"],
    [
     "Many boats, not very easy to swim.",
     "YJ S, Google review",
     "https://wanderlog.com/list/geoCategory/1593967/top-things-to-do-and-attractions-in-riviere-noire"
    ]
   ]
  },
  {
   "id": "b-morne",
   "wc": "morne",
   "name": "Le Morne",
   "kind": "beach",
   "like": "smallreef",
   "at": [-20.4559,57.3114],
   "drive": {"flic":37,"port":54,"baie":73,"moka":52,"mare":87},
   "text": "White sand under the mountain, with shade.",
   "watch": "Windy on kite days. Stay away from the reef pass.",
   "src": "https://wanderlog.com/list/geoCategory/1593967/top-things-to-do-and-attractions-in-riviere-noire",
   "said": [
    [
     "Managed to catch the sun set- that was 100% breath-taking!",
     "F I, Google review",
     "https://wanderlog.com/list/geoCategory/1593967/top-things-to-do-and-attractions-in-riviere-noire"
    ]
   ]
  },
  {
   "id": "b-prairie",
   "wc": "prairie",
   "name": "La Prairie",
   "kind": "beach",
   "like": "smallreef",
   "at": [-20.484,57.3534],
   "drive": {"flic":38,"port":54,"baie":74,"moka":53,"mare":87},
   "text": "Quiet, roomy beach south of Le Morne, with trees for a picnic.",
   "watch": "Guides disagree on whether swimming is safe, so ask locally.",
   "src": "https://explora.mu/photos-hd/la-prairie"
  }
 ],
 "leisure": [
  {
   "title": "East coast, near Belle Mare",
   "places": [
    {
     "name": "Boat to Île aux Cerfs",
     "tag": "Shared boats from the Trou d'Eau Douce jetty",
     "drive": {"flic":67,"port":53,"baie":47,"moka":50,"mare":11},
     "facts": [
      ["Price","About Rs 450 to 800 return each"],
      ["First boat","About 8h30-9h"],
      ["Last boat back","About 16h-16h30, so ask when you pay"],
      ["Waterfall","Some boats add Grand River South East"]
     ],
     "at": [-20.2435,57.7867],
     "url": "https://mauritiusmaps.com/en/place/ile-aux-cerfs"
    },
    {
     "name": "Bras d'Eau National Park",
     "tag": "Easy, flat, and shady forest trails, 2 to 5 km",
     "drive": {"flic":59,"port":37,"baie":27,"moka":42,"mare":12},
     "facts": [["Price","Free"],["Open","Until about 16h30"],["Bring","Water and insect repellent"]],
     "at": [-20.1453,57.7267],
     "url": "https://mauritiusgem.com/places/bras-deau"
    },
    {
     "name": "Flacq market",
     "quad": "east",
     "where": "Centre de Flacq",
     "tag": "Large open-air market",
     "drive": {"flic":55,"port":41,"baie":35,"moka":38,"mare":10},
     "facts": [["Open","6h-17h. Most guides say Wednesday and Sunday"],["Holidays","01.01 and 02.01 are public holidays, so ask first"]],
     "url": "https://www.cestee.com/destination/mauritius/central-flacq-market"
    },
    {
     "name": "Undersea walk",
     "quad": "east",
     "where": "Belle Mare",
     "tag": "Walk on the lagoon floor with an air helmet",
     "facts": [["Price","From about EUR 35"],["Time","15 to 20 minutes under water"]],
     "url": "https://mauritiusattractions.com/underwater-walk-belle-mare-p-1650.html"
    },
    {
     "name": "Horse riding on the beach",
     "quad": "east",
     "where": "Belle Mare",
     "tag": "One-hour ride",
     "facts": [["Price","From about EUR 74, book ahead"]],
     "url": "https://mauritiusattractions.com/horse-riding-belle-mare-beach-p-676.html"
    },
    {
     "name": "Beach Rouge",
     "tag": "Beach restaurant at the LUX* hotel",
     "drive": {"flic":63,"port":49,"baie":41,"moka":46,"mare":3},
     "facts": [["Open","About 12h-18h and 19h-22h, call first"]],
     "quote": [
      "the views are absolutely sensational!",
      "Naomi C, Google review, December 2023",
      "https://wanderlog.com/place/details/1391073/beach-rouge-lux-belle-mare"
     ],
     "tel": "+230 402 2000",
     "at": [-20.1989,57.7824],
     "url": "https://wanderlog.com/place/details/1391073/beach-rouge-lux-belle-mare"
    },
    {
     "name": "Chez Tino",
     "tag": "Creole food and seafood in Trou d'Eau Douce. Recent reviews are mixed",
     "drive": {"flic":67,"port":53,"baie":47,"moka":50,"mare":9},
     "facts": [["Open","10h30-15h and 18h-22h. Closed Tuesday and Sunday evening"]],
     "quote": ["Small airy balcony with sea views.","Anna-Marie D, Google review, January 2026","https://wanderlog.com/place/details/2802898/chez-tino"],
     "tel": "+230 480 2769",
     "at": [-20.2386,57.789],
     "url": "https://restaurants.mu/restaurant/chez-tino-trou-d-eau-douce--ChIJmbjFzun6fCER9Q3JWpkFRDY"
    }
   ]
  },
  {
   "title": "During the surf, near Tamarin",
   "places": [
    {
     "name": "KOKO Café",
     "tag": "Coffee by the Veranda hotel",
     "facts": [["Open","Daily from 8h"]],
     "tel": "+230 5983 5797",
     "at": [-20.3271,57.3778],
     "url": "https://restaurants.mu/restaurant/koko-cafe-tamarin--ChIJ1a59v81DfCERFy8ZDi6CZ-Y"
    },
    {
     "name": "Seven Colours Spa",
     "tag": "Massage at the Veranda Tamarin hotel",
     "drive": {"flic":15,"port":32,"baie":51,"moka":30,"mare":65},
     "facts": [["Open","Daily 9h-20h, book first"],["Price","About Rs 4'300 to 5'000 for 90 to 105 minutes"]],
     "at": [-20.3271,57.3778],
     "url": "https://deals.mu/mauritian-massage-seven-colours-spa-veranda-tamarin/"
    },
    {
     "name": "Tamarin Arts Centre",
     "tag": "Exhibitions and workshops",
     "drive": {"flic":15,"port":31,"baie":51,"moka":30,"mare":65},
     "facts": [["Open","Check the programme first"]],
     "at": [-20.3287,57.3752],
     "url": "https://www.tamarinartscentre.com/"
    },
    {
     "name": "Ruisseau Créole",
     "tag": "Shops and cafés at La Preneuse",
     "drive": {"flic":20,"port":36,"baie":56,"moka":35,"mare":69},
     "facts": [],
     "at": [-20.3577,57.3686]
    }
   ]
  },
  {
   "title": "Together afterwards",
   "places": [
    {
     "name": "Moon Bar'k",
     "quad": "west",
     "tag": "Bar on a catamaran in the Black River lagoon",
     "facts": [["Sunset","Daily 17h-18h45"],["Dinner","Daily from 19h15"],["Booking","WhatsApp, Rs 500 deposit"]],
     "quote": ["What a hidden gem, what a unique experience!","Ro S., Google review, on the bar's website"],
     "tel": "+230 5519 6831",
     "wa": "23055196831",
     "url": "https://moonbark.mu/"
    },
    {
     "name": "Rhumerie de Chamarel",
     "tag": "Rum distillery tour, tasting, and restaurant",
     "drive": {"flic":37,"port":53,"baie":69,"moka":49,"mare":81},
     "facts": [["Tours","Mon-Sat 9h30-16h30, closed Sunday"],["Price","Rs 800 with tasting"]],
     "tel": "+230 5988 4199",
     "at": [-20.4279,57.3965],
     "url": "https://www.rhumeriedechamarel.com/"
    },
    {
     "name": "Seven Coloured Earth",
     "tag": "Coloured dunes, waterfall, and tortoises",
     "drive": {"flic":37,"port":54,"baie":71,"moka":51,"mare":83},
     "facts": [["Open","Daily 8h30-17h30, last ticket 17h"],["Price","Rs 800"]],
     "at": [-20.4391,57.3898],
     "url": "https://chamarel7colouredearth.com/"
    },
    {
     "name": "Île aux Bénitiers by catamaran",
     "quad": "west",
     "tag": "Day cruise from Black River with lunch and snorkelling",
     "facts": [["Price","EUR 78 each, EUR 38 for children aged 3 to 12"],["Time","7 to 8 hours, book a day ahead"]],
     "url": "https://www.sejour-maurice.com/en/activity/catamaran-cruise-to-ile-aux-benitiers/"
    }
   ]
  }
 ],
 "bulletin": {
  "from": "2026-12-26T04:00",
  "until": "2026-12-27T04:00",
  "issued": "26.12, 4h30",
  "swell": 2,
  "text": "South-westerly swell of about 2 m beyond the reef. North-east wind 15 to 25 km/h. A few showers in the west this afternoon."
 },
 "tides": {
  "2026-12-25": "02:17H72 08:03L33 13:31H77 20:23L6",
  "2026-12-26": "03:02H71 08:54L34 14:18H75 21:12L9",
  "2026-12-27": "03:48H69 09:49L36 15:05H72 22:01L15",
  "2026-12-28": "04:35H67 10:46L38 15:54H66 22:50L23",
  "2026-12-29": "05:23H63 11:49L39 16:49H59 23:42L31",
  "2026-12-30": "06:16H60 13:01L39 18:03H53",
  "2026-12-31": "00:39L39 07:20H57 14:24L37 20:38H50",
  "2027-01-01": "01:50L45 08:36H55 15:52L34 23:26H53",
  "2027-01-02": "03:49L48 09:45H55 16:54L29",
  "2027-01-03": "00:05H56 05:36L47 10:31H57 17:36L25",
  "2027-01-04": "00:28H59 06:02L46 11:07H59 18:08L22",
  "2027-01-05": "00:46H60 06:19L44 11:39H62 18:37L19",
  "2027-01-06": "01:06H62 06:37L43 12:10H65 19:04L18",
  "2027-01-07": "01:29H64 06:58L41 12:39H68 19:30L17",
  "2027-01-08": "01:54H66 07:20L41 13:07H70 19:55L17",
  "2027-01-09": "02:19H67 07:44L40 13:34H72 20:20L18",
  "2027-01-10": "02:43H68 08:09L40 14:02H72 20:46L20",
  "2027-01-11": "03:07H68 08:38L39 14:32H71 21:13L23",
  "2027-01-12": "03:33H69 09:12L39 15:04H69 21:42L27",
  "2027-01-13": "04:01H68 09:52L39 15:39H65 22:13L31",
  "2027-01-14": "04:32H67 10:42L39 16:22H60 22:52L37",
  "2027-01-15": "05:11H65 11:52L39 17:28H54 23:56L42",
  "2027-01-16": "06:03H63 13:25L38 20:07H51",
  "2027-01-17": "01:36L46 07:21H61 15:00L33 23:00H56",
  "2027-01-18": "03:18L47 08:50H62 16:19L27 23:45H63",
  "2027-01-19": "04:47L45 10:07H66 17:20L20",
  "2027-01-20": "00:22H69 05:49L41 11:10H72 18:10L13",
  "2027-01-21": "00:58H74 06:37L37 12:02H78 18:56L9",
  "2027-01-22": "01:34H78 07:22L34 12:49H82 19:39L7",
  "2027-01-23": "02:10H81 08:05L33 13:33H85 20:20L9",
  "2027-01-24": "02:45H81 08:48L32 14:15H84 20:59L13",
  "2027-01-25": "03:18H79 09:31L33 14:56H80 21:35L21",
  "2027-01-26": "03:48H76 10:13L35 15:37H74 22:09L29",
  "2027-01-27": "04:14H71 10:57L37 16:18H66 22:39L38",
  "2027-01-28": "04:34H66 11:46L39 17:06H58 22:59L46",
  "2027-01-29": "04:41H62 12:53L41",
  "2027-01-30": "04:05H59 14:54L40",
  "2027-01-31": "03:06H57 17:03L35"
 },
 "nearby": [
  {
   "name": "Belle Mare",
   "places": [
    ["Coffee","Beach Cafe","",[-20.19702,57.77535]],
    ["Food","Raj Super Snack","",[-20.19779,57.77512]],
    ["Food","Restaurant Ravi","",[-20.19803,57.77439]],
    ["Food","Poonam","supermarket",[-20.19694,57.77539]],
    ["Doctor","Community Health Centre","Mon-Fri 8h-16h, Sat 8h-12h",[-20.19723,57.77503]],
    ["Parking","At the public beach","free, full early on Sundays"],
    ["Toilets","Public beach","",[-20.19422,57.77488]]
   ]
  },
  {
   "name": "Trou d'Eau Douce",
   "places": [
    ["Coffee","KOACAFE","",[-20.23854,57.78994]],
    ["Food","Green Island Beach","Tue-Sun 10h-23h, +230 5251 7152",[-20.23844,57.79278]],
    ["Food","Sous le Manguier","Tue-Sun 10h-20h, +230 5252 5397",[-20.2397,57.78587]],
    ["Food","Pizza de l'Est","Wed-Sun 11h30-14h30 and 17h30-21h30, +230 5907 2787",[-20.24169,57.78393]],
    ["Food","Save Mart","supermarket",[-20.23883,57.78851]],
    ["Toilets","By the beach","",[-20.23913,57.79214]]
   ]
  },
  {
   "name": "Centre de Flacq",
   "places": [
    ["Food","Super U","large supermarket",[-20.18406,57.72277]],
    ["Food","Winner's","supermarket",[-20.19283,57.72684]],
    ["Pharmacy","Pharmacy Rose","by Super U",[-20.18393,57.72298]],
    ["Cash","MCB","",[-20.1964,57.72255]],
    ["Hospital","Sir Anerood Jugnauth Hospital","the public hospital for the east. In an emergency call 114",[-20.19578,57.7011]]
   ]
  },
  {
   "name": "Poste Lafayette and Roches Noires",
   "places": [
    ["Food","Seabell","",[-20.14231,57.73895]],
    ["Food","Mr Berti","pizza and coffee, daily 9h-21h",[-20.10525,57.71778]],
    ["Food","Le Poivrier La Plage","Azuri, Tue-Sun 12h-22h, +230 5824 2062",[-20.09465,57.70917]]
   ]
  },
  {
   "name": "Tamarin",
   "places": [
    ["Coffee","Coffee Shore","on the beach",[-20.32805,57.37667]],
    ["Coffee","KOKO Café","by the Veranda hotel, +230 5983 5797"],
    ["Coffee","The Break","coffee and poke bowls, two minutes from the bay"],
    ["Food","La Cosa Nostra","pizza, Tue-Sun 10h-15h and 18h-22h, +230 483 6169",[-20.3289,57.37684]],
    ["Food","Le Whatever","French, Tue-Sat 11h30-21h30",[-20.32742,57.38364]],
    ["Parking","At the beach","limited, so go early"],
    ["Toilets","Behind the beach","",[-20.32671,57.37885]],
    ["Pharmacy","Royal Road","cash machine next door",[-20.32754,57.38407]],
    ["Doctor","Life Medical Center","",[-20.33228,57.38488]]
   ]
  },
  {
   "name": "Le Morne",
   "places": [
    ["Food","Embafilao","on the beach, 8h30-15h",[-20.45438,57.31239]],
    ["Food","Wapalapam","curry and fish, +230 450 5641",[-20.44325,57.32222]],
    ["Toilets","Public beach","",[-20.45288,57.31289]]
   ]
  },
  {
   "name": "Flic en Flac",
   "places": [
    ["Coffee","Coffee Corner","",[-20.27997,57.36646]],
    ["Food","Jerk House","Jamaican, Wed-Sun 17h-21h",[-20.28504,57.36488]],
    ["Food","Jumbo Express","supermarket, from 8h",[-20.27909,57.36841]],
    ["Doctor","Clinique de L'Occident","open 24 hours, +230 453 5658",[-20.27665,57.36996]],
    ["Pharmacy","Pharmacie de L'Occident","open 24 hours, +230 453 5858",[-20.27651,57.36992]],
    ["Cash","MCB","",[-20.27902,57.368]],
    ["Toilets","Public beach","",[-20.28139,57.36533]]
   ]
  },
  {
   "name": "Mont Choisy",
   "places": [
    ["Food","Coral Azur","pizza, daily 12h-21h, +230 5253 6070",[-20.02294,57.55226]],
    ["Food","Stephanie Snack","daily 10h30-14h30 and 18h-22h",[-20.02281,57.55489]],
    ["Toilets","North end","",[-20.00933,57.55636]]
   ]
  }
 ]
};
if (typeof module !== 'undefined') module.exports = DATA;
