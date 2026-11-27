# Generates the static HTML shells. Run: python3 build.py
import os
ROOT=os.path.dirname(os.path.abspath(__file__))
ARROW='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 3.5L13.5 8 9 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
BACK='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M14 8H3M7 3.5L2.5 8 7 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
EXT='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12L12 4M6 4h6v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ICO={
 'bike':'<svg class="icon-r" width="28" height="28" viewBox="-12 -12 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="-6.5" cy="3.5" r="4"/><circle cx="6.5" cy="3.5" r="4"/><path d="M-6.5 3.5L-2 -4h5.5l3 7.5M-2 -4l3.5 7.5M3.5 -4L2 -6.5h-2.5"/></g></svg>',
 'shower':'<svg class="icon-r" width="28" height="28" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M-8 -2A8 8 0 0 1 8 -2Z" fill="currentColor"/><path d="M-5 3v2.5M0 3v4.5M5 3v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 'fix':'<svg class="icon-r" width="28" height="28" viewBox="-12 -12 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M-6.5 7.5L0.5 0.5" stroke-width="2.8"/><path d="M-3 -5A5.5 5.5 0 1 1 5 3" stroke-width="2.2"/></g></svg>'}

def page(fn,title,desc,body,data_page,skel='detail',eco='shuttle:Shuttle or transit,bike,drive',nav=None):
    nav_attr=' data-nav="%s"'%nav if nav else ''
    html='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>%s | Bentley Transportation</title>
<meta name="description" content="%s">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bentley Transportation">
<meta property="og:title" content="%s | Bentley Transportation">
<meta property="og:description" content="%s">
<meta property="og:image" content="https://hf770prototype.netlify.app/assets/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="assets/css/site.css">
</head>
<body data-page="%s" data-skel="%s" data-eco="%s"%s>
<a class="skip" href="#main">Skip to main content</a>
<div id="chrome-top"></div>
<main id="main" tabindex="-1">
<div id="skeleton"></div>
<div id="content">
%s
</div>
</main>
<div id="chrome-bottom"></div>
<noscript><p style="padding:24px">This prototype needs JavaScript for the maps, filters and directions.</p></noscript>
<script src="assets/js/data.js"></script>
<script src="assets/js/osm-data.js"></script>
<script src="assets/js/shuttle-data.js"></script>
<script src="assets/js/core.js"></script>
<script src="assets/js/map.js"></script>
<script src="assets/js/pages.js"></script>
</body>
</html>
'''%(title,desc,title,desc,data_page,skel,eco,nav_attr,body)
    open(os.path.join(ROOT,fn),'w').write(html)

def phead(eyebrow,h1,lead,badge=None,back=True):
    b='<span class="badge" data-badge="%s" data-size="56"></span>'%badge if badge else ''
    bk='<a class="back" href="index.html">%s Back to Transportation</a>'%BACK if back else ''
    return '''<section class="phead"><div class="wrap phead__in"><div>%s<p class="eyebrow">%s</p><h1>%s</h1><p class="lead">%s</p></div>%s</div></section>'''%(bk,eyebrow,h1,lead,b)

def tiles(items):
    return '<dl class="tiles">'+''.join('<div class="tile"><dt>%s</dt><dd%s>%s</dd></div>'%(l,(' id="%s"'%i if i else ''),v) for l,v,i in items)+'</dl>'

def mapcard(chips_label,hint,extra_top='',map_cls='map',list_id='',list_title='',foot='',legend=''):
    return '''<div class="card mapcard">
<div class="mapcard__top">
<div role="group" aria-labelledby="gl"><span id="gl" class="sr-only">%s</span><ul class="chips" id="chips"></ul></div>
%s%s
</div>
<div class="%s" id="map"><div class="empty" id="empty" hidden><div role="status">Check a type to see it on the map.</div></div></div>
<p id="map-status" class="sr-only" role="status" aria-live="polite"></p>
<div class="mapfoot"><span>%s</span></div>
<details class="listview" id="%s"><summary>%s</summary><div class="lv"></div></details>
</div>'''%(chips_label,extra_top,('<p class="hint">%s</p>'%hint if hint else ''),map_cls,foot,list_id,list_title)

# ---------------- Hub ----------------
hub='''<section class="hero"><div class="wrap hero__in">
<div><p class="eyebrow">Bentley University &middot; Transportation</p>
<h1>Your campus.<br>Your way there.</h1>
<p class="lead">Find your route to Bentley and explore ways to get around campus and beyond.</p>
<div class="hero__cta"><a class="btn" href="campus-map.html">Explore the campus map %s</a><span>Choose a travel option below</span></div></div>
<a class="preview" href="campus-map.html"><div class="pv" id="pv-map" role="img" aria-label="Preview of the Bentley campus map"></div><div class="bar"><span>Explore campus</span>%s</div></a>
</div></section>
<section class="section" style="padding-top:48px"><div class="wrap">
<div class="sectionhead"><h2>How will you get here?</h2><p>Compare your options and plan your next trip.</p></div>
<div class="cards3">
<article class="card mode"><span class="badge" data-badge="shuttle" data-size="48"></span><h3>Public transit &amp; shuttles</h3><p>Explore shuttle routes and public transit connections to campus.</p><a href="transit.html">View transit options %s</a></article>
<article class="card mode"><span class="badge" data-badge="bike" data-size="48"></span><h3>Biking</h3><p>Find bike parking, nearby trails, and resources for your ride.</p><a href="biking.html">Explore biking %s</a></article>
<article class="card mode"><span class="badge" data-badge="car" data-size="48"></span><h3>Driving &amp; parking</h3><p>Find campus parking and information for your drive to Bentley.</p><a href="driving.html">Find parking %s</a></article>
</div>
<div class="band" style="margin-top:32px"><div><h2>Planning your visit?</h2><p>Start with the essentials for your trip.</p></div>
<nav aria-label="Planning your visit"><a href="driving.html?lot=visitor">Visitor parking %s</a><a href="faq.html">Transportation FAQs %s</a><a href="faq.html#help">Get help %s</a></nav></div>
</div></section>'''%(ARROW,EXT,ARROW,ARROW,ARROW,ARROW,ARROW,ARROW)
page('index.html','Transportation','Find your route to Bentley University by shuttle, transit, bike or car, and compare the environmental cost of each.',hub,'hub','hub')

# ---------------- Transit ----------------
transit=phead('Bentley University &middot; Public transit','Shuttles','Free routes connecting campus, Waltham and Harvard Square. Check a route to see it on the map.','shuttle')+'''
<div class="wrap">'''+tiles([('Hub','LaCava Shuttle Hub',None),('Requires','Bentley ID when boarding',None),('Cost','$0.00',None),('Live tracking','TrackMyShuttle, ID Bentley',None)])+'''
<div class="split">
'''+mapcard('Show routes on the map','Check a route to see it on the map.',map_cls='map map--square',list_id='stoplist',list_title='View stops as a list',foot='Roads and river: OpenStreetMap contributors. Stops: Bentley campus map data and address lookups. Route lines follow roads between stops and are approximate. Departure times are approximate.')+'''
<aside class="card" aria-labelledby="info-h"><div class="card__head"><h2 id="info-h">Shuttle info &amp; FAQs</h2></div><div class="card__body info">
<section><h3>B-Line (campus loop)</h3><p>Mon to Fri, 7:00am to 11:00pm. About every 25 minutes. No weekend service.</p></section>
<section><h3>Harvard Shuttle</h3><p>Mon to Thu, 7:00am to 11:00pm. Fri, 7:00am to 1:00am. Sat, 10:30am to 1:00am. Sun, 10:30am to 10:00pm. Leaves Bentley on the half hour.</p></section>
<section><h3>Waltham Falcon Flyer</h3><p>Mon to Thu, 7:15am to 10:53pm. Fri, 7:15am to 11:38pm. Sat, 10:45am to 11:47pm. Sun, 10:45am to 10:17pm. About 45 minutes per loop.</p></section>
<section><h3>Live tracking</h3><p>Open TrackMyShuttle and enter Tracking ID: Bentley.</p><p><a class="btn btn--ghost btn--block" href="https://trackmyshuttle.com/bentley" target="_blank" rel="noopener" style="margin-top:8px">Open TrackMyShuttle<span class="sr-only"> (opens in a new tab)</span> '''+EXT+'''</a></p></section>
<section><h3>Before you ride</h3><p>Show your Bentley ID when boarding. Arrive at least 5 minutes early. Bring a CharlieCard or cash to travel on from Waverley Square or Harvard Square.</p></section>
<section><p><a class="link-arrow" href="faq.html?cat=shuttles">More shuttle questions '''+ARROW+'''</a></p></section>
</div></aside></div>
<section class="section" style="padding-top:40px" aria-labelledby="mbta-h"><div class="sectionhead"><h2 id="mbta-h">Connect to the MBTA</h2><p>The shuttles link campus to buses, the subway and commuter rail.</p></div>
<div class="cards3">
<article class="card card--top" style="padding:24px"><h3>Red Line via Harvard Square</h3><p style="margin-top:8px">Ride the Harvard Shuttle to Harvard Square, then take the MBTA Red Line to downtown Boston. Bring a CharlieCard or cash.</p></article>
<article class="card card--top" style="padding:24px"><h3>Commuter rail</h3><p style="margin-top:8px">The MBTA Fitchburg Line stop is about one mile from campus on Moody Street. The Falcon Flyer stops at Carter Street, at the Waltham Commuter Rail Station. Trains run to North Station.</p><p style="margin-top:12px"><a class="link-arrow" href="https://www.mbta.com/schedules/CR-Fitchburg/timetable" target="_blank" rel="noopener">Fitchburg Line timetable<span class="sr-only"> (opens in a new tab)</span> '''+EXT+'''</a></p></article>
<article class="card card--top" style="padding:24px"><h3>Bus 554</h3><p style="margin-top:8px">Stops on Beaver Street, between Forest Street and College Drive, and runs to Newton Corner. Connect there to the MBTA 504 Copley Express to downtown Boston.</p><p style="margin-top:12px"><a class="link-arrow" href="https://www.mbta.com/fares" target="_blank" rel="noopener">MBTA fares and passes<span class="sr-only"> (opens in a new tab)</span> '''+EXT+'''</a></p></article>
</div></section></div>'''
page('transit.html','Public transit and shuttles','Free Bentley shuttle routes, schedules, live tracking and MBTA connections to campus.',transit,'transit','detail','shuttle:Bentley shuttle,rail:Commuter rail,bus:MBTA bus 554,drive')

# ---------------- Driving ----------------
driving=phead('Bentley University &middot; Driving &amp; parking','Driving &amp; parking','Find the right lot, see permit costs, and get directions to 175 Forest Street.','car')+'''
<div class="wrap">'''+tiles([('Visitor parking','Lot 2',None),('Resident permit','$175 / year',None),('Undergrad commuter','$100 / year',None),('Grad commuter','$75 / year',None)])+'''
<div class="split split--fill">
'''+mapcard('Show lot types and services on the map','',extra_top='<div class="selline" id="selline" aria-live="polite"></div>',map_cls='map',list_id='lotlist',list_title='View lots as a list',foot='Footprints and roads: OpenStreetMap contributors. Lot positions: Bentley campus map data. Chargers approximate.')+'''
<div style="display:grid;gap:24px">
<aside class="card card--top" aria-labelledby="gl-h"><div class="card__body info" style="padding-top:20px"><h2 id="gl-h" style="font-size:20px">At a glance</h2>
<dl class="kv"><dt>Visitors</dt><dd>Park in Lot 2 only.</dd><dt>Commuters</dt><dd>Lots 6, 7, 8, and 9.</dd><dt>GPS</dt><dd>175 Forest Street, Waltham, MA 02452</dd></dl>
<p style="margin-top:16px"><button type="button" class="btn btn--ghost btn--block" data-directions>Driving directions '''+ARROW+'''</button></p></div></aside>
<aside class="card" aria-labelledby="pi-h"><div class="card__head"><h2 id="pi-h">Parking info</h2></div><div class="card__body info">
<section><h3>Parking Portal</h3><p>Register your vehicle and get your e-permit at bentley.aimsparking.com. Temporary passes are sold there too.</p></section>
<section><h3>First-Year Residents</h3><p>No cars on campus unless approved. If approved, park in Lot 1W only.</p></section>
<section><h3>Out-of-State Students</h3><p>File the Non-Resident Driver Statement in the Parking Portal.</p></section>
<section><h3>Good to Know</h3><p>Park in white lined spaces only. Winter parking limits apply Jan. 1 to Mar. 31.</p>
<p style="margin-top:14px"><a class="btn btn--block" href="https://bentley.aimsparking.com" target="_blank" rel="noopener"><span>Open the Parking Portal<small>bentley.aimsparking.com</small></span><span class="sr-only">(opens in a new tab)</span></a></p></section>
<section><p><a class="link-arrow" href="faq.html?cat=driving">More parking questions '''+ARROW+'''</a></p></section>
</div></aside></div></div>
<section class="section" style="padding-top:40px" aria-label="More ways to park"><div class="cards3">
<article class="card card--top" style="padding:24px"><h3>Carpool spots</h3><p style="margin-top:8px">Seven spots in Lots 1E, 3, 5, 7 and 9. Get a hangtag at the Card Office in the Police Building with your carpool buddy, your Bentley IDs and your vehicle registrations.</p></article>
<article class="card card--top" style="padding:24px"><h3>EV Charging</h3><p style="margin-top:8px">Four ChargePoint stations, two cars each. Two are on College Drive behind the LaCava Center. The Arena station is for the Bentley community only. Sign up on ChargePoint and pay Bentley&rsquo;s base electricity rate. Park in green EV spaces only while charging.</p></article>
<article class="card card--top" style="padding:24px"><h3>Accessibility</h3><p style="margin-top:8px">Accessible spaces need a state placard or a city temporary pass. For shuttle accommodations, email SM_Campusservices@bentley.edu.</p></article>
</div></section></div>'''
page('driving.html','Driving and parking','Parking lots, permit costs, EV charging, carpool spots and driving directions to Bentley University.',driving,'driving','detail','drive,carpool,ev')

# ---------------- Biking ----------------
biking=phead('Bentley University &middot; Biking','Biking','Find bike parking, showers, repair stations, and nearby trails.','bike')+'''
<div class="wrap">'''+tiles([('Selected location','Lindsay Hall Bike Rack','t-name'),('Location','East side of Lindsay Hall','t-where'),('Requires','Bike lock','t-req'),('Cost','$0.00','t-cost')])+'''
<div class="split">
'''+mapcard('Show bike amenities on the map','Select a marker to see where it is and what you need.',extra_top='<div class="legend-row" aria-hidden="true"><span><i style="background:#294567"></i>Selected location</span><span><i style="background:#f6c51b;border:2px solid #1b2a38"></i>Bike parking, showers, and Fix-It station</span></div>',list_id='bikelist',list_title='View bike locations as a list',foot='Footprints and roads: OpenStreetMap contributors. Locations come from the Bentley Biking Amenities Map.')+'''
<aside class="card" aria-labelledby="bk-h"><div class="card__head"><h2 id="bk-h">Biking facts &amp; FAQs</h2></div><div class="card__body info">
<section><h3>Bike Parking '''+ICO['bike']+'''</h3><p>Bentley offers bike racks in 9 locations on campus for faculty, staff, students and visitors to securely lock their bikes.</p></section>
<section><h3>Commuter Showers '''+ICO['shower']+'''</h3><p>Bentley provides showers for those who choose to walk, run or bike to and from campus. There are three locations where showers are available.</p></section>
<section><h3>Bike Fix-It Station '''+ICO['fix']+'''</h3><p>The Dero Bike Fix-it station includes all the tools necessary to perform basic bike repairs and maintenance, from changing a flat to adjusting brakes and derailleurs. Hang the bike from the arms so the pedals and wheels spin freely. <a href="https://www.bentley.edu/offices/sustainability/take-bike" target="_blank" rel="noopener">Find Out More!<span class="sr-only"> (opens in a new tab)</span></a></p></section>
<section><h3>If something breaks</h3><p>AAA Bicycle Roadside Assistance covers roadside repairs, and gives free rides if the bike can&rsquo;t be fixed. Bentley is a Bronze Bicycle Friendly University.</p><p style="margin-top:8px"><a class="link-arrow" href="faq.html?cat=biking">More biking questions '''+ARROW+'''</a></p></section>
</div></aside></div>
<section class="section" style="padding-top:40px"><div class="cards2">
<article class="card"><div class="card__head"><h2>Waltham Wayside Trail Project</h2></div><div class="card__body" style="padding-top:20px"><p>The Waltham Wayside Trail project is under construction and will provide a clear connection to the Mass Central Rail Trail via local Waltham roads, such as Beaver Street, which is right near Bentley&rsquo;s Arena! For more information visit <a href="https://www.city.waltham.ma.us/" target="_blank" rel="noopener">Waltham&rsquo;s website<span class="sr-only"> (opens in a new tab)</span></a>.</p></div></article>
<article class="card"><div class="card__head"><h2>Mass Central Rail Trail</h2></div><div class="card__body" style="padding-top:20px"><p>The Mass Central Rail Trail is a 104-mile biking path that runs from Northampton all the way to Boston. This trail intersects with many additional trails that not only connect dozens of local communities but also offer endless experiences and opportunities.</p></div></article>
</div></section></div>'''
page('biking.html','Biking','Bike racks, commuter showers, the Fix-It station and nearby trails at Bentley University.',biking,'biking','detail','bike,drive')

# ---------------- Campus map ----------------
explorer=phead('Bentley University &middot; Campus map','Campus map','Find parking, EV charging, bike racks and the shuttle hub in one place.',None)+'''
<div class="wrap" style="margin-top:32px"><div class="card mapcard">
<div class="mapcard__top">
<div class="explore__find"><div><label for="find" style="font-weight:600;color:var(--navy);font-size:14px;display:block;margin-bottom:6px">Find a lot, charger or bike spot</label><div class="search">'''+'''<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="find" type="search" placeholder="Try &ldquo;Lot 7&rdquo; or &ldquo;Morison&rdquo;" autocomplete="off" aria-describedby="find-n"></div></div>
<div><p id="find-n" class="hint" role="status" style="min-height:22px;margin-top:26px"></p><ul id="find-r" aria-label="Matching places"></ul></div></div>
<div role="group" aria-labelledby="gl"><span id="gl" class="sr-only">Choose what to show on the map</span><ul class="chips" id="chips"></ul></div>
</div>
<div class="map map--tall" id="map"><div class="empty" id="empty" hidden><div role="status">Check a layer to see it on the map.</div></div></div>
<p id="map-status" class="sr-only" role="status" aria-live="polite"></p>
<div class="mapfoot"><span>Building footprints and roads: OpenStreetMap contributors. Item positions: Bentley campus map data. EV charger positions are approximate.</span></div>
<details class="listview" id="findlist"><summary>View everything as a list</summary><div class="lv"></div></details>
</div></div>'''
page('campus-map.html','Campus map','Interactive Bentley campus map with parking lots, EV charging, carpool spots, bike amenities and the shuttle hub.',explorer,'explorer','map','shuttle:Shuttle or transit,bike,drive','hub')

# ---------------- FAQ ----------------
faq=phead('Bentley University &middot; Transportation','Transportation FAQs','Quick answers about shuttles, transit, parking and biking.',None)+'''
<div class="wrap"><div class="faq">
<div class="faq__side"><form id="qform" role="search" aria-label="Search transportation questions"><label for="q" class="sr-only">Search questions</label><div class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="q" type="search" placeholder="Search questions" autocomplete="off"></div></form>
<nav aria-label="Question topics"><ul class="cats" id="cats"></ul></nav></div>
<div><p id="count" class="hint" role="status" aria-live="polite" style="margin-bottom:14px"></p><div class="acc" id="acc"></div>
<section class="card card--top helpcard" id="help" aria-labelledby="help-h" style="padding:24px"><h2 id="help-h" style="font-size:22px;margin-bottom:6px">Still need help?</h2><p style="margin-bottom:18px">Reach the right team. For emergencies call 911 or Campus Police.</p><dl class="contacts" id="contacts"></dl></section></div>
</div></div>'''
page('faq.html','Transportation FAQs','Answers about Bentley shuttles, MBTA connections, parking, carpool, EV charging and biking.',faq,'faq','faq','shuttle:Shuttle or transit,bike,drive','hub')

# ---------------- 404 ----------------
nf='''<section class="notfound wrap"><p class="eyebrow">Page not found</p><h1>We can&rsquo;t find that page</h1><p>The link may be old or mistyped. Try one of these instead.</p>
<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn" data-back>&larr; Go back</button><a class="btn btn--ghost" href="index.html">Back to Transportation</a><a class="btn btn--ghost" href="faq.html">Transportation FAQs</a><a class="btn btn--ghost" href="campus-map.html">Campus map</a></div></section>'''
page('404.html','Page not found','This page could not be found.',nf,'notfound','detail','shuttle:Shuttle or transit,bike,drive','hub')
h=open(os.path.join(ROOT,'404.html')).read().replace('<head>','<head>\n<script>if(!/404\\.html$/.test(location.pathname))document.write(\'<base href="/">\')</script>',1);open(os.path.join(ROOT,'404.html'),'w').write(h)
print('built')
