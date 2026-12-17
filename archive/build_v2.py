"""Builds index.html: the DBEST Tools + LOTO Safety Company profile.   python build/build.py

BRIEF (v2, 17 Dec 2026, after Ali's notes: "a company profile, not a website"; "no clicks, scroll is the navigation";
       "interactable 3D"; "a journey to end-to-end understanding"; "award-level, never AI slop")
  FORM     a printed company profile brought to life: cover, eight chapters, folios, a back cover.
           The scroll turns the pages. Nothing to click to move; links exist only to call or write.
  READER   a hotel pre-opening, engineering or HSE lead, sent this link on WhatsApp.
  PERSONA  the site engineer who signs your handover: calm, exact, numbered. "We" voice. No adjective we can't prove.
  PURPOSE  everything a hotel runs on, supplied, checked and locked in safely.
  HERO     one object carries the story, the way award sites build around a single protagonist
           (Lando Norris's helmet, Lusion's Oryzo coaster): a red LOTO safety padlock wearing the DBEST label and the
           real LOTO tag. It turns with your cursor, opens as the profile opens, becomes the DBEST diamond for the
           group chapter, gives way to an 18-floor hotel tower, and clicks shut at handover.
  PACE     each chapter is pinned and scrubbed by scroll, ~2 to 5 screens each: slow enough to register, never stalled.
  COLOUR   warm catalogue paper, ink, DBEST red #ee3133, LOTO yellow #fde404 only where LOTO speaks.
  TYPE     Archivo variable; extra-wide for numbers and chapter marks, echoing the DBEST wordmark.
"""
import html, json, re, unicodedata, pathlib, hashlib
from content import NAMES, REGIONS, REGION_OF, DEPTS, BRANDS, STEPS, LOTO_RANGE, LOTO_ELECTRICAL, LOTO_MARKS, LOTO_CLIENTS

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = json.loads((ROOT / "build/projects_raw.json").read_text(encoding="utf-8"))
e = html.escape
V = hashlib.md5(b"".join((ROOT / f).read_bytes() for f in ("style.css", "app.js", "scene.js"))).hexdigest()[:8]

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
    projects.append({"page": r["page"], "name": name, "loc": loc, "region": REGION_OF[r["region"]],
                     "type": r["type"], "scope": scope, "img": img})
by_page = {p["page"]: p for p in projects}

DBEST_SVG = (ROOT / "brand/dbest.svg").read_text()
LOTO_SVG = (ROOT / "brand/loto.svg").read_text()
def inline(svg, cls, label):
    src = "brand/dbest.svg" if svg is DBEST_SVG else "brand/loto.svg"
    return f'<img class="{cls}" src="{src}" alt="{label}" width="200" height="60">'

def img_tag(img, sizes, alt, eager=False):
    if not img:
        return ""
    ss = ", ".join(f'{img["base"]}-{w}.webp {min(w, img["w"])}w' for w in img["sizes"])
    h = round(img["h"] * min(480, img["w"]) / img["w"])
    return (f'<img src="{img["base"]}-480.webp" srcset="{ss}" sizes="{sizes}" width="480" height="{h}" '
            f'alt="{e(alt)}" decoding="async" loading="{"eager" if eager else "lazy"}">')

# ---------- chapter 03: floors ----------
floors_json = [{"n": f"{i+1:02d}", "t": t, "s": s, "items": it} for i, (t, s, it, _) in enumerate(DEPTS)]
floor_index = "".join(f'<li data-f="{i}"><span>{i+1:02d}</span>{e(s)}</li>' for i, (t, s, it, _) in enumerate(DEPTS))

# ---------- chapter 05: projects strip ----------
def strip():
    out, last = [], None
    labels = dict(REGIONS)
    counts = {k: sum(1 for p in projects if p["region"] == k) for k in labels}
    for p in projects:
        if p["region"] != last:
            last = p["region"]
            out.append(f'<li class="cty"><span class="cty-n">{counts[last]:02d}</span><span class="cty-t">{e(labels[last])}</span></li>')
        ph = img_tag(p["img"], "(max-width:700px) 72vw, 30vw", p["name"]) or \
             f'<span class="noimg">{e(p["name"])}<small>No photograph in the catalogue</small></span>'
        sc = "".join(f"<li>{e(s)}</li>" for s in p["scope"][:3])
        out.append(f'<li class="pj"><figure><span class="pj-ph">{ph}</span><figcaption>'
                   f'<span class="pj-t">{e(p["type"])}</span><b>{e(p["name"])}</b><span class="pj-l">{e(p["loc"])}</span>'
                   f'<ul>{sc}</ul></figcaption></figure></li>')
    return "".join(out)

def row(names, cls=""):
    one = "".join(f"<span>{e(n)}</span><i aria-hidden=\"true\">◆</i>" for n in names)
    return f'<div class="mq {cls}"><div class="mq-in">{one}{one}</div></div>'

all_brands = [b for _, names in BRANDS for b in names]
steps_html = "".join(f'<li data-s="{i}"><span class="st-n">{i+1:02d}</span><span class="st-b"><b>{e(t)}</b><span>{e(d)}</span></span></li>'
                     for i, (t, d) in enumerate(STEPS))

CHAPTERS = ["Cover", "Who we are", "One group", "Every department", "The lockout range", "Where we've worked",
            "Who trusts us", "How we deliver", "Back cover"]

TITLE = "DBEST Tools + LOTO Safety Company · Company Profile 2026"
DESC = "Everything a hotel runs on, supplied, checked and locked in. Tools, operating equipment and lockout/tagout safety for 45 projects across the Middle East & Africa."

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
<meta property="og:title" content="DBEST Tools + LOTO Safety Company · Company Profile 2026">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:image" content="https://alism-pvt-ltd.github.io/dbest-tools-brochure/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css?v={V}">
<script type="importmap">{{"imports":{{"three":"./vendor/three.module.min.js"}}}}</script>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<canvas id="gl" aria-hidden="true"></canvas>

<header class="folio" aria-label="Profile">
  <span class="folio-l">{inline(DBEST_SVG, "lg-dbest", "DBEST Tools")}{inline(LOTO_SVG, "lg-loto", "LOTO Safety Company")}</span>
  <span class="folio-r" aria-hidden="true"><span id="fo-n">00</span><span class="fo-sep">/</span><span id="fo-t">Cover</span></span>
  <span class="folio-bar" aria-hidden="true"><span id="fo-bar"></span></span>
</header>

<main id="main">

<!-- 00 COVER -->
<section class="ch ch-cover" data-ch="0" style="--len:190vh" aria-labelledby="cv-h">
  <div class="stick">
    <div class="cv">
      <p class="cv-k" data-in="0">Company Profile <b>2026</b> <span class="mute">· Hospitality Group · Middle East &amp; Africa</span></p>
      <h1 id="cv-h" class="cv-h" data-in="0"><span>Everything</span> <span>a hotel</span> <span><em>runs on.</em></span></h1>
      <p class="cv-s" data-in="0">Tools, operating equipment and lockout/tagout safety. <span class="mute">Supplied, checked and handed over on site by DBEST Tools and LOTO Safety Company.</span></p>
    </div>
    <p class="cue" data-out=".25"><span class="cue-l"></span>Scroll to open the profile <span class="mute hide-touch">· drag the lock to turn it</span><span class="mute show-touch">· swipe the lock sideways</span></p>
  </div>
</section>

<!-- 01 WHO WE ARE -->
<section class="ch" data-ch="1" style="--len:260vh" aria-labelledby="c1-h">
  <div class="stick">
    <div class="pane pane-r">
      <p class="cn" data-in="0"><span>01</span>Who we are</p>
      <h2 id="c1-h" class="scrub" data-scrub="0,.55">We are a Dubai supply house. Hotels, resorts and destinations bring us their department lists. We source every item, check it, pack it by project and present it on site, until the client signs it off.</h2>
      <dl class="stats">
        <div data-in=".55"><dt>2021</dt><dd>founded in Dubai</dd></div>
        <div data-in=".62"><dt>65+</dt><dd>years of combined experience in mechanical, electrical &amp; safety products</dd></div>
        <div data-in=".69"><dt>700+</dt><dd>local &amp; overseas manufacturers in our sourcing database</dd></div>
        <div data-in=".76"><dt>45</dt><dd>project references in 5 countries</dd></div>
      </dl>
      <p class="src" data-in=".8">Sources: DBEST Tools on LinkedIn; DBEST &amp; LOTO hospitality catalogue, Dec 2026.</p>
    </div>
  </div>
</section>

<!-- 02 ONE GROUP -->
<section class="ch" data-ch="2" style="--len:300vh" aria-labelledby="c2-h">
  <div class="stick">
    <div class="pane pane-l">
      <p class="cn" data-in="0"><span>02</span>One group, two companies</p>
      <div class="co-wrap">
      <div class="co" data-in="0" data-out=".5">
        {inline(DBEST_SVG, "co-logo", "DBEST Tools")}
        <h2 id="c2-h">The supply house.</h2>
        <p>Hand and power tools, workshop and measuring equipment, lifting and access, and the operating equipment of every hotel department. Stocked and sourced from our warehouse in Nad Al Hamar, Dubai.</p>
        <p class="pillars"><b>Price</b><b>Quality</b><b>Service</b><span class="mute">the three pillars we were built on</span></p>
      </div>
      <div class="co co-loto" data-in=".5">
        {inline(LOTO_SVG, "co-logo co-logo-loto", "LOTO Safety Company")}
        <h2>The lockout specialist.</h2>
        <p>Lockout/tagout hardware and electrical safety, with comprehensive stock in Dubai, free on-site LOTO assessments within the UAE, and a trading unit in Riyadh.</p>
        <p class="marks">{"".join(f"<b>{e(m)}</b>" for m in LOTO_MARKS)}<span class="mute">registered trademarks of LOTO Safety Requisites Trading LLC</span></p>
      </div>
      </div>
    </div>
  </div>
</section>

<!-- 03 EVERY DEPARTMENT -->
<section class="ch ch-floors" data-ch="3" style="--len:{18*30+80}vh" aria-labelledby="c3-h">
  <div class="stick">
    <div class="pane pane-l">
      <p class="cn" data-in="0"><span>03</span>Every department</p>
      <h2 id="c3-h" class="fl-head" data-in="0">18 departments. <span class="mute">One supplier for all of them.</span></h2>
      <div class="floor" aria-live="polite">
        <p class="fl-n"><span id="fl-n">01</span><span class="fl-of">/ 18</span></p>
        <h3 id="fl-t">Engineering &amp; Facility Management</h3>
        <ul id="fl-i"></ul>
      </div>
    </div>
    <ol class="fl-idx" aria-hidden="true">{floor_index}</ol>
  </div>
</section>

<!-- 04 LOTO RANGE -->
<section class="ch" data-ch="4" style="--len:240vh" aria-labelledby="c4-h">
  <div class="stick">
    <div class="pane pane-r">
      <p class="cn" data-in="0"><span>04</span>The lockout range</p>
      <h2 id="c4-h" class="scrub" data-scrub="0,.3">Before anyone services a machine, its energy is isolated and locked. That is our second business.</h2>
      <div class="range">
        <ul class="rg" data-in=".3">{"".join(f'<li style="--i:{i}">{e(x)}</li>' for i, x in enumerate(LOTO_RANGE))}</ul>
        <div class="rg2" data-in=".55"><p class="rg-k">Electrical safety</p><ul>{"".join(f'<li>{e(x)}</li>' for x in LOTO_ELECTRICAL)}</ul></div>
      </div>
      <p class="src" data-in=".6">Range as listed on lotosafetyproducts.com, read 17 Dec 2026.</p>
    </div>
  </div>
</section>

<!-- 05 WHERE -->
<section class="ch ch-strip" data-ch="5" aria-labelledby="c5-h">
  <div class="stick">
    <div class="strip-head">
      <p class="cn"><span>05</span>Where we've worked</p>
      <h2 id="c5-h">43 projects. <span class="mute">From a velodrome in Abu Dhabi to an island in the Seychelles.</span></h2>
    </div>
    <ul class="track" id="track">{strip()}</ul>
    <p class="strip-foot src">Also referenced: Khalidiya Palace Hotel, Abu Dhabi, and Waldorf Astoria, Ras Al Khaimah. Photographs as published in the catalogue.</p>
  </div>
</section>

<!-- 06 WHO TRUSTS US -->
<section class="ch ch-trust" data-ch="6" style="--len:220vh" aria-labelledby="c6-h">
  <div class="stick">
    <div class="trust-head">
      <p class="cn" data-in="0"><span>06</span>Who trusts us</p>
      <h2 id="c6-h" data-in="0">Industry locks out with us. <span class="mute">Hotels equip with the brands their engineers already use.</span></h2>
    </div>
    <p class="mq-k" data-in=".05">Customers of LOTO Safety</p>
    {row(LOTO_CLIENTS[:16], "mq-a")}
    {row(LOTO_CLIENTS[16:], "mq-b")}
    <p class="mq-k" data-in=".05">Brands DBEST supplies</p>
    {row(all_brands, "mq-c")}
    <p class="src trust-src" data-in=".1">Customer names from the LOTO Safety customer wall; brands from the DBEST catalogue.</p>
  </div>
</section>

<!-- 07 HOW WE DELIVER -->
<section class="ch" data-ch="7" style="--len:320vh" aria-labelledby="c7-h">
  <div class="stick">
    <div class="pane pane-r">
      <p class="cn" data-in="0"><span>07</span>How we deliver</p>
      <h2 id="c7-h" data-in="0">Supplied. Checked. <em>Locked in.</em></h2>
      <p class="lead" data-in="0">Our role ends at your signature, not at dispatch.</p>
      <ol class="steps" id="steps">{steps_html}</ol>
      <figure class="dl" data-in=".86"><img src="img/delivery-480.webp" srcset="img/delivery-480.webp 480w, img/delivery-960.webp 960w" sizes="(max-width:700px) 80vw, 340px" width="480" height="268" alt="A delivery truck being unloaded on site for client handover" loading="lazy" decoding="async"><figcaption>Each item is checked against the approved requirement for quantity, condition and conformity.</figcaption></figure>
    </div>
  </div>
</section>

<!-- 08 BACK COVER -->
<section class="ch ch-back" data-ch="8" aria-labelledby="c8-h">
  <div class="back">
    <p class="cn"><span>08</span>Back cover</p>
    <h2 id="c8-h">Send us your department list. <span class="mute">We'll take it from there, item by item.</span></h2>
    <div class="card">
      <p class="who"><b>Mr. Taheri Najmuddin</b><span class="mute">Group Director</span></p>
      <div class="card-g">
        <div class="cc">
          {inline(DBEST_SVG, "cc-logo", "DBEST Tools")}
          <a href="tel:+971585522277"><span>Mobile</span>+971 58 552 2277</a>
          <a href="mailto:taher@dbesttools.com"><span>Email</span>taher@dbesttools.com</a>
          <a href="tel:+97142559388"><span>Office</span>+971 4 255 9388</a>
          <a href="mailto:info@dbesttools.com"><span>General</span>info@dbesttools.com</a>
        </div>
        <div class="cc">
          {inline(LOTO_SVG, "cc-logo cc-logo-loto", "LOTO Safety Company")}
          <a href="tel:+966507590738"><span>KSA mobile</span>+966 50 759 0738</a>
          <a href="mailto:taher@lotosafetyproducts.com"><span>Email</span>taher@lotosafetyproducts.com</a>
          <a href="tel:+97144539779"><span>UAE office</span>+971 4 453 9779</a>
          <a href="https://wa.me/97144539779"><span>WhatsApp</span>LOTO Safety, UAE</a>
        </div>
      </div>
      <p class="addr mute">Warehouse No. 07, Belresheed, Nad Al Hamar, P.O. Box 114738, Dubai, UAE · LOTO Safety Company, Al Sulay District, Riyadh</p>
    </div>
    <footer class="credit">
      <p><b>Concept by Paralax.</b> <span class="mute">An unofficial reimagining of the DBEST Tools &amp; LOTO Safety Company profile, not their official site. Facts from their December 2026 hospitality catalogue, dbesttools.com, lotosafetyproducts.com and LinkedIn. Names, marks and photographs belong to their owners.</span></p>
      <p class="clock mute" id="clock"></p>
    </footer>
  </div>
</section>
</main>

<script id="floors" type="application/json">{json.dumps(floors_json, ensure_ascii=False)}</script>
<script id="chapters" type="application/json">{json.dumps(CHAPTERS)}</script>
<script src="vendor/lenis.min.js" defer></script>
<script type="module" src="app.js?v={V}"></script>
</body>
</html>
"""
(ROOT / "index.html").write_text(page, encoding="utf-8")
print("index.html", len(page), "bytes")
