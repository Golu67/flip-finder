// Edit this file to add areas, categories or items.

// Address of the eBay service (see ebay-service/SETUP.md). Leave "" to hide eBay listings.
const EBAY_SERVICE = "";

// [name, craigslist site, example ZIP, facebook city name]
// Leave the Facebook name "" to use the location saved in the visitor's account.
const AREAS = [
  ["Atlanta", "atlanta", "30303", "atlanta"],
  ["Austin", "austin", "78701", "austin"],
  ["Baltimore", "baltimore", "21202", "baltimore"],
  ["Boston", "boston", "02108", "boston"],
  ["Charlotte", "charlotte", "28202", "charlotte"],
  ["Chicago", "chicago", "60601", "chicago"],
  ["Cincinnati", "cincinnati", "45202", ""],
  ["Cleveland", "cleveland", "44113", ""],
  ["Columbus, OH", "columbus", "43215", ""],
  ["Dallas / Fort Worth", "dallas", "75201", "dallas"],
  ["Denver", "denver", "80202", "denver"],
  ["Detroit", "detroit", "48226", "detroit"],
  ["Houston", "houston", "77002", "houston"],
  ["Indianapolis", "indianapolis", "46204", ""],
  ["Kansas City", "kansascity", "64106", ""],
  ["Las Vegas", "lasvegas", "89101", ""],
  ["Los Angeles", "losangeles", "90012", "la"],
  ["Miami", "miami", "33130", "miami"],
  ["Milwaukee", "milwaukee", "53202", ""],
  ["Minneapolis", "minneapolis", "55401", "minneapolis"],
  ["Nashville", "nashville", "37203", "nashville"],
  ["New York City", "newyork", "10001", "nyc"],
  ["Orlando", "orlando", "32801", "orlando"],
  ["Philadelphia", "philadelphia", "19103", "philly"],
  ["Phoenix", "phoenix", "85003", "phoenix"],
  ["Pittsburgh", "pittsburgh", "15222", ""],
  ["Portland, OR", "portland", "97204", "portland"],
  ["Raleigh", "raleigh", "27601", ""],
  ["Sacramento", "sacramento", "95814", ""],
  ["Salt Lake City", "saltlakecity", "84101", ""],
  ["San Antonio", "sanantonio", "78205", "sanantonio"],
  ["San Diego", "sandiego", "92101", "sandiego"],
  ["San Francisco Bay Area", "sfbay", "94103", "sanfrancisco"],
  ["Seattle", "seattle", "98101", "seattle"],
  ["St. Louis", "stlouis", "63101", ""],
  ["Tampa", "tampa", "33602", ""],
  ["Washington, DC", "washingtondc", "20001", "dc"]
];

// code = Craigslist category code
// buy   = low end of what a bargain tends to cost
// resale = [low, high] rough resale estimate for a working item in good shape
const CATEGORIES = {
  bikes: { name: "Bikes", code: "bia", browse: "bike", items: [
    { q: "Trek mountain bike", buy: 60, resale: [180, 400], look: "Aluminum frame, straight wheels, smooth shifting.", avoid: "Cracked frames and missing serial numbers." },
    { q: "Specialized bike", buy: 60, resale: [180, 450], look: "Rockhopper, Hardrock and Sirrus models.", avoid: "Prices far too low with no story. It may be stolen, so check the serial number at bikeindex.org." },
    { q: "Cannondale bike", buy: 70, resale: [200, 450], look: "Older US-made aluminum frames.", avoid: "Dents in thin aluminum tubes." },
    { q: "vintage road bike", buy: 40, resale: [130, 300], look: "Schwinn, Peugeot, Fuji and Bianchi with lugged steel frames.", avoid: "A seatpost or stem that is rusted in place." },
    { q: "Strider balance bike", buy: 15, resale: [45, 80], look: "Clean grips and intact foam tires.", avoid: "Missing seatpost or bent fork." },
    { q: "electric bike", buy: 200, resale: [450, 900], look: "Known brand, charger included, battery that holds a charge.", avoid: "Swollen, damaged or homemade batteries." }
  ]},
  furniture: { name: "Chairs and furniture", code: "fua", browse: "furniture", items: [
    { q: "Herman Miller Aeron", buy: 120, resale: [320, 600], look: "Size B, the label under the seat, working tilt.", avoid: "Torn mesh and a cylinder that sinks." },
    { q: "Steelcase Leap chair", buy: 70, resale: [200, 380], look: "Version 2 with adjustable arms. Office closings are a good source.", avoid: "Cracked arm pads unless the price covers new ones." },
    { q: "mid century chair", buy: 40, resale: [130, 350], look: "Solid teak or walnut, maker marks underneath.", avoid: "Loose joints and modern copies." },
    { q: "solid wood dresser", buy: 40, resale: [130, 300], look: "Dovetailed drawers that slide well.", avoid: "Particle board, odors and signs of bed bugs." },
    { q: "West Elm", buy: 60, resale: [160, 400], look: "Side tables, desks and shelves that fit in a car.", avoid: "Sofas with stains or pet damage." },
    { q: "wood dining chairs set", buy: 40, resale: [120, 280], look: "Matching sets of four or six.", avoid: "Wobbly legs and mismatched sets." }
  ]},
  tools: { name: "Tools", code: "tla", browse: "tools", items: [
    { q: "Milwaukee M18", buy: 40, resale: [100, 220], look: "Kits with batteries and a charger.", avoid: "Fake batteries and engraved company names." },
    { q: "DeWalt 20V", buy: 35, resale: [90, 200], look: "Brushless models and bundles you can split up.", avoid: "Batteries that will not charge." },
    { q: "Snap-on tools", buy: 40, resale: [120, 350], look: "Ratchets, sockets and wrench sets.", avoid: "Worn ratchet teeth and incomplete sets." },
    { q: "Honda generator", buy: 250, resale: [500, 850], look: "EU2000i or EU2200i that starts in a few pulls.", avoid: "Units that sat for years with old gas." },
    { q: "table saw", buy: 60, resale: [150, 350], look: "Straight fence and a working blade guard.", avoid: "Rusty tops and motor noise." }
  ]},
  electronics: { name: "Electronics", code: "ela", browse: "electronics", items: [
    { q: "Bose speaker", buy: 30, resale: [80, 180], look: "Original charger, clean speaker cones.", avoid: "Weak batteries." },
    { q: "vintage stereo receiver", buy: 40, resale: [130, 400], look: "Marantz, Pioneer and Sansui from the 1970s.", avoid: "Units you cannot plug in and hear." },
    { q: "Sonos speaker", buy: 50, resale: [100, 200], look: "Models that still work with the current Sonos app.", avoid: "Speakers locked to another account or in recycle mode." },
    { q: "record player turntable", buy: 40, resale: [110, 300], look: "Technics, Pioneer and Audio-Technica.", avoid: "Suitcase-style players." }
  ]},
  gaming: { name: "Video games", code: "vga", browse: "video games", items: [
    { q: "Nintendo Switch", buy: 80, resale: [140, 210], look: "Dock, charger and controllers included.", avoid: "Banned consoles and drifting sticks." },
    { q: "GameCube", buy: 40, resale: [90, 160], look: "Bundles with games you can sell separately.", avoid: "Discs that will not read." },
    { q: "Nintendo 64 games", buy: 30, resale: [90, 220], look: "Mario, Zelda and Pokemon cartridges.", avoid: "Copies. Check the label print and the board inside." },
    { q: "PlayStation 5", buy: 150, resale: [320, 420], look: "Disc models with a controller. Test before paying.", avoid: "Banned or locked consoles." }
  ]},
  music: { name: "Musical instruments", code: "msa", browse: "instruments", items: [
    { q: "Fender guitar", buy: 200, resale: [400, 750], look: "A serial number you can look up and straight neck.", avoid: "Fakes and twisted necks." },
    { q: "Yamaha keyboard", buy: 60, resale: [150, 350], look: "Weighted keys, with every key tested.", avoid: "Dead keys and a missing power supply." },
    { q: "guitar pedal", buy: 25, resale: [60, 140], look: "Boss, Strymon and Electro-Harmonix.", avoid: "Pedals the seller will not demo." },
    { q: "guitar amp", buy: 50, resale: [130, 350], look: "Fender, Vox and Orange tube amps.", avoid: "Hum, crackle and blown speakers." }
  ]},
  sports: { name: "Sports and fitness", code: "sga", browse: "sports equipment", items: [
    { q: "Bowflex dumbbells", buy: 120, resale: [220, 350], look: "Both trays, with every weight setting working.", avoid: "Recalled Bowflex 552 and 1090 models. Search cpsc.gov first." },
    { q: "Olympic weight plates", buy: 50, resale: [120, 300], look: "Sets priced under 60 cents a pound.", avoid: "One-inch hole plates, which sell for less." },
    { q: "golf clubs Callaway", buy: 60, resale: [150, 350], look: "Complete iron sets and newer drivers.", avoid: "Fakes and very old sets." },
    { q: "Yeti cooler", buy: 60, resale: [130, 230], look: "Hard coolers with good latches.", avoid: "Lookalikes without Yeti molded into the lid." }
  ]},
  photo: { name: "Cameras", code: "pha", browse: "camera", items: [
    { q: "Canon AE-1", buy: 50, resale: [120, 220], look: "Working shutter and light meter, 50mm lens.", avoid: "Lens fungus and sticky shutters." },
    { q: "Sony digital camera", buy: 30, resale: [90, 250], look: "Cyber-shot compacts with a battery and charger.", avoid: "Lens errors at startup." },
    { q: "Canon lens", buy: 70, resale: [150, 350], look: "Clear glass and quick autofocus.", avoid: "Scratches, haze and fungus." }
  ]},
  kitchen: { name: "Kitchen and appliances", code: "ppa", browse: "kitchen appliance", items: [
    { q: "KitchenAid mixer", buy: 70, resale: [150, 280], look: "Bowl-lift models and unusual colors.", avoid: "Grinding noises and leaking oil." },
    { q: "Vitamix blender", buy: 80, resale: [160, 280], look: "Container without cracks or cloudiness.", avoid: "A burnt smell under load." },
    { q: "Breville espresso machine", buy: 120, resale: [250, 450], look: "Portafilter and baskets included.", avoid: "No pressure or heavy scale." },
    { q: "Dyson vacuum", buy: 50, resale: [120, 250], look: "Cordless V8 and newer, with attachments.", avoid: "Batteries that die in minutes." }
  ]}
};
