"""Builds index.html: the DBEST Tools company profile (v3).   python build/build.py

BRIEF v3 (17 Dec 2026, after Ali's notes on v2)
  WHO      DBEST Tools leads. An industrial supply house and master procurer: a one-stop shop for hardware, tools and
           specialised products under one roof. LOTO Safety Company appears once, as the parent company.
  MEAT     the projects. Fourteen flagship properties each get a full-screen zoom: photograph, name, the brand or
           developer mark, and what DBEST supplied there. Then the full wall of 43.
  3D       real photoscanned models (Poly Haven, CC0), not primitives. The kit of eight hand tools floats, then lands
           in a knolled flat-lay ("one roof"). Each hotel department gets its own real object. No padlock, no tower.
  LOGOS    real brand marks, redrawn in DBEST ink at one optical size, never re-lettered.
  FORM     a printed profile brought to life: cover, chapters, folio, back cover. Scroll turns the pages.
  REFS     Awwwards product winners (one protagonist, scroll as timeline); iyO / Elecctro (objects rotate into
           focus as you scroll); Mira / ERA Residence project pages (image-first project zoom); knolling flat-lays.
"""
import html, json, re, unicodedata, pathlib, hashlib
from deliver import scenes_html, LABELS as DV_LABELS
from content import NAMES, REGIONS, REGION_OF, DEPTS, BRANDS, STEPS, LOTO_RANGE, LOTO_CLIENTS

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = json.loads((ROOT / "build/projects_raw.json").read_text(encoding="utf-8"))
e = html.escape
V = hashlib.md5(b"".join((ROOT / f).read_bytes() for f in ("style.css", "app.js", "scene.js"))).hexdigest()[:8]

def fix(s):
    try: return s.encode("cp1252").decode("utf-8")
    except Exception: return s.replace("â€™", "’")

projects = []
for r in RAW:
    name, loc = NAMES[r["page"]]
    scope = [re.sub(r"^Site scope\s*\W\s*", "", s).strip() for s in r["scope"]]
    projects.append({"page": r["page"], "slug": r["slug"], "name": name, "loc": loc, "region": REGION_OF[r["region"]],
                     "type": r["type"], "scope": scope, "bg": fix(r.get("bg", "")), "img": r.get("img")})
by_page = {p["page"]: p for p in projects}

# flagship projects: page, mark, role of the mark
FEATURED = [(17, "marriott", "Brand"), (20, "modon", "Developer"), (22, "nakheel", "Developer"), (24, "kempinski", "Brand"),
            (25, "intercontinental", "Brand"), (26, "hyde", "Brand"), (37, "mantis", "Brand"), (38, "rove", "Brand"),
            (39, "sofitel", "Brand"), (45, "ritzcarlton", "Brand"), (46, "redsea", "Developer"), (48, "laprairie", "Brand"),
            (58, "kempinski", "Brand"), (59, "waldorf", "Brand")]

BRAND_KEY = {"TASKI": "taski", "Diversey": "diversey", "Vileda Professional": "vileda", "Kärcher": "karcher", "Scotsman": "scotsman",
             "Bosch": "bosch", "Makita": "makita", "DeWalt": "dewalt", "Stanley": "stanley", "Beta": "beta", "Clarke": "clarke",
             "Gazelle": "gazelle", "Groz": "groz", "King Tony": "kingtony", "Norbar": "norbar", "Fluke": "fluke", "Mitutoyo": "mitutoyo",
             "Extech": "extech", "UNI-T": "unit", "3M": "3m", "Vaultex": "vaultex", "ABB": "abb", "Dahua": "dahua", "Cassida": "cassida",
             "Prestar": "prestar", "Genie": "genie", "WD-40": "wd40", "Loctite": "loctite", "Michelin": "michelin", "ESAB": "esab",
             "Victor": "victor", "Uniweld": "uniweld"}

METRICS = json.loads((ROOT / "build/logo_metrics.json").read_text(encoding="utf-8"))

COLOR = json.loads((ROOT / "build/logo_color.json").read_text(encoding="utf-8"))
def tone(key):
    return COLOR[key][3] if key in COLOR else "light"

def mark(key, name, cls):
    # brand marks in their own colours, exactly as the brand ships them
    if key in COLOR:
        fn, ar, cov, _ = COLOR[key]
        if key == "abb": ar = 2.52
        k = min(.6, .5 * ar ** -.3 * max(cov, .2) ** -.25)
        return (f'<img class="{cls}" src="logos/color/{fn}" alt="{e(name)}" style="--ar:{ar:.3f};--k:{k:.3f}" '
                f'width="{round(ar*100)}" height="100" loading="lazy" decoding="async">')
    p = ROOT / f"logos/{key}.svg"
    if p.exists():
        m = re.search(r'viewBox="([\d.\s-]+)"', p.read_text(encoding="utf-8"))
        ar = 3.0
        if m:
            _, _, w, h = map(float, m.group(1).split()); ar = w / h if h else 3
        sz = ""
        if cls == "bl":
            # optical sizing: equal visual weight, from each mark's shape and ink density
            tar, cov = METRICS.get(key, [ar, .5])
            hh = min(42.0, 40 * tar ** -.45 * cov ** -.5)
            hh = min(hh, 132 / ar)
            sz = f";--h:{hh:.1f}px"
        return f'<img class="{cls}" src="logos/{key}.svg" alt="{e(name)}" style="--ar:{ar:.3f}{sz}" loading="lazy" decoding="async">'
    return f'<span class="{cls} mk-type">{e(name)}</span>'

# DEPARTMENTS: one real object each
DEPT_MODEL = ["Drill_01", "pot_enamel_01", "garden_sprinkler_01", "lifebuoy", "WetFloorSign_01", "vintage_electric_kettle",
              "CoffeeCart_01", "vintage_suitcase", "wicker_basket_01", "wooden_bucket_01", "watering_can_metal_01", "hand_truck",
              "korean_fire_extinguisher_01", "metal_trash_can", "caged_hanging_light", "Megaphone_01", "industrial_microscope", "cross_pein_hammer"]
depts_json = [{"n": f"{i+1:02d}", "t": t, "s": s, "items": it, "m": DEPT_MODEL[i]} for i, (t, s, it, _) in enumerate(DEPTS)]
dept_index = "".join(f'<li><span>{i+1:02d}</span>{e(s)}</li>' for i, (t, s, it, _) in enumerate(DEPTS))

labels = dict(REGIONS)
counts = {k: sum(1 for p in projects if p["region"] == k) for k in labels}

def zoom(n, page, key, role):
    p = by_page[page]
    sc = "".join(f'<li style="--i:{i}">{e(s)}</li>' for i, s in enumerate(p["scope"]))
    brand = p["name"].split(",")[0]
    return f"""
<section class="ch pz" data-n="04" data-t="The work · {n:02d} / {len(FEATURED)}" style="--len:170vh" data-beats=".6" aria-label="{e(p['name'])}">
  <div class="stick">
    <figure class="pz-ph"><img src="img/{p['slug']}-full.webp" alt="{e(p['name'])}, {e(p['loc'])}" width="{p['img']['w']}" height="{p['img']['h']}" loading="lazy" decoding="async"></figure>
    <div class="pz-shade"></div>
    <p class="pz-card">{e(p['name'])}<span>{e(p['loc'])}</span></p>
    <div class="pz-meta" data-fit="abs">
      <p class="pz-k"><b>{n:02d}</b> / {len(FEATURED)} &nbsp;·&nbsp; {e(p['type'])} &nbsp;·&nbsp; {e(labels[p['region']])}</p>
      <h3 class="pz-n">{e(p['name'])}</h3>
      <p class="pz-l">{e(p['loc'])}</p>
    </div>
    <div class="pz-side" data-fit="abs">
      <div class="pz-mark{" dk" if tone(key) == "dark" else ""}"><span class="pz-role">{role}</span>{mark(key, brand, "pz-logo")}</div>
      <p class="pz-h">What DBEST supplied</p>
      <ul class="pz-sc">{sc}</ul>
      <p class="pz-bg">{e(p['bg'])}</p>
    </div>
  </div>
</section>"""

def wall():
    # every project, revolving: one row per market, each row endless, so the list never reads as finished
    rows = [("uae",), ("ksa",), ("qatar", "africa")]
    out = []
    for r, keys in enumerate(rows):
        cells = []
        for k in keys:
            items = [p for p in projects if p["region"] == k]
            cells.append(f'<li class="mq-t pq-h"><b>{len(items):02d}</b><span>{e(labels[k])}</span></li>')
            for p in items:
                bg = f' style="--img:url(img/{p["slug"]}-480.webp)"' if p["img"] else ''
                cells.append(f'<li class="mq-t pq-t{"" if p["img"] else " pq-no"}"{bg}><span class="pq-c"><b>{e(p["name"])}</b><i>{e(p["loc"])}</i></span></li>')
        out.append(f'<div class="mq-r" data-dir="{1 if r % 2 else -1}"><ul class="mq-u">{"".join(cells)}</ul></div>')
    return "".join(out)

def brands():
    # an endless wall: four rows that never stop, categories mixed so no row reads as "all we do"
    flat = [(n, g) for g, names in BRANDS for n in names]
    rows = [flat[k::4] for k in range(4)]
    cats = [g for g, _ in BRANDS] + ["Hotel engineering", "Housekeeping", "Kitchen & laundry"]
    out = []
    for r, row in enumerate(rows):
        tiles = []
        for i, (n, g) in enumerate(row):
            k_ = BRAND_KEY[n]; ar_ = COLOR[k_][1] if k_ in COLOR else 3.2
            tiles.append(f'<li class="mq-t mq-b{" dk" if tone(k_) == "dark" else ""}" data-ar="{ar_:.2f}">{mark(k_, n, "ml")}<span class="mq-c">{e(g)}</span></li>')
            if i == 3:
                c = cats[(r * 2) % len(cats)]
                tiles.append(f'<li class="mq-t mq-x"><span>{e(c)}</span></li>')
        tiles.append('<li class="mq-t mq-n"><b>700+</b><span>makers in our sourcing database</span></li>' if r % 2 == 0
                     else f'<li class="mq-t mq-x"><span>{e(cats[(r * 2 + 1) % len(cats)])}</span></li>')
        set_ = "".join(tiles)
        out.append(f'<div class="mq-r" data-dir="{1 if r % 2 else -1}"><ul class="mq-u">{set_}</ul></div>')
    return "".join(out)

steps_html = "".join(f'<li><span class="st-n">{i+1:02d}</span><span class="st-b"><b>{e(t)}</b><span>{e(d)}</span></span></li>'
                     for i, (t, d) in enumerate(STEPS))

def logo(src, cls, alt):
    return f'<img class="{cls}" src="{src}" alt="{alt}" width="200" height="60">'

TITLE = "DBEST Tools · Company Profile 2026"
DESC = "Every tool, every department, one roof. DBEST Tools is a Dubai industrial supply house and master procurer for hotels across the Middle East & Africa."
total = len(projects) + 2

page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(TITLE)}</title>
<meta name="description" content="{e(DESC)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#f3f1ec">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(TITLE)}">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:image" content="https://alism-pvt-ltd.github.io/dbest-tools-brochure/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="vendor/three.module.min.js">
<link rel="preload" href="models/Drill_01.glb" as="fetch" crossorigin>
<link rel="stylesheet" href="style.css?v={V}">
<script type="importmap">{{"imports":{{"three":"./vendor/three.module.min.js"}}}}</script>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<canvas id="gl" aria-hidden="true"></canvas>
<div class="edge" id="edge" aria-hidden="true"><i></i><i></i><i></i><i></i></div>

<header class="folio" aria-label="Profile">
  <span class="folio-l">{logo("brand/dbest.svg", "lg-dbest", "DBEST Tools")}</span>
  <span class="folio-r" aria-hidden="true"><span id="fo-n">00</span><span class="fo-sep">/</span><span id="fo-t">Cover</span><i class="fo-nudge" id="nudge"></i></span>
  <span class="folio-bar" aria-hidden="true"><span id="fo-bar"></span></span>
</header>

<main id="main">

<section class="ch ch-cover" data-n="00" data-t="Cover" data-scene="cover" style="--len:150vh" data-beats="0" aria-labelledby="cv-h">
  <div class="stick">
    <div class="cv" data-fit>
      <p class="cv-k" data-in="0"><b>DBEST Tools</b> <span class="mute">· Company Profile 2026 · Hospitality Group</span></p>
      <h1 id="cv-h" class="cv-h" data-in="0"><span>Every tool.</span> <span>Every department.</span> <span><em>One roof.</em></span></h1>
      <p class="cv-s" data-in="0">An industrial supply house and master procurer in Dubai. <span class="mute">Hand and power tools, hardware and the specialised products every hotel department runs on, sourced, checked and handed over on site.</span></p>
    </div>
    <p class="cue" data-out=".2"><span class="cue-l"></span>Scroll to open the profile <span class="mute hide-touch">· drag to turn the tools</span><span class="mute show-touch">· swipe to turn the tools</span></p>
  </div>
</section>

<section class="ch" data-n="01" data-t="One roof" data-scene="knoll" style="--len:240vh" data-beats=".48,.84" aria-labelledby="c1-h">
  <div class="stick">
    <div class="pane pane-r" data-fit="self">
      <p class="cn" data-in="0"><span>01</span>One roof</p>
      <h2 id="c1-h" class="scrub" data-scrub="0,.5">A hotel sends us one list. Behind it are 18 departments and hundreds of specialised products. We source all of it, check every item and hand it over as one order.</h2>
      <dl class="stats">
        <div data-in=".5"><dt>700+</dt><dd>manufacturers in our sourcing database</dd></div>
        <div data-in=".56"><dt>18</dt><dd>hotel departments supplied</dd></div>
        <div data-in=".62"><dt>45</dt><dd>project references in 5 countries</dd></div>
        <div data-in=".68"><dt>2021</dt><dd>founded in Dubai, warehouse in Nad Al Hamar</dd></div>
      </dl>
      <p class="pillars" data-in=".74"><b>One supplier</b><b>One order</b><b>One handover</b></p>
    </div>
  </div>
</section>

<section class="ch ch-dept" data-n="02" data-t="Every department" data-scene="dept" style="--len:130vh" data-beats=".5" aria-labelledby="c2-h">
  <div class="stick">
    <div class="pane pane-l" data-fit="self">
      <p class="cn" data-in="0"><span>02</span>Every department</p>
      <h2 id="c2-h" class="d-head" data-in="0">Eighteen departments. <span class="mute">One procurer.</span></h2>
      <div class="d-bar" aria-hidden="true">{"".join("<i></i>" for _ in range(18))}</div>
      <div class="dept" aria-live="polite">
        <p class="d-n"><span id="d-n">01</span><span class="d-of">/ 18</span></p>
        <h3 id="d-t">Engineering &amp; Facility Management</h3>
        <ul id="d-i"></ul>
      </div>
    </div>
    <ol class="d-idx" aria-hidden="true">{dept_index}</ol>
  </div>
</section>

<section class="ch ch-del" data-n="03" data-t="How we deliver" data-scene="none" style="--len:130vh" data-beats=".5" aria-labelledby="c7-h">
  <div class="stick">
    <div class="dv" aria-hidden="true">
      <p class="dv-k"><b id="dv-n">01</b><span id="dv-l">{DV_LABELS[0]}</span></p>
      <div class="dv-s">{scenes_html()}</div>
      <ol class="dv-dots">{"".join(f'<li style="--i:{i}"></li>' for i in range(6))}</ol>
    </div>
    <div class="pane pane-r dv-pane" data-fit="self">
      <p class="cn" data-in="0"><span>03</span>How we deliver</p>
      <h2 id="c7-h" data-in="0">Sourced. Checked. <em>Handed over.</em></h2>
      <p class="lead" data-in="0">Every hotel's list is different. Our role ends at your signature, not at dispatch.</p>
      <ol class="steps" id="steps">{steps_html}</ol>
    </div>
  </div>
</section>

<section class="ch ch-work" data-n="04" data-t="The work" data-scene="none" style="--len:150vh" data-beats=".5" aria-labelledby="c3-h">
  <div class="stick">
    <div class="work" data-fit>
      <p class="cn" data-in="0"><span>04</span>The work</p>
      <h2 id="c3-h" class="work-h" data-in="0"><b class="ct" data-to="{total}">0</b> hotels, resorts <br>and destinations.</h2>
      <p class="work-s" data-in=".25">From a velodrome in Abu Dhabi to a private island in the Seychelles. <span class="mute">Fourteen of them, up close.</span></p>
      <ul class="regs" data-in=".35">{"".join(f'<li><b>{counts[k]:02d}</b>{e(l)}</li>' for k, l in REGIONS)}</ul>
    </div>
  </div>
</section>
{"".join(zoom(i + 1, *f) for i, f in enumerate(FEATURED))}

<section class="ch ch-wall" data-n="04" data-t="The full list" data-scene="none" style="--len:170vh" data-beats=".42" aria-labelledby="c4-h">
  <div class="stick">
    <div class="wall-h">
      <h2 id="c4-h" data-in="0">And the full list. <span class="mute">{len(projects)} projects across the UAE, Saudi Arabia, Qatar and Africa.</span></h2>
    </div>
    <div class="mq pq" aria-label="All projects">{wall()}</div>
  </div>
</section>

<section class="ch ch-brands" data-n="05" data-t="The brands" data-scene="none" style="--len:170vh" data-beats=".4" aria-labelledby="c5-h">
  <div class="stick">
    <div class="br-head">
      <p class="cn" data-in="0"><span>05</span>The brands</p>
      <h2 id="c5-h" data-in="0">The brands your engineers already trust. <span class="mute">And 700+ more, all through one order.</span></h2>
    </div>
    <div class="mq" aria-label="Brands we supply">{brands()}</div>
  </div>
</section>

<section class="ch ch-parent" data-n="06" data-t="Our parent company" data-scene="none" style="--len:150vh" data-beats=".5" aria-labelledby="c6-h">
  <div class="stick">
    <div class="parent" data-fit>
      <p class="cn" data-in="0"><span>06</span>Our parent company</p>
      {logo("brand/loto.svg", "pa-logo", "LOTO Safety Company")}
      <h2 id="c6-h" data-in=".05">Backed by LOTO Safety Company. <span class="mute">The lockout/tagout specialist behind DBEST.</span></h2>
      <p class="pa-p" data-in=".15">Lockout/tagout hardware and electrical safety, stocked in Dubai, with free on-site LOTO assessments in the UAE and a trading unit in Riyadh.</p>
      <ul class="rg" data-in=".25">{"".join(f'<li style="--i:{i}">{e(x)}</li>' for i, x in enumerate(LOTO_RANGE))}</ul>
      <p class="pa-c" data-in=".4"><span class="mute">Its customers include</span> {", ".join(e(c) for c in LOTO_CLIENTS[:14])} <span class="mute">and more.</span></p>
    </div>
  </div>
</section>


<section class="ch ch-sign" data-n="07" data-t="One roof" data-scene="none" style="--len:200vh" data-beats=".78" aria-label="DBEST Tools">
  <div class="stick">
    <canvas class="frag" id="frag" aria-hidden="true"></canvas>
    <img class="sign-logo" src="brand/dbest.svg" alt="DBEST Tools" width="2088" height="632">
    <p class="sign-t"><b>One supplier.</b> <b>One order.</b> <b><em>One handover.</em></b></p>
  </div>
</section>

<section class="ch ch-back" data-n="08" data-t="Back cover" data-scene="none" data-beats="0" aria-labelledby="c8-h">
  <div class="back">
    <p class="cn"><span>08</span>Back cover</p>
    <h2 id="c8-h">Send us your department list. <span class="mute">We'll take it from there, item by item.</span></h2>
    <div class="card">
      <p class="who"><b>Mr. Taheri Najmuddin</b><span class="mute">Group Director</span></p>
      <div class="card-g">
        <div class="cc">
          {logo("brand/dbest.svg", "cc-logo", "DBEST Tools")}
          <a href="tel:+971585522277"><span>Mobile</span>+971 58 552 2277</a>
          <a href="mailto:taher@dbesttools.com"><span>Email</span>taher@dbesttools.com</a>
          <a href="tel:+97142559388"><span>Office</span>+971 4 255 9388</a>
          <a href="mailto:info@dbesttools.com"><span>General</span>info@dbesttools.com</a>
        </div>
        <div class="cc cc-2">
          <p class="cc-k mute">Parent company</p>
          {logo("brand/loto.svg", "cc-logo cc-logo-loto", "LOTO Safety Company")}
          <a href="tel:+966507590738"><span>KSA mobile</span>+966 50 759 0738</a>
          <a href="mailto:taher@lotosafetyproducts.com"><span>Email</span>taher@lotosafetyproducts.com</a>
          <a href="https://wa.me/97144539779"><span>WhatsApp</span>LOTO Safety, UAE</a>
        </div>
      </div>
      <p class="addr mute">DBEST Tools · Warehouse No. 07, Belresheed, Nad Al Hamar, P.O. Box 114738, Dubai, UAE</p>
    </div>
    <footer class="credit">
      <p><b>DBEST Tools</b> <span class="mute">· Dubai, United Arab Emirates · © 2026</span></p>
      <p class="clock mute" id="clock"></p>
    </footer>
  </div>
</section>
</main>

<script id="depts" type="application/json">{json.dumps(depts_json, ensure_ascii=False)}</script>
<script type="module" src="app.js?v={V}"></script>
</body>
</html>
"""
(ROOT / "index.html").write_text(page, encoding="utf-8")
# version 2: same content, a stage engine instead of a scrolling page (served at /v2/)
V2 = hashlib.md5(b"".join((ROOT / f).read_bytes() for f in ("style.css", "v2/app.js", "v2/v2.css", "scene.js"))).hexdigest()[:8]
page2 = (page.replace('<html lang="en">', '<html lang="en" class="v2">', 1)
             .replace('<head>', '<head>\n<base href="../">', 1)
             .replace(f'<link rel="stylesheet" href="style.css?v={V}">', f'<link rel="stylesheet" href="style.css?v={V2}">\n<link rel="stylesheet" href="v2/v2.css?v={V2}">', 1)
             .replace(f'<script type="module" src="app.js?v={V}"></script>', f'<script type="module" src="v2/app.js?v={V2}"></script>', 1))
assert 'v2/app.js' in page2 and 'v2/v2.css' in page2
# v2 only: DBEST's own fabricated products, their team on site, and a collage of the real work behind the sign-off
FAB = [("fab-platform", "Stainless steel platform trolley"), ("fab-workstation", "Mobile workstation"),
       ("fab-flammable", "Flammable storage cabinets"), ("fab-cylinder", "Gas cylinder trolley"),
       ("fab-firecabinet", "Fire-fighting equipment cabinet"), ("fab-stair", "Stair-climbing trolley")]
fab = ('<section class="ch ch-fab" data-n="02" data-t="Made to order" data-scene="none" style="--len:100vh" data-beats="0" aria-labelledby="fab-h">\n'
       '  <div class="stick">\n    <div class="fab-h">\n'
       '      <p class="cn"><span>02</span>Made to order</p>\n'
       '      <h2 id="fab-h">When the catalogue runs out, <span class="mute">we build it.</span></h2>\n'
       '      <p class="fab-s">Custom stainless steel, trolleys, cabinets and storage, fabricated to order for each department.</p>\n'
       '    </div>\n    <ul class="fab-r">\n'
       + "".join(f'      <li style="--i:{i}"><figure><img src="img/co/{f}.webp" alt="{t}" width="760" height="760" loading="lazy" decoding="async"></figure><p>{t}</p></li>\n' for i, (f, t) in enumerate(FAB))
       + '    </ul>\n  </div>\n</section>\n\n')
page2 = page2.replace('<section class="ch ch-del"', fab + '<section class="ch ch-del"', 1)
col_imgs = [f"img/co/{f}.webp" for f, _ in FAB[:3]] + ["img/delivery-960.webp"] + sorted(str(x.relative_to(ROOT)).replace("\\", "/") for x in (ROOT / "img").glob("*-480.webp") if "delivery" not in x.name)[:20]
col = '<div class="sg-col" aria-hidden="true">' + "".join(f'<i style="--i:{i};background-image:url({u})"></i>' for i, u in enumerate(col_imgs[:24])) + '</div>\n    '
page2 = page2.replace('<canvas class="frag" id="frag" aria-hidden="true"></canvas>', col + '<canvas class="frag" id="frag" aria-hidden="true"></canvas>', 1)
crew = ('<figure class="crew"><img src="img/delivery-960.webp" alt="DBEST team unloading an order with the client\'s receiving team" loading="lazy" decoding="async">'
        '<figcaption><b>Our role continues until the material is presented, checked and handed over.</b> '
        '<span class="mute">Site delivery and client inspection, with the client\'s receiving team.</span></figcaption></figure>\n    ')
page2 = page2.replace('<div class="card">', crew + '<div class="card">', 1)
assert 'ch-fab' in page2 and 'sg-col' in page2 and 'class="crew"' in page2
(ROOT / "v2" / "index.html").write_text(page2, encoding="utf-8")
print("v2/index.html", len(page2), "bytes")
print("index.html", len(page), "bytes")
