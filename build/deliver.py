"""Six drawn scenes for 'How we deliver'. Each SVG reads one CSS variable, --q (0..1), which the
page sets from scroll. Elements carry --a (start) and --d (length) and a class saying how they move:
in (rise and fade), dr (line draws), pop (stamp), drop (falls into place), mv (slides by --dx)."""

INK, RED, PAPER, CARD, S1, S2 = "#111317", "#ee3133", "#f3f1ec", "#ffffff", "#ece8df", "#dcd6ca"


def st(a, d=.12, **k):
    extra = "".join(f";--{n}:{v}" for n, v in k.items())
    return f'style="--a:{a:.3f};--d:{d:.3f}{extra}"'


def diamond(cx, cy, r, cls="", s=""):
    """The DBEST mark's diamond, from the logo's own construction (red and white facets, ink seams)."""
    P = lambda u, v: f"{cx + u * r:.1f},{cy + v * r:.1f}"
    pcs = [([(-1, 0), (-.5, -.5), (-.5, .5)], RED), ([(0, -1), (0, 0), (-.5, -.5)], RED), ([(-.5, .5), (0, 0), (0, 1)], RED),
           ([(0, 0), (.5, -.5), (1, 0), (.5, .5)], RED), ([(-.5, -.5), (0, 0), (-.5, .5)], CARD),
           ([(0, -1), (.5, -.5), (0, 0)], CARD), ([(0, 0), (.5, .5), (0, 1)], CARD)]
    body = "".join(f'<polygon points="{" ".join(P(u, v) for u, v in pts)}" fill="{c}"/>' for pts, c in pcs)
    edge = f'<polygon points="{P(0,-1)} {P(1,0)} {P(0,1)} {P(-1,0)}" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    seams = f'<path d="M{P(0,-1)}L{P(0,1)}M{P(-.5,-.5)}L{P(-.5,.5)}" stroke="{INK}" stroke-width="2"/>'
    return f'<g class="{cls}" {s}>{body}{seams}{edge}</g>'


def plate(n):
    return (f'<circle cx="320" cy="290" r="250" fill="{CARD}" opacity=".55"/>'
            f'<circle cx="320" cy="290" r="250" fill="none" stroke="{S2}" stroke-dasharray="2 7"/>'
            f'<text x="606" y="66" text-anchor="end" class="vg-num">{n:02d}</text>')


# ---------------------------------------------------------------- 01 brief
def s1():
    rows = [("Engineering", 1), ("Kitchen", 1), ("Housekeeping", 2), ("Spa & fitness", 2), ("Laundry", 3), ("Security", 1)]
    g = [plate(1), f'<g transform="rotate(-2.5 320 260)">',
         f'<rect x="150" y="70" width="340" height="380" rx="14" fill="{CARD}" stroke="{INK}" stroke-width="2.5"/>',
         f'<rect x="270" y="56" width="100" height="26" rx="6" fill="{INK}"/>',
         f'<text x="176" y="118" class="t-k">DEPARTMENT BRIEF</text>',
         f'<path d="M176 132H464" stroke="{S2}" stroke-width="2"/>']
    for i, (name, pr) in enumerate(rows):
        y = 162 + i * 44
        col = RED if pr == 1 else INK
        w = [150, 110, 80][pr - 1]
        g.append(f'<g class="in" {st(.06 + i * .075, .1)}>'
                 f'<rect x="176" y="{y - 14}" width="16" height="16" rx="4" fill="none" stroke="{INK}" stroke-width="2"/>'
                 f'<path class="dr" pathLength="1" {st(.12 + i * .075, .08)} d="M179 {y - 6}l4 4 7-8" fill="none" stroke="{RED}" stroke-width="2.6" stroke-linecap="round"/>'
                 f'<text x="204" y="{y}" class="t-b">{name}</text>'
                 f'<rect x="{464 - w}" y="{y - 11}" width="{w - 34}" height="8" rx="4" fill="{S1}"/>'
                 f'<text x="464" y="{y}" text-anchor="end" class="t-s" fill="{col}">P{pr}</text></g>')
    g.append('</g>')
    # agreed time frame
    g.append(f'<g class="in" {st(.5, .1)}><text x="120" y="492" class="t-k">AGREED TIME FRAME</text>'
             f'<path d="M120 516H520" stroke="{S2}" stroke-width="4" stroke-linecap="round"/></g>')
    g.append(f'<path class="dr" pathLength="1" {st(.56, .34)} d="M120 516H520" stroke="{RED}" stroke-width="4" stroke-linecap="round"/>')
    for i, (x, lab) in enumerate([(120, "Brief"), (253, "Approval"), (386, "Dispatch"), (520, "Handover")]):
        g.append(f'<g class="pop" {st(.56 + i * .1, .08)}><circle cx="{x}" cy="516" r="8" fill="{CARD}" stroke="{RED}" stroke-width="3"/>'
                 f'<text x="{x}" y="546" text-anchor="middle" class="t-s">{lab}</text></g>')
    return "".join(g)


# ---------------------------------------------------------------- 02 quotation & procurement
def s2():
    import math
    cx, cy, R, N = 320, 290, 214, 30
    pick = {3: "A", 13: "B", 23: "C"}
    ring = []
    for i in range(N):
        t = i / N * math.tau - math.pi / 2
        x, y = cx + R * math.cos(t), cy + R * math.sin(t)
        hot = i in pick
        ring.append(f'<path class="dr" pathLength="1" {st(.04 + i * .009, .16)} d="M{x:.1f} {y:.1f}L{cx} {cy}" '
                    f'stroke="{RED if hot else S2}" stroke-width="{2.6 if hot else 1.2}"/>')
    for i in range(N):
        t = i / N * math.tau - math.pi / 2
        x, y = cx + R * math.cos(t), cy + R * math.sin(t)
        if i in pick:
            ring.append(f'<g class="pop" {st(.42, .1)}><circle cx="{x:.1f}" cy="{y:.1f}" r="15" fill="{RED}"/>'
                        f'<text x="{x:.1f}" y="{y + 5:.1f}" text-anchor="middle" class="t-b" fill="#fff">{pick[i]}</text></g>')
        else:
            ring.append(f'<circle class="in" {st(.02 + i * .008, .08)} cx="{x:.1f}" cy="{y:.1f}" r="6" fill="{CARD}" stroke="{INK}" stroke-width="2"/>')
    g = [plate(2), f'<g class="orbit">{"".join(ring)}</g>',
         f'<g><rect x="232" y="226" width="176" height="128" rx="12" fill="{CARD}" stroke="{INK}" stroke-width="2.5"/>'
         f'<text x="250" y="256" class="t-k">YOUR SPECIFICATION</text>'
         + "".join(f'<rect x="250" y="{272 + k * 18}" width="{[132, 104, 120, 70][k]}" height="7" rx="3.5" fill="{S1}"/>' for k in range(4))
         + '</g>',
         f'<g class="pop" {st(.74, .1)}><rect x="246" y="300" width="150" height="40" rx="8" fill="{CARD}" stroke="{RED}" stroke-width="3"/>'
         f'<text x="321" y="326" text-anchor="middle" class="t-b" fill="{RED}">APPROVED ✓</text></g>',
         f'<g class="in" {st(.56, .12)}><rect x="420" y="500" width="196" height="40" rx="20" fill="{INK}"/>'
         f'<text x="518" y="525" text-anchor="middle" class="t-s" fill="#fff">Quote · 3 matched options</text></g>',
         f'<g class="in" {st(.08, .12)}><text x="24" y="530" class="t-s" fill="#6b6b6b">700+ manufacturers searched</text></g>']
    return "".join(g)


# ---------------------------------------------------------------- 03 material control
def s3():
    g = [plate(3)]
    # record card
    g.append(f'<g><rect x="150" y="70" width="340" height="170" rx="14" fill="{CARD}" stroke="{INK}" stroke-width="2.5"/>'
             f'<text x="174" y="106" class="t-k">MATERIAL RECORD</text><path d="M174 120H466" stroke="{S2}" stroke-width="2"/>')
    for i, (lab, val) in enumerate([("Identity", "Matched"), ("Quantity", None), ("Condition", "Checked")]):
        y = 154 + i * 32
        v = f'<tspan class="cnt" data-max="24">0</tspan> / 24' if val is None else val
        g.append(f'<text x="174" y="{y}" class="t-b">{lab}</text><text x="420" y="{y}" text-anchor="end" class="t-s">{v}</text>'
                 f'<g class="pop" {st(.22 + i * .26, .08)}><circle cx="448" cy="{y - 5}" r="11" fill="{RED}"/>'
                 f'<path d="M442 {y - 5}l4 4 7-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>')
    g.append('</g>')
    # conveyor
    g.append(f'<rect x="40" y="420" width="560" height="22" rx="11" fill="{INK}"/>')
    for k in range(9):
        x = 62 + k * 65
        g.append(f'<g class="roll"><circle cx="{x}" cy="431" r="7" fill="{S2}"/><path d="M{x - 6} 431h12" stroke="{INK}" stroke-width="2"/></g>')
    g.append(f'<path d="M40 452H600" stroke="{S2}" stroke-width="2" stroke-dasharray="3 6"/>')
    # items ride the belt
    items = []
    for j in range(6):
        x0 = -150 + j * 95
        a = max(0.0, min(1.0, (320 - (x0 + 30)) / 420))
        h = [44, 56, 38, 50, 44, 60][j]
        items.append(f'<g><rect x="{x0}" y="{420 - h}" width="60" height="{h}" rx="5" fill="{CARD if j % 2 else S1}" stroke="{INK}" stroke-width="2"/>'
                     f'<path d="M{x0 + 30} {420 - h}v{h * .4:.0f}" stroke="{RED}" stroke-width="3"/>'
                     f'<g class="pop" {st(a, .05)}><circle cx="{x0 + 30}" cy="{404 - h}" r="10" fill="{CARD}" stroke="{RED}" stroke-width="2.4"/>'
                     f'<path d="M{x0 + 25} {404 - h}l3.5 3.5 6-7" fill="none" stroke="{RED}" stroke-width="2.4" stroke-linecap="round"/></g></g>')
    g.append(f'<g class="belt">{"".join(items)}</g>')
    # scanner gate
    g.append(f'<path d="M280 420V300a40 40 0 0 1 80 0V420" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
             f'<rect class="beam" x="288" y="306" width="64" height="112" fill="{RED}" opacity=".14"/>'
             f'<path class="beam-l" d="M288 330H352" stroke="{RED}" stroke-width="2.5"/>')
    return "".join(g)


# ---------------------------------------------------------------- 04 dispatch planning
def s4():
    ox, oy, u = 320, 250, 58
    c, s_ = 0.866, 0.5
    iso = lambda x, y, z: (ox + (x - y) * c * u, oy + (x + y) * s_ * u - z * u)
    pts = lambda L: " ".join(f"{a:.1f},{b:.1f}" for a, b in L)

    def box(x, y, z, w, d, h, top=CARD, left=S1, right=S2, label=False):
        T = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)]
        Lf = [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)]
        Rf = [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)]
        out = (f'<polygon points="{pts(Rf)}" fill="{right}" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>'
               f'<polygon points="{pts(Lf)}" fill="{left}" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>'
               f'<polygon points="{pts(T)}" fill="{top}" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>')
        tape = [iso(x + w / 2, y, z + h), iso(x + w / 2, y + d, z + h), iso(x + w / 2, y + d, z + h * .55)]
        out += f'<polyline points="{pts(tape)}" fill="none" stroke="{RED}" stroke-width="3" stroke-linejoin="round"/>'
        if label:
            L = lambda s, t: iso(x + w * s, y + d, z + h * t)
            out += f'<polygon points="{pts([L(.12,.18), L(.42,.18), L(.42,.5), L(.12,.5)])}" fill="#fff" stroke="{INK}" stroke-width="1.2"/>'
            out += f'<polyline points="{pts([L(.16,.4), L(.38,.4)])}" stroke="{INK}" stroke-width="1.4"/>'
        return out

    g = [plate(4)]
    g.append(f'<g>{box(-.1, -.1, -.32, 3.28, 2.28, .3, top="#e7d6b6", left="#d6c19a", right="#c6ad82")}</g>')
    order, k = [], 0
    for z in range(2):
        for y in range(2):
            for x in range(3):
                order.append((x, y, z))
    for x, y, z in sorted(order, key=lambda t: (t[2], t[0] + t[1])):
        g.append(f'<g class="drop" {st(.04 + k * .055, .1)}>{box(x + .03, y + .03, z * .92, .94, .94, .88, label=(y == 1))}</g>')
        k += 1
    # stretch wrap
    wrap = []
    for i in range(5):
        z = .2 + i * .36
        a, b, cc = iso(0, 2.1, z), iso(3.1, 2.1, z + .16), iso(3.1, 0, z + .3)
        wrap.append(f'<polyline class="dr" pathLength="1" {st(.72 + i * .03, .08)} points="{pts([a, b, cc])}" fill="none" stroke="#9fb3c2" stroke-width="2.2" opacity=".9"/>')
    g.append("".join(wrap))
    g.append(f'<g class="pop" {st(.86, .08)}><rect x="430" y="96" width="176" height="74" rx="10" fill="{CARD}" stroke="{RED}" stroke-width="3"/>'
             f'<text x="448" y="124" class="t-k" fill="{RED}">PROJECT ID</text><text x="448" y="152" class="t-b">Room 1204 · HSK</text></g>')
    g.append(f'<g class="in" {st(.3, .1)}><text x="34" y="96" class="t-k">PACKED BY DEPARTMENT</text><text x="34" y="122" class="t-b">Labelled to the room</text></g>')
    return "".join(g)


# ---------------------------------------------------------------- 05 site handover
def s5():
    g = [plate(5)]
    # route
    g.append(f'<path d="M70 196H560" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
             f'<path d="M70 196H560" stroke="{PAPER}" stroke-width="1.5" stroke-dasharray="10 12"/>')
    g.append(f'<path class="dr" pathLength="1" {st(0, .46)} d="M70 196H560" stroke="{RED}" stroke-width="3.5" stroke-linecap="round"/>')
    # warehouse
    g.append(f'<g><path d="M34 196V140l46-26 46 26V196" fill="{CARD}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
             f'<rect x="64" y="160" width="32" height="36" fill="{S1}" stroke="{INK}" stroke-width="2"/>'
             f'{diamond(80, 140, 9)}</g>')
    # hotel
    win = "".join(f'<rect x="{548 + cx * 14}" y="{92 + r * 16}" width="8" height="9" fill="{S2}"/>' for r in range(6) for cx in range(3))
    g.append(f'<g><rect x="538" y="80" width="56" height="116" rx="3" fill="{CARD}" stroke="{INK}" stroke-width="2.5"/>{win}'
             f'<path d="M532 80H600" stroke="{INK}" stroke-width="3"/></g>')
    # truck
    wheel = lambda x: (f'<g class="whl"><circle cx="{x}" cy="190" r="11" fill="{INK}"/><circle cx="{x}" cy="190" r="4" fill="{S2}"/>'
                       f'<path d="M{x - 8} 190h16" stroke="{S2}" stroke-width="2"/></g>')
    truck = (f'<rect x="40" y="128" width="112" height="56" rx="4" fill="{CARD}" stroke="{INK}" stroke-width="2.5"/>'
             f'<path d="M40 168H152" stroke="{RED}" stroke-width="5"/>{diamond(96, 150, 11)}'
             f'<path d="M152 148h22l14 18v18H152z" fill="{INK}"/><path d="M158 152h13l9 12h-22z" fill="#9fb3c2"/>'
             + wheel(64) + wheel(126) + wheel(170))
    g.append(f'<g class="mv" {st(0, .46, dx="318px")}><g transform="translate(-10 0)">{truck}</g></g>')
    # acceptance form
    g.append(f'<g class="in" {st(.4, .1)}><rect x="140" y="250" width="360" height="270" rx="14" fill="{CARD}" stroke="{INK}" stroke-width="2.5"/>'
             f'<text x="164" y="286" class="t-k">SITE HANDOVER · CLIENT INSPECTION</text><path d="M164 300H476" stroke="{S2}" stroke-width="2"/></g>')
    for i, lab in enumerate(["Hydraulic pallet trucks", "Ice-making machine", "Pool cleaning kit", "Key cabinets"]):
        y = 330 + i * 30
        g.append(f'<g class="in" {st(.46 + i * .05, .06)}><text x="164" y="{y}" class="t-s">{lab}</text>'
                 f'<rect x="458" y="{y - 13}" width="16" height="16" rx="4" fill="none" stroke="{INK}" stroke-width="2"/></g>'
                 f'<path class="dr" pathLength="1" {st(.5 + i * .05, .05)} d="M461 {y - 5}l4 4 7-8" fill="none" stroke="{RED}" stroke-width="2.6" stroke-linecap="round"/>')
    g.append(f'<path class="dr" pathLength="1" {st(.74, .16)} d="M170 486c14-22 22-30 26-18s-6 26 6 12 14-30 22-16 2 22 14 10 18-20 26-8 10 6 30-6" '
             f'fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'
             f'<path d="M164 500H330" stroke="{S2}" stroke-width="2"/>')
    g.append(f'<g class="pop" {st(.9, .08)}><g transform="rotate(-10 410 480)"><rect x="350" y="456" width="124" height="46" rx="6" fill="none" stroke="{RED}" stroke-width="3.5"/>'
             f'<text x="412" y="486" text-anchor="middle" class="t-b" fill="{RED}">ACCEPTED</text></g></g>')
    return "".join(g)


# ---------------------------------------------------------------- 06 supply support
def s6():
    import math
    cx, cy, R = 320, 290, 178
    g = [plate(6), f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{S2}" stroke-width="2" stroke-dasharray="4 8"/>']
    nodes = [("Open points", -90), ("Product queries", 30), ("Supplier coordination", 150)]
    for i, (lab, deg) in enumerate(nodes):
        a0, a1 = math.radians(deg + 14), math.radians(deg + 106)
        x0, y0, x1, y1 = cx + R * math.cos(a0), cy + R * math.sin(a0), cx + R * math.cos(a1), cy + R * math.sin(a1)
        g.append(f'<path class="dr" pathLength="1" {st(.1 + i * .22, .18)} d="M{x0:.1f} {y0:.1f}A{R} {R} 0 0 1 {x1:.1f} {y1:.1f}" fill="none" stroke="{RED}" stroke-width="3.5" stroke-linecap="round"/>')
        tip = math.radians(deg + 106)
        tx, ty = cx + R * math.cos(tip), cy + R * math.sin(tip)
        rot = deg + 106 + 90
        g.append(f'<g transform="translate({tx:.1f} {ty:.1f}) rotate({rot})"><path class="in" {st(.26 + i * .22, .04)} d="M-7 -6L5 0L-7 6" fill="none" stroke="{RED}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>')
    for i, (lab, deg) in enumerate(nodes):
        a = math.radians(deg)
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        w = 14 + len(lab) * 8.6
        g.append(f'<g class="pop" {st(.04 + i * .22, .08)}><rect x="{x - w / 2:.1f}" y="{y - 20:.1f}" width="{w:.1f}" height="40" rx="20" fill="{CARD}" stroke="{INK}" stroke-width="2.5"/>'
                 f'<text x="{x:.1f}" y="{y + 5:.1f}" text-anchor="middle" class="t-s" fill="{INK}">{lab}</text></g>')
    g.append(f'<g class="orbit-dot"><circle cx="{cx}" cy="{cy - R}" r="7" fill="{INK}"/></g>')
    g.append(diamond(cx, cy, 62, "pop", st(.66, .1)))
    g.append(f'<g class="in" {st(.4, .1)}><rect x="436" y="430" width="96" height="40" rx="20" fill="{INK}"/>'
             + "".join(f'<circle class="typ" style="--k:{k}" cx="{464 + k * 20}" cy="450" r="4.5" fill="#fff"/>' for k in range(3)) + '</g>')
    return "".join(g)


SCENES = [s1, s2, s3, s4, s5, s6]
LABELS = ["Brief & planning", "Quotation & procurement", "Quality control", "Packing & labelling", "Delivery & handover", "Aftercare"]


def scenes_html():
    out = []
    for i, f in enumerate(SCENES):
        out.append(f'<svg class="vg" data-k="{i}" viewBox="0 0 640 580" aria-hidden="true" focusable="false">{f()}</svg>')
    return "".join(out)
