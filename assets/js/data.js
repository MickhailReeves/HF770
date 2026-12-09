/* Bentley Transportation prototype data.
   Sources: bentley.edu/offices/sustainability/local-transportation, /take-bike,
   bentley.edu/offices/shuttle-parking-safety/shuttle-routes-and-schedules,
   Bentley Biking Amenities Map (PDF). Map footprints and roads: OpenStreetMap contributors. Item positions: map.bentley.edu campus data; chargers approximate. */
window.BT = (function () {
  /* ---------- Campus base map ----------
     Real footprints and roads come from assets/js/osm-data.js (OpenStreetMap, same base as map.bentley.edu).
     Item positions below are real latitude/longitude from the map.bentley.edu campus data, projected to meters.
     Chargers are approximate (the Bentley map does not list them). viewBox is 770 x 1040. */
  var campus = { w: 870, h: 1225, shift: [10, -30], entrance: { x: 313, y: 64 } };

  /* ---------- Parking lots ----------
     type: visitor | commuter | general | resident | staff (Faculty / Staff). Positions are schematic. */
  var lotTypes = {
    visitor: { label: 'Visitor', short: 'Visitor' },
    commuter: { label: 'Commuter', short: 'Commuter' },
    general: { label: 'General', short: 'General' },
    resident: { label: 'Resident', short: 'Resident' },
    staff: { label: 'Faculty / Staff', short: 'Faculty / Staff' },
    service: { label: 'Service and vendor', short: 'Service / vendor' }
  };
  var lots = [
    { id: 'L1E', n: '1E', type: 'visitor', x: 455, y: 124, note: 'Overflow parking for visitors and guests, near the Forest Street entrance. Lot 2 is the primary visitor lot; use Lot 1E when Lot 2 is full. First-year students with an approved parking exception must use Lot 1W, not this lot.', carpool: 2 },
    { id: 'L1W', n: '1W', type: 'resident', x: 384, y: 56, note: 'Designated parking for first-year resident students who have been granted a special parking exception. A signed parking agreement is required. First-year permit holders are restricted to this lot only. Parking in any other lot may result in towing, revocation of parking privileges, and judicial referral. Located closest to Forest Street.' },
    { id: 'L2', n: '2', type: 'visitor', x: 450, y: 180, note: 'Official visitor and guest parking for Bentley University. All campus visitors, prospective students, and guests are required to park here. Short walk to LaCava Center (Admissions) and Rauch Administration Center. Overflow visitor parking is in Lot 1E.' },
    { id: 'L3', n: '3', type: 'staff', x: 353, y: 257, note: 'Faculty and staff parking only, located along College Drive.', carpool: 1 },
    { id: 'L4', n: '4', type: 'service', x: 511, y: 239, note: 'Short-term service and vendor parking for LaCava Center.' },
    { id: 'L5', n: '5', type: 'staff', x: 611, y: 286, note: 'Just north of the LaCava Center. One carpool spot.', carpool: 1 },
    { id: 'L6', n: '6', type: 'commuter', x: 575, y: 197, note: 'Parking for commuter students, faculty and staff. Valid Bentley parking permit required.' },
    { id: 'L7', n: '7', type: 'commuter', x: 668, y: 268, note: 'Parking for commuter students, faculty and staff. Valid Bentley parking permit required. One carpool spot.', carpool: 1 },
    { id: 'L8', n: '8', type: 'commuter', x: 700, y: 320, note: 'Parking for commuter students, faculty and staff. Valid Bentley parking permit required. Accessible parking available (see Lot 8 accessible parking).' },
    { id: 'L9', n: '9', type: 'commuter', x: 757, y: 302, note: 'Parking for commuter students, faculty and staff. Valid Bentley parking permit required. Two carpool spots.', carpool: 2 },
    { id: 'L11', n: '11', type: 'resident', x: 285, y: 335, note: 'Resident student parking only. Multi-level parking structure.' },
    { id: 'L12', n: '12', type: 'resident', x: 229, y: 438, note: 'Resident student parking only, adjacent to Nathan R. Miller Hall.' },
    { id: 'L13', n: '13', type: 'staff', x: 418, y: 664, note: 'Faculty and staff parking only. A limited number of 15-minute spaces are reserved for police business.' },
    { id: 'L15', n: '15', type: 'service', x: 325, y: 468, note: 'Short-term service and vendor parking for Collins Hall, including 15-minute spaces for Campus Store pickup.' },
    { id: 'L16', n: '16', type: 'resident', x: 548, y: 585, note: 'Resident student parking serving The Trees Complex.' },
    { id: 'L17', n: '17', type: 'resident', x: 241, y: 509, note: 'Resident student parking.' },
    { id: 'L18', n: '18', type: 'staff', x: 474, y: 600, note: 'Faculty and staff parking only. Adjacent to Collins Hall, home to the Bentley University Campus Store (Barnes & Noble) and The Falcon Market.' },
    { id: 'L19', n: '19', type: 'resident', x: 583, y: 666, note: 'Resident student parking serving Stratton House.' },
    { id: 'L20', n: '20', type: 'general', x: 587, y: 741, note: 'Parking serving Bentley Arena, used for hockey events and general arena access. Also designated for service providers and vendors.' },
    { id: 'L21', n: '21', type: 'resident', x: 96, y: 667, note: 'Resident student parking serving the Orchard Apartments.' },
    { id: 'L22', n: '22', type: 'general', x: 111, y: 943, note: 'General parking near Dana Athletic Center.' },
    { id: 'L23', n: '23', type: 'staff', x: 86, y: 839, note: 'Faculty and staff parking near Dana Athletic Center.' },
    { id: 'L24', n: '24', type: 'staff', x: 43, y: 872, note: 'Staff parking only. Located near the Dana Athletic Center.' },
    { id: 'LFEN', n: 'Fenway', title: 'Fenway Parking', tag: 'Fenway', type: 'service', x: 260, y: 802, note: 'Short-term 15-minute parking only, adjacent to Fenway Hall.' },
    { id: 'L29', n: '29', type: 'staff', x: 360, y: 598, note: 'Faculty and staff parking only. Adjacent to the Student Center.' },
    { id: 'L31', n: '31', type: 'resident', x: 421, y: 836, note: 'Resident student parking only. Located near the athletic facilities on South Campus.' },
    { id: 'L34', n: '34', type: 'staff', x: 80, y: 705, note: 'Faculty and staff parking near Lewis Hall.' },
    { id: 'L44-47', n: '44-47', type: 'resident', x: null, y: null, note: 'Resident student parking serving the North Campus A, B, C and D Apartments at 371 Forest Street. Reached by the North Campus shuttle stop. Not shown on this map.' }
  ];

  var ev = [
    { id: 'ev1', name: 'College Drive, behind LaCava Center (1 of 2)', x: 425, y: 264, note: 'ChargePoint station, charges two cars at once. Position is approximate.' },
    { id: 'ev2', name: 'College Drive, behind LaCava Center (2 of 2)', x: 458, y: 247, note: 'ChargePoint station, charges two cars at once. Position is approximate.' },
    { id: 'ev3', name: 'Front of Miller Parking Deck', x: 300, y: 404, note: 'Near Miller Hall’s side entrance. Charges two cars at once. Position is approximate.' },
    { id: 'ev4', name: 'Arena lot on Beaver Street', x: 470, y: 676, note: 'Bentley community only. Charges two cars at once. Position is approximate.' }
  ];
  var acc = [
    { id: 'acc22', name: 'Lot 22 accessible parking', x: 160, y: 928 },
    { id: 'acc21', name: 'Lot 21 accessible parking', x: 141, y: 679 },
    { id: 'acc13', name: 'Lot 13 accessible parking', x: 419, y: 622 },
    { id: 'acc17', name: 'Lot 17 accessible parking', x: 187, y: 515 },
    { id: 'acc12', name: 'Lot 12 accessible parking', x: 229, y: 404 },
    { id: 'acc8', name: 'Lot 8 accessible parking', x: 709, y: 385 },
    { id: 'acc5', name: 'Lot 5 accessible parking', x: 599, y: 259 },
    { id: 'acc2', name: 'Lot 2 accessible parking', x: 430, y: 224 },
    { id: 'acc14', name: 'Lot 14 accessible parking', x: 342, y: 300 }
  ];
  var hub = { id: 'hub', name: 'LaCava Shuttle Hub', x: 575, y: 251 };
  var hubs = [hub, { id: 'hub-collins', name: 'Collins Hall Shuttle Stop', x: 366, y: 510 }];

  /* ---------- Bike amenities (Bentley Biking Amenities Map) ---------- */
  var bike = [
    { id: 'rack-lacava', kind: 'rack', name: 'LaCava Center Bike Rack', where: 'LaCava Center', x: 438, y: 279 },
    { id: 'rack-morison', kind: 'rack', name: 'Morison Hall Bike Rack', where: 'Morison Hall', x: 611, y: 405 },
    { id: 'rack-lindsay', kind: 'rack', name: 'Lindsay Hall Bike Rack', where: 'East side of Lindsay Hall', x: 558, y: 448 },
    { id: 'rack-smith', kind: 'rack', name: 'Smith Technology Center Bike Rack', where: 'Smith Technology Center', x: 474, y: 464 },
    { id: 'rack-kresge', kind: 'rack', name: 'Kresge Hall Bike Rack', where: 'Kresge Hall', x: 193, y: 550 },
    { id: 'rack-student', kind: 'rack', name: 'Student Center Bike Rack', where: 'Student Center', x: 284, y: 604 },
    { id: 'rack-arena', kind: 'rack', name: 'Arena Bike Rack', where: 'Bentley Arena', x: 474, y: 694 },
    { id: 'rack-orchard', kind: 'rack', name: 'Orchard South Bike Rack', where: 'Orchard South', x: 174, y: 728 },
    { id: 'rack-dana', kind: 'rack', name: 'Dana Athletic Center Bike Rack', where: 'Dana Athletic Center', x: 113, y: 885 },
    { id: 'shower-morison', kind: 'shower', name: 'Morison Hall Commuter Shower', where: 'Morison Hall, Room 315', x: 639, y: 399 },
    { id: 'shower-jennison', kind: 'shower', name: 'Jennison Hall Commuter Shower', where: 'Jennison Hall, Room 127', x: 448, y: 350 },
    { id: 'shower-dana', kind: 'shower', name: 'Dana Center Commuter Shower', where: 'Dana Center locker rooms', x: 149, y: 857 },
    { id: 'fixit', kind: 'fixit', name: 'Dero Bike Fix-It Station', where: 'Morison Hall porch, facing LaCava Center', x: 587, y: 369 }
  ];
  var bikeKinds = {
    rack: { label: 'Bike racks', requires: 'Bike lock', cost: '$0.00' },
    shower: { label: 'Commuter showers', requires: 'Toiletries and a towel', cost: '$0.00' },
    fixit: { label: 'Fix-It station', requires: 'Repair tools are provided', cost: '$0.00' }
  };

  /* ---------- Directions to 175 Forest Street ---------- */
  var directions = [
    { id: 'north', from: 'Points North', via: 'Route 95/128 South', exit: 'Exit 44, Trapelo Rd', exitSub: 'Route 95/128 South, toward Belmont', side: 'On your left.',
      steps: ['Take Route 95/128 South to Exit 44, Trapelo Rd toward Belmont.', 'Turn left on Trapelo Road.', 'Turn right on Forest Street.', 'The main entrance is on your left.'] },
    { id: 'south', from: 'Points South', via: 'Route 95/128 North', exit: 'Exit 44A, Trapelo Rd', exitSub: 'Route 95/128 North, toward Belmont', side: 'On your left.',
      steps: ['Take Route 95/128 North to Exit 44A, Trapelo Rd toward Belmont.', 'Merge onto Trapelo Road.', 'Turn right on Forest Street.', 'The main entrance is on your left.'] },
    { id: 'pike', from: 'Mass Pike (I-90)', via: 'I-90, then 95/128 North', exit: 'Exit 43B, Wyman St', exitSub: 'Route 95/128 North', side: 'On your right.',
      steps: ['Take I-90 to Exit 123.', 'Follow signs to Route 95/128 North.', 'Take Exit 43B and follow Wyman Street.', 'Turn left onto Totten Pond Road.', 'Turn right onto Lexington Street.', 'Turn left onto Beaver Street.', 'At the traffic circle, take the second right and stay on Beaver Street.', 'Turn left onto Forest Street.', 'The main entrance is on your right.'] },
    { id: 'logan', from: 'Logan Airport', via: 'I-90 West', exit: 'Exit 127, Centre St', exitSub: 'I-90 West, merge onto Centre Street', side: 'On your right.',
      steps: ['Take I-90 W to Exit 127 and merge onto Centre Street.', 'Continue onto Galen Street, then MA-16 E / Mt. Auburn Street.', 'Turn left onto Main Street, right onto Waverley Avenue, then left onto Belmont Street.', 'Continue onto Warren Street and turn right onto Beaver Street.', 'Turn right onto Forest Street.', 'The main entrance is on your right.'],
      note: 'About 15 miles and 30 minutes from Logan Airport outside rush hour.' }
  ];

  /* ---------- Environmental cost ----------
     Factors are kg CO2e per passenger-mile. status: 'source' = published figure, 'estimate' = published figure applied to
     a case we have not measured, 'placeholder' = stand-in value to be replaced with real data. */
  var eco = {
    modes: {
      drive:   { label: 'Driving alone', f: 0.393, status: 'source', src: 'EPA Greenhouse Gas Equivalencies Calculator, average gasoline passenger vehicle (2022 data): 393 g CO₂e per mile.' },
      carpool: { label: 'Carpool (2 people)', f: 0.1965, status: 'estimate', src: 'Driving alone figure divided by two riders.' },
      ev:      { label: 'Electric car', f: 0.14, status: 'source', src: 'National Academies (TCRP), average personal electric vehicle, 2018 data: 0.14 kg CO₂e per mile.' },
      shuttle: { label: 'Bentley shuttle', f: 0.067, status: 'estimate', src: 'EPA 2025 GHG Emission Factors Hub, bus: about 0.067 kg CO₂e per passenger-mile. Actual shuttle ridership is unknown, so this is an estimate.' },
      bus:     { label: 'MBTA bus', f: 0.067, status: 'source', src: 'EPA 2025 GHG Emission Factors Hub, bus: about 0.067 kg CO₂e per passenger-mile.' },
      rail:    { label: 'Commuter rail', f: 0.1, status: 'placeholder', src: 'Placeholder value. Replace with the EPA commuter rail factor or MBTA data before launch.' },
      bike:    { label: 'Bike or walk', f: 0, status: 'source', src: 'No tailpipe emissions. Manufacturing and food energy are not counted.' }
    },
    lengths: [2, 5, 10, 15],
    defaultLength: 5
  };

  /* ---------- FAQ ---------- */
  var faqCats = [
    { id: 'shuttles', label: 'Shuttles' },
    { id: 'transit', label: 'Public transit' },
    { id: 'driving', label: 'Driving & parking' },
    { id: 'carpool', label: 'Carpool & rideshare' },
    { id: 'ev', label: 'EV charging' },
    { id: 'biking', label: 'Biking' },
    { id: 'eco', label: 'Environmental cost' }
  ];
  var faqs = [
    { id: 'shuttle-free', cat: 'shuttles', q: 'Are the shuttles free?', a: 'Yes. All Bentley shuttles are free. If you keep traveling from Waverley Square or Harvard Square, bring a CharlieCard or cash for the next leg.' },
    { id: 'shuttle-id', cat: 'shuttles', q: 'Do I need my Bentley ID to ride?', a: 'Yes. Show your Bentley ID when you board any Bentley shuttle. You can bring a guest, who must also show a valid ID. You are responsible for your guest’s behavior.' },
    { id: 'shuttle-where', cat: 'shuttles', q: 'Where do I catch a shuttle?', a: 'You can catch all three lines (B-Line, Harvard Shuttle and Waltham Falcon Flyer) at the LaCava Shuttle Hub or at Collins Hall.' },
    { id: 'shuttle-hours', cat: 'shuttles', q: 'When do the shuttles run?', a: 'B-Line: Mon to Fri, 7:00am to 11:00pm, about every 25 minutes, no weekend service. Harvard Shuttle: Mon to Thu, 7:00am to 11:00pm; Fri, 7:00am to 1:00am; Sat, 10:30am to 1:00am; Sun, 10:30am to 10:00pm. Waltham Falcon Flyer: Mon to Thu, 7:15am to 10:53pm; Fri, 7:15am to 11:38pm; Sat, 10:45am to 11:47pm; Sun, 10:45am to 10:17pm. All departure times are approximate, so check TrackMyShuttle.',
      rich: [
        { h: 'B-Line', items: ['Mon to Fri, 7:00am to 11:00pm', 'About every 25 minutes', 'No weekend service'] },
        { h: 'Harvard Shuttle', items: ['Mon to Thu, 7:00am to 11:00pm', 'Fri, 7:00am to 1:00am', 'Sat, 10:30am to 1:00am', 'Sun, 10:30am to 10:00pm'] },
        { h: 'Waltham Falcon Flyer', items: ['Mon to Thu, 7:15am to 10:53pm', 'Fri, 7:15am to 11:38pm', 'Sat, 10:45am to 11:47pm', 'Sun, 10:45am to 10:17pm'] }
      ],
      foot: 'All departure times are approximate, so check TrackMyShuttle.'
    },
    { id: 'shuttle-track', cat: 'shuttles', q: 'How do I track a shuttle in real time?', a: 'Open the TrackMyShuttle Rider App (iPhone, iPad and Android) and enter Tracking ID: Bentley, or go to trackmyshuttle.com/bentley. Service alerts and feedback are in both.' },
    { id: 'shuttle-rules', cat: 'shuttles', q: 'What are the rules on board?', a: 'No standing, no smoking, and no alcohol, food or drink. Arrive at the stop at least 5 minutes before the time shown on TrackMyShuttle.' },
    { id: 'shuttle-weather', cat: 'shuttles', q: 'What happens in bad weather?', a: 'The Bentley community gets an email about schedule changes, and the changes are also posted on TrackMyShuttle.' },
    { id: 'shuttle-access', cat: 'shuttles', q: 'Can I request an accessibility accommodation?', a: 'Yes. Email SM_Campusservices@bentley.edu. For other shuttle concerns, submit a ticket through the Shuttle Support form.', link: { t: 'Shuttle Support form', href: 'https://bentley.service-now.com/bsc?id=sc_cat_item&sys_id=f5ad9b84ebcbd2108d1df905cad0cde9&sysparm_category=d86f81224fe423002445fdb28110c7dd&catalog_id=e0d08b13c3330100c8b837659bba8fb4' } },
    { id: 'transit-boston', cat: 'transit', q: 'How do I get to Boston or Cambridge without a car?', a: 'Take the Harvard Shuttle to Harvard Square, then the MBTA Red Line to downtown Boston. You can also take the commuter rail from Waltham to North Station, or bus 554 to Newton Corner and then the 504 Copley Express.' },
    { id: 'transit-rail', cat: 'transit', q: 'Where is the commuter rail stop?', a: 'The MBTA Fitchburg Line stop is about one mile from campus on Moody Street. The Waltham Falcon Flyer also stops at Carter Street, at the Waltham Commuter Rail Station. The line runs from Fitchburg to Boston’s North Station.' },
    { id: 'transit-bus', cat: 'transit', q: 'Which MBTA bus stops near campus?', a: 'Bus 554 stops on Beaver Street, between Forest Street and College Drive, and runs to Newton Corner. There you can connect to the MBTA 504 Copley Express to downtown Boston.' },
    { id: 'transit-fares', cat: 'transit', q: 'How much do MBTA fares and passes cost?', a: 'See mbta.com/fares for current fares and passes. Bentley shuttles themselves are free.' },
    { id: 'park-visitor', cat: 'driving', q: 'Where should visitors park?', a: 'Visitors park in Lot 2. Lot 1E is overflow parking for visitors and guests when Lot 2 is full.' },
    { id: 'park-gps', cat: 'driving', q: 'What address do I put in my GPS?', a: '175 Forest Street, Waltham, MA 02452. The main entrance is on Forest Street.' },
    { id: 'park-cost', cat: 'driving', q: 'How much does a parking permit cost?', a: 'Resident permits are $175 per year, undergraduate commuter permits are $100 per year, and graduate commuter permits are $75 per year. Commuters park in Lots 6, 7, 8 and 9.' },
    { id: 'park-register', cat: 'driving', q: 'How do I register my vehicle?', a: 'Use the Parking Portal at bentley.aimsparking.com to register your vehicle and get your e-permit. Temporary passes are sold there too.' },
    { id: 'park-first-year', cat: 'driving', q: 'Can first-year students bring a car?', a: 'Not unless it is approved. If you are approved, park in Lot 1W only.' },
    { id: 'park-oos', cat: 'driving', q: 'I am from out of state. What do I need to do?', a: 'File the Non-Resident Driver Statement in the Parking Portal.' },
    { id: 'park-access', cat: 'driving', q: 'How does accessible parking work?', a: 'Park in white lined spaces only. Accessible spaces need a state placard or a city temporary pass. Winter parking limits apply Jan. 1 to Mar. 31.' },
    { id: 'carpool-how', cat: 'carpool', q: 'How do I get a carpool spot?', a: 'Bentley has seven carpool spots. Visit the Card Office in the Police Building with your carpool buddy, your Bentley IDs and your vehicle registrations to get a hangtag.' },
    { id: 'carpool-where', cat: 'carpool', q: 'Where are the carpool spots?', a: 'Lot 3 (corner closest to the Rauch Administration Center), Lot 5 (just north of the LaCava Center), Lot 1E (student commuter lot, 2 spots), Lot 9 (near Morison Hall and the Adamian Academic Center, 2 spots) and Lot 7 (near Morison Hall).' },
    { id: 'carpool-find', cat: 'carpool', q: 'How do I find someone to carpool with?', a: 'GoMass Commute is free and helps you find carpool buddies. You earn points for recorded trips that you can redeem for local rewards. Sign up at baystatecommute.com.' },
    { id: 'carpool-zip', cat: 'carpool', q: 'Can I use Zipcar?', a: 'Yes, if you are 18 or older. Zipcar charges an annual membership fee. Gas, insurance, reserved parking, up to 180 miles of driving per day and roadside assistance are included. Join at zipcar.com/bentley.' },
    { id: 'ev-where', cat: 'ev', q: 'Where can I charge an electric car?', a: 'There are four ChargePoint stations, and each charges two cars at once: two on College Drive behind the LaCava Center, one at the front of Miller Parking Deck near Miller Hall’s side entrance, and one in the lot next to Bentley Arena on Beaver Street (Bentley community only).' },
    { id: 'ev-cost', cat: 'ev', q: 'How much does charging cost?', a: 'Bentley charges its base electricity rate, so check ChargePoint for the current rate. The price jumps to $5 per hour after the four-hour charging period. Sign up at the ChargePoint website first.' },
    { id: 'ev-rules', cat: 'ev', q: 'Can I park in an EV space without charging?', a: 'No. EV spaces are marked with green paint and an EV symbol. Park there only while you are actively charging.' },
    { id: 'bike-park', cat: 'biking', q: 'Where can I lock my bike?', a: 'Bike racks are in 9 campus locations, open to students, faculty, staff and visitors: LaCava Center, Morison Hall, Lindsay Hall, Smith Technology Center, Kresge Hall, Student Center, the Arena, Orchard South and Dana Athletic Center.' },
    { id: 'bike-shower', cat: 'biking', q: 'Are there showers for people who bike or walk in?', a: 'Yes, at three places: Morison Hall (Room 315), Jennison Hall (Room 127) and the Dana Center locker rooms.' },
    { id: 'bike-fix', cat: 'biking', q: 'Can I fix a flat or adjust my brakes on campus?', a: 'Yes. The Dero Bike Fix-It Station is on the Morison Hall porch, facing the LaCava Center. It has the tools and an air pump for basic repairs, from fixing a flat to adjusting brakes and derailleurs. Hang your bike from the arms so the pedals and wheels spin freely.' },
    { id: 'bike-help', cat: 'biking', q: 'What if my bike breaks down on the road?', a: 'AAA Bicycle Roadside Assistance covers roadside repairs. If AAA cannot fix the bike, it offers free rides. The League of American Bicyclists also publishes bike safety videos. Bentley is a Bronze Bicycle Friendly University.' },
    { id: 'eco-what', cat: 'eco', q: 'What is the environmental cost shown at the top of each page?', a: 'It estimates the greenhouse gases (kg of CO₂e) one person produces on a trip of the length you pick, and compares each option with driving alone. Stars show how much each option saves compared with driving alone.' },
    { id: 'eco-how', cat: 'eco', q: 'How are the numbers calculated?', a: 'Trip length times an emissions factor for each way of traveling. Driving alone uses the EPA figure for an average gasoline car. Some values are estimates or placeholders and are labeled that way in the “How we estimate” window.' }
  ];

  var contacts = [
    { label: 'General questions and accessibility accommodations', value: 'SM_Campusservices@bentley.edu', href: 'mailto:SM_Campusservices@bentley.edu' },
    { label: 'Shuttle concerns', value: 'Shuttle Support form', href: 'https://bentley.service-now.com/bsc?id=sc_cat_item&sys_id=f5ad9b84ebcbd2108d1df905cad0cde9&sysparm_category=d86f81224fe423002445fdb28110c7dd&catalog_id=e0d08b13c3330100c8b837659bba8fb4' },
    { label: 'Sustainability and commuting programs', value: 'ga_bentley_sustainability@bentley.edu', href: 'mailto:ga_bentley_sustainability@bentley.edu' },
    { label: 'Emergencies (Campus Police)', value: '781-891-3131 or 911', href: 'tel:7818913131' },
    { label: 'Main line', value: '781-891-2000', href: 'tel:7818912000' }
  ];

  return { campus: campus, lotTypes: lotTypes, lots: lots, ev: ev, acc: acc, hub: hub, hubs: hubs, bike: bike, bikeKinds: bikeKinds, directions: directions, eco: eco, faqs: faqs, faqCats: faqCats, contacts: contacts };
})();
