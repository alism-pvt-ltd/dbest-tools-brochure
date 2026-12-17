"""Builds index.html from content.py + projects_raw.json.  Run: python build/build.py

BRIEF
  READER   a hotel pre-opening, engineering or procurement lead, opening this link from WhatsApp
           between site walks. They need to know in 10 seconds: what do you supply, where have
           you done it, who do I call.
  VOICE    a site engineer's handover sheet: plain, specific, numbered. No adjectives we can't prove.
  IDEA     "Every department, one supply team." The hotel as a building you ride through.
  NOVEL    the lift panel: 18 floor buttons, one per supply category. Press a floor, the doors
           open on what DBEST supplies there. That is the one clever move; everything else is calm.
  PICTURE  the real projects from their profile: 42 photographs of the buildings they supplied.
  COLOUR   white shell, ink #0f1720 (their navy, darkened), DBEST red for the lit floor button
           and one or two words; LOTO yellow only on the safety tag.
  TYPE     Archivo variable. Wide (125) for numbers and the wordmark, echoing the DBEST logotype;
           normal width for reading.
  LAYOUT   proof first (sentence + 4 numbers), then the directory, the projects, the method,
           and one designed ending with the Group Director's direct lines.
"""
import html, json, re, unicodedata, pathlib, hashlib
from content import NAMES, REGIONS, REGION_OF, DEPTS, BRANDS, STEPS

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = json.loads((ROOT / "build/projects_raw.json").read_text(encoding="utf-8"))
e = html.escape
V = hashlib.md5((ROOT / "style.css").read_bytes() + (ROOT / "app.js").read_bytes()).hexdigest()[:8]

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

projects = []
for r in RAW:
    name, loc = NAMES[r["page"]]
    scope = [re.sub(r"^Site scope\s*\W\s*", "", s).strip() for s in r["scope"]]
    img = None
    if r.get("img"):
        img = {"base": "img/" + r["slug"], "w": r["img"]["w"], "h": r["img"]["h"], "sizes": r["img"]["sizes"]}
    projects.append({
        "id": slug(name), "page": r["page"], "name": name, "loc": loc,
        "region": REGION_OF[r["region"]], "type": r["type"], "bg": r["bg"], "scope": scope, "img": img,
    })
by_page = {p["page"]: p for p in projects}
counts = {k: sum(1 for p in projects if p["region"] == k) for k, _ in REGIONS}

def srcset(img):
    return ", ".join(f'{img["base"]}-{w}.webp {min(w, img["w"])}w' for w in img["sizes"])

def picture(img, sizes, alt, cls="", eager=False):
    if not img:
        return ""
    w = 480
    h = round(img["h"] * min(480, img["w"]) / img["w"])
    load = 'loading="eager" fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<img class="{cls}" src="{img["base"]}-480.webp" srcset="{srcset(img)}" sizes="{sizes}" '
            f'width="{w}" height="{h}" alt="{e(alt)}" decoding="async" {load}>')

# ---------- logos (redrawn as vectors from the profile's low-res marks) ----------
DBEST_MARK = """<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><g stroke-linejoin="round">
<path d="M50 4 96 50 50 96 4 50Z" fill="#fff"/>
<path d="M4 50 27 27 27 73Z M50 4 50 50 27 27Z M27 73 50 50 50 96Z M50 50 73 27 96 50 73 73Z" fill="var(--red)"/>
<path d="M50 4 96 50 50 96 4 50Z M50 4V96 M27 27V73" fill="none" stroke="var(--ink)" stroke-width="3.2"/></g></svg>"""

LOTO_TAG = """<svg class="loto" viewBox="0 0 200 100" role="img" aria-label="LOTO Safety Company">
<path d="M32 9H191V91H32L9 68V32Z" fill="var(--yellow)" stroke="var(--red)" stroke-width="7" stroke-linejoin="round"/>
<circle cx="24" cy="50" r="5.5" fill="#fff"/>
<path d="M44 22h12v44h22v12H44Z" fill="var(--red)"/>
<g class="lk"><path d="M85 50V41a10 10 0 0 1 20 0v9" fill="none" stroke="var(--ink)" stroke-width="6"/>
<circle cx="95" cy="60" r="17" fill="var(--ink)"/><circle cx="95" cy="56" r="4" fill="var(--yellow)"/><rect x="93.2" y="57" width="3.6" height="10" rx="1.5" fill="var(--yellow)"/></g>
<path d="M112 28h36v11h-12.5v52h-11V39H112Z" fill="var(--red)"/>
<g class="lk lk2"><path d="M158 50V41a10 10 0 0 1 20 0v9" fill="none" stroke="var(--ink)" stroke-width="6"/>
<circle cx="168" cy="60" r="17" fill="var(--ink)"/><circle cx="168" cy="56" r="4" fill="var(--yellow)"/><rect x="166.2" y="57" width="3.6" height="10" rx="1.5" fill="var(--yellow)"/></g></svg>"""

def brandlock(cls=""):
    return (f'<span class="brandlock {cls}"><span class="dbest" role="img" aria-label="DBEST Tools">{DBEST_MARK}'
            f'<span class="wm" aria-hidden="true"><b>D</b>BEST</span></span>{LOTO_TAG}</span>')

ARROW = '<svg class="ar" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

# ---------- sections ----------
RIBBON_PAGES = [21, 45, 54, 20, 46, 41, 59, 33, 38, 52, 18, 58, 47, 26]

def ribbon():
    items = []
    for i, pg in enumerate(RIBBON_PAGES):
        p = by_page[pg]
        items.append(f'<li><a href="#{p["id"]}" class="rb" data-open="{p["id"]}" tabindex="-1">'
                     f'{picture(p["img"], "(max-width:700px) 60vw, 340px", p["name"], eager=i < 3)}'
                     f'<span class="rb-cap">{e(p["name"])}</span></a></li>')
    row = "".join(items)
    return (f'<div class="ribbon" aria-label="Projects supplied, a moving strip of photographs">'
            f'<ul class="rb-track">{row}</ul><ul class="rb-track" aria-hidden="true">{row}</ul></div>')

def lift():
    btns, floors = [], []
    for i, (title, short, items, proof) in enumerate(DEPTS):
        n = f"{i+1:02d}"
        btns.append(f'<li><button class="fl" type="button" role="tab" id="t{n}" aria-controls="f{n}" aria-selected="{"true" if i==0 else "false"}" data-n="{n}">'
                    f'<span class="fl-b" aria-hidden="true">{n}</span><span class="fl-l">{e(short)}</span></button></li>')
        lis = "".join(f'<li style="--i:{k}">{e(t)}</li>' for k, t in enumerate(items))
        pr = ""
        if proof:
            p = by_page[proof]
            pr = (f'<a class="proof" href="#{p["id"]}" data-open="{p["id"]}">'
                  f'{picture(p["img"], "88px", "", cls="proof-img")}'
                  f'<span><span class="proof-k">On the scope at</span><span class="proof-n">{e(p["name"])}</span></span>{ARROW}</a>')
        loto = ""
        if n == "13":
            loto = '<p class="lotonote">Lockout/tagout sits here. It is the specialism <b>LOTO Safety Company</b> is named for.</p>'
        floors.append(f'<div class="floor" role="tabpanel" id="f{n}" aria-labelledby="t{n}" {"" if i==0 else "hidden"}>'
                      f'<h3 class="fl-h"><span class="fl-n">{n}</span>{e(title)}</h3>'
                      f'<p class="fl-c">{len(items)} product lines</p><ul class="items">{lis}</ul>{loto}{pr}</div>')
    return "".join(btns), "".join(floors)

def cards():
    out = []
    for p in projects:
        first = '<span class="first">First hospitality project</span>' if p["page"] == 17 else ""
        if p["img"]:
            ph = picture(p["img"], "(max-width:560px) 92vw, (max-width:1000px) 46vw, 300px", p["name"])
        else:
            ph = f'<span class="noimg"><span>{e(p["name"])}</span><small>No photograph in the profile</small></span>'
        scope = "".join(f"<li>{e(s)}</li>" for s in p["scope"])
        out.append(
            f'<li class="card" data-region="{p["region"]}">'
            f'<a class="card-a" href="#{p["id"]}" data-open="{p["id"]}">'
            f'<span class="ph">{ph}<span class="peek" aria-hidden="true"><span class="peek-k">Supply scope</span><ul>{scope}</ul></span>{first}</span>'
            f'<span class="tag"><i aria-hidden="true"></i>{e(p["type"])}</span>'
            f'<span class="nm">{e(p["name"])}</span><span class="loc">{e(p["loc"])}</span></a></li>')
    return "".join(out)

def chips():
    c = [f'<button type="button" class="chip" aria-pressed="true" data-f="all">All <span>{len(projects)}</span></button>']
    for k, label in REGIONS:
        c.append(f'<button type="button" class="chip" aria-pressed="false" data-f="{k}">{label} <span>{counts[k]}</span></button>')
    return "".join(c)

def brands():
    rows = []
    for g, names in BRANDS:
        rows.append(f'<div class="br-row rv"><p class="br-g">{e(g)}</p><p class="br-n">'
                    + "".join(f"<span>{e(n)}</span>" for n in names) + "</p></div>")
    return "".join(rows)

def steps():
    return "".join(f'<li class="st rv" style="--i:{i}"><span class="st-n">{i+1:02d}</span><h3>{e(t)}</h3><p>{e(d)}</p></li>'
                   for i, (t, d) in enumerate(STEPS))

def prog_card(title, place_pages, items, img_page, lead):
    places = " · ".join(e(by_page[p]["name"]) for p in place_pages)
    lis = "".join(f'<li><b>{e(a)}</b><span>{e(b)}</span></li>' for a, b in items)
    p = by_page[img_page]
    return (f'<article class="prog rv"><a class="prog-ph" href="#{p["id"]}" data-open="{p["id"]}">'
            f'{picture(p["img"], "(max-width:900px) 92vw, 560px", p["name"])}</a>'
            f'<div class="prog-b"><h3>{e(title)}</h3><p class="prog-l">{lead}</p><p class="prog-at">{places}</p><ul>{lis}</ul></div></article>')

KIDS = [("Play & activity", "Games, puzzles, toys and supervised activity materials"),
        ("Arts & learning", "Drawing, craft and colouring supplies; learning aids"),
        ("Children's furniture", "Child-sized tables and seating for activity areas"),
        ("Storage", "Toy bins, shelving and activity-material organisers"),
        ("Family support", "Operational accessories for children's hotel facilities"),
        ("Hygiene & upkeep", "Cleaning accessories and waste-handling supplies")]
MED = [("First aid & response", "Response equipment, accessories and storage"),
       ("Care-room furniture", "Examination furniture, trolleys, cabinets and screens"),
       ("Basic assessment", "Client-specified measurement and monitoring equipment"),
       ("Mobility", "Wheelchairs, stretchers and mobility-support equipment"),
       ("Hygiene & protection", "Protective consumables and clinical waste handling"),
       ("Stock & replenishment", "Supply organisers, secure storage and consumables")]

btns, floors = lift()
data = [{k: p[k] for k in ("id", "name", "loc", "region", "type", "bg", "scope", "img", "page")} for p in projects]

TITLE = "DBEST Tools + LOTO Safety Company · Every department of the hotel, one supply team"
DESC = ("Hotel operating materials, engineering tools and safety equipment for 45 project references across the UAE, "
        "Saudi Arabia, Qatar and Africa. 18 supply categories, 32 brands, handed over item by item.")

page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(TITLE)}</title>
<meta name="description" content="{e(DESC)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:title" content="Every department of the hotel, one supply team.">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:image" content="https://alism-pvt-ltd.github.io/dbest-tools-brochure/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css?v={V}">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="top" id="top">
  <a class="top-home" href="#main" aria-label="DBEST Tools and LOTO Safety Company, back to top">{brandlock("sm")}</a>
  <nav class="top-nav" aria-label="Sections">
    <a href="#directory">Directory</a><a href="#projects">Projects</a><a href="#method">Method</a><a href="#contact">Contact</a>
  </nav>
  <a class="pill pill-ink top-call" href="tel:+971585522277"><span class="hide-s">Call </span>+971 58 552 2277</a>
</header>

<main id="main">

<section class="hero" aria-labelledby="h1">
  <div class="wrap hero-g"><div class="hero-l">
    <p class="kicker settle" style="--d:0">DBEST Tools <span class="w">+</span> LOTO Safety Company <span class="w">· Hospitality Group</span></p>
    <h1 id="h1" class="hero-h">
      <span class="settle" style="--d:1"><em>Every department</em> <span class="w">of the hotel,</span></span>
      <span class="settle" style="--d:2">supplied by one team.</span>
    </h1>
    <p class="lede settle" style="--d:3">Engineering tools, pool chemicals, kitchen lines, lockout/tagout. <span class="w">We source each item, check it, and present it on site for your inspection, across the Middle East &amp; Africa.</span></p>
    <div class="cta settle" style="--d:4">
      <a class="pill pill-ink" href="#directory">Open the directory {ARROW}</a>
      <a class="pill pill-ring" href="#projects">See 43 projects</a>
    </div></div>
    <dl class="nums settle" style="--d:5">
      <div><dt>45</dt><dd>project references</dd></div>
      <div><dt>5</dt><dd>countries, UAE to Seychelles</dd></div>
      <div><dt>18</dt><dd>supply categories</dd></div>
      <div><dt>32</dt><dd>international brands</dd></div>
    </dl>
  </div>
  {ribbon()}
  <p class="wrap src">Counted from the DBEST &amp; LOTO hospitality catalogue, December 2026. Photographs are the projects as shown in that catalogue.</p>
</section>

<section class="about" aria-labelledby="about-h">
  <div class="wrap about-g">
    <h2 id="about-h" class="h2 rv">A Dubai supply house, organised the way a hotel is: <em>by department</em>.</h2>
    <div class="about-t rv">
      <p>We work with hotel and project teams to organise requirements <b>by department</b>, coordinate product selection, prepare materials and arrange delivery to site within agreed time frames.</p>
      <dl class="facts">
        <div><dt>65+ years</dt><dd>combined experience in mechanical, electrical and safety products</dd></div>
        <div><dt>700+</dt><dd>local and overseas manufacturers in our sourcing database, for the hard-to-find item</dd></div>
        <div><dt>2021</dt><dd>founded in Dubai, with a warehouse in Nad Al Hamar</dd></div>
      </dl>
      <p class="sectors"><span class="w">Sectors</span> Hotels and resorts · Entertainment destinations · Wellness facilities · Laboratories · Sports and leisure</p>
      <p class="src">Experience, database and founding year: DBEST Tools on LinkedIn, read 17 Dec 2026.</p>
    </div>
  </div>
</section>

<section class="dir" id="directory" aria-labelledby="dir-h">
  <div class="wrap">
    <div class="sec-head rv">
      <p class="eyebrow-n">18 floors</p>
      <h2 id="dir-h" class="h2">Press a floor. <span class="w">See what we supply to that department.</span></h2>
    </div>
    <div class="lift rv">
      <div class="panel">
        <div class="panel-top" aria-hidden="true"><span class="arrow-up"></span><span class="led" id="led">01</span></div>
        <ul class="buttons" role="tablist" aria-label="Supply categories">{btns}</ul>
        <p class="hint" id="hint">Use ← → or tap a floor</p>
      </div>
      <div class="doors" id="doors">{floors}</div>
    </div>
  </div>
</section>

<section class="progs" aria-labelledby="prog-h">
  <div class="wrap">
    <div class="sec-head rv"><p class="eyebrow-n">2 programmes</p>
      <h2 id="prog-h" class="h2">Some lists need their own <em>schedule</em>.</h2>
      <p class="sub">At SO/ Ras Al Khaimah the team keeps children's activity materials and medical equipment separate through selection, packing and client inspection.</p>
    </div>
    <div class="prog-g">
      {prog_card("Kids & family facilities", [38, 40], KIDS, 38, "Supplies for the staff who run supervised play, grouped by activity, furniture and storage.")}
      {prog_card("Hotel medical equipment", [40, 59, 45], MED, 59, "Tracked apart from operating supplies, and prepared around each site's receiving arrangements.")}
    </div>
  </div>
</section>

<section class="projects" id="projects" aria-labelledby="proj-h">
  <div class="wrap">
    <div class="sec-head rv"><p class="eyebrow-n">43 case notes</p>
      <h2 id="proj-h" class="h2">From a velodrome in Abu Dhabi to an island in the <em>Seychelles</em>.</h2>
    </div>
    <div class="chips" role="group" aria-label="Filter projects by region">{chips()}</div>
    <p class="live" id="live" aria-live="polite"></p>
    <ul class="grid" id="grid">{cards()}</ul>
    <div class="more" id="more" hidden><button type="button" class="pill pill-ring" id="morebtn">Show all 43 projects</button></div>
    <p class="src">Also referenced in the UAE: Khalidiya Palace Hotel, Abu Dhabi, and Waldorf Astoria, Ras Al Khaimah. Kimpton Dubai's photograph is still marked "coming soon" in the catalogue, so we show its name instead.</p>
  </div>
</section>

<section class="brands" aria-labelledby="br-h">
  <div class="wrap">
    <div class="sec-head rv"><p class="eyebrow-n">32 brands</p>
      <h2 id="br-h" class="h2">Brands we supply, grouped by <em>the team that uses them</em>.</h2>
    </div>
    <div class="br">{brands()}</div>
  </div>
</section>

<section class="method" id="method" aria-labelledby="m-h">
  <div class="wrap m-g">
    <div class="m-side">
      <div class="sec-head rv"><p class="eyebrow-n">6 responsibilities</p>
        <h2 id="m-h" class="h2">Our job ends at your signature, <em>not at dispatch</em>.</h2>
        <p class="sub">Our role continues until the material is presented, checked and handed over.</p>
      </div>
      <figure class="m-ph rv">
        <img src="img/delivery-480.webp" srcset="img/delivery-480.webp 480w, img/delivery-960.webp 960w" sizes="(max-width:900px) 92vw, 480px" width="480" height="268" alt="A delivery truck being unloaded on site for client handover" loading="lazy" decoding="async">
        <figcaption>Unloading on site. Each item is checked against the approved requirement for quantity, condition and conformity.</figcaption>
      </figure>
    </div>
    <ol class="steps" id="steps"><span class="rail" aria-hidden="true"><span class="rail-fill" id="railfill"></span></span>{steps()}</ol>
  </div>
</section>

<section class="contact" id="contact" aria-labelledby="c-h">
  <div class="wrap">
    <h2 id="c-h" class="end rv">Send us the department list. <span class="w">We'll take it from there,</span> item by item.</h2>
    <div class="person rv">
      <p class="who"><b>Mr. Taheri Najmuddin</b><span class="w">Group Director</span></p>
      <div class="co-g">
        <div class="co">
          <p class="co-h">{DBEST_MARK}DBEST Tools <span class="w">UAE</span></p>
          <a class="line" href="tel:+971585522277"><span class="k">Mobile</span><span class="v">+971 58 552 2277</span></a>
          <span class="line"><span class="k">Email</span><a class="v" href="mailto:taher@dbesttools.com">taher@dbesttools.com</a><button class="copy" type="button" data-copy="taher@dbesttools.com">Copy</button></span>
          <a class="line" href="tel:+97142559388"><span class="k">Office</span><span class="v">+971 4 255 9388</span></a>
          <span class="line"><span class="k">General</span><a class="v" href="mailto:info@dbesttools.com">info@dbesttools.com</a><button class="copy" type="button" data-copy="info@dbesttools.com">Copy</button></span>
          <p class="addr">Shop No. 07, Belresheed Warehouse, Nad Al Hamar, P.O. Box 114738, Dubai</p>
        </div>
        <div class="co">
          <p class="co-h"><span class="mini-tag" aria-hidden="true"></span>LOTO Safety Company</p>
          <a class="line" href="tel:+966507590738"><span class="k">Mobile</span><span class="v">+966 50 759 0738</span></a>
          <span class="line"><span class="k">Email</span><a class="v" href="mailto:taher@lotosafetyproducts.com">taher@lotosafetyproducts.com</a><button class="copy" type="button" data-copy="taher@lotosafetyproducts.com">Copy</button></span>
        </div>
      </div>
      <div class="cta">
        <a class="pill pill-red" href="mailto:taher@dbesttools.com?subject=Department%20supply%20list">Email the list {ARROW}</a>
        <a class="pill pill-ring" href="tel:+971585522277">Call the director</a>
      </div>
    </div>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-g">
    {brandlock("sm")}
    <p class="clock" id="clock">Dubai</p>
    <p class="credit"><span>Concept by <b>Paralax</b>.</span> <span class="w">An unofficial redesign of the DBEST Tools &amp; LOTO Safety Company profile, not their official site. Facts from their December 2026 hospitality catalogue, dbesttools.com and LinkedIn; project names and photographs belong to their owners.</span></p>
  </div>
</footer>

<dialog class="sheet" id="sheet" aria-labelledby="sh-name">
  <div class="sh-in">
    <div class="sh-ph" id="sh-ph"></div>
    <div class="sh-b">
      <p class="tag" id="sh-type"></p>
      <h3 id="sh-name"></h3>
      <p class="loc" id="sh-loc"></p>
      <p class="sh-bg" id="sh-bg"></p>
      <p class="sh-k">Project supply scope</p>
      <ul class="sh-scope" id="sh-scope"></ul>
      <div class="sh-nav">
        <button type="button" class="pill pill-ring" id="sh-prev" aria-label="Previous project">←</button>
        <span id="sh-count" class="sh-count"></span>
        <button type="button" class="pill pill-ring" id="sh-next" aria-label="Next project">→</button>
      </div>
    </div>
    <button type="button" class="sh-x" id="sh-x" aria-label="Close">×</button>
  </div>
</dialog>

<script id="data" type="application/json">{json.dumps(data, ensure_ascii=False)}</script>
<script src="app.js?v={V}" defer></script>
</body>
</html>
"""
(ROOT / "index.html").write_text(page, encoding="utf-8")
print("index.html", len(page), "bytes,", len(projects), "projects")
