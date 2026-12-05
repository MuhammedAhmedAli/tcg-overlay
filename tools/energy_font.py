"""Build fonts/TCGEnergy.otf: the black energy symbols traced from basic energy cards.
Usage: python3 tools/energy_font.py G=card.png R=card.png ... out.otf
Each glyph fills a 1em circle (ascent 800, descent 200); upper and lower case letters map to the same symbol."""
import sys, math
import numpy as np, potrace
from PIL import Image
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen

CX, CY, D = 186, 186, 330          # orb centre and diameter in the 180,355 crop of a 736x1024 card
def fx(x): return round((x - CX) / D * 1000 + 500)
def fy(y): return round(300 - (y - CY) / D * 1000)

def trace(path):
    a = np.asarray(Image.open(path).convert('RGB').crop((180, 355, 552, 728))).astype(int)
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    m = (a.max(axis=2) < 70) & ((xx - CX) ** 2 + (yy - CY) ** 2 < 165 ** 2)
    return potrace.Bitmap(~m).trace(turdsize=20, alphamax=1.0, opticurve=True, opttolerance=0.2)

def draw_trace(pen, plist):
    for curve in plist:
        s = curve.start_point; pen.moveTo((fx(s.x), fy(s.y)))
        for seg in curve.segments:
            if seg.is_corner:
                pen.lineTo((fx(seg.c.x), fy(seg.c.y))); pen.lineTo((fx(seg.end_point.x), fy(seg.end_point.y)))
            else:
                pen.curveTo((fx(seg.c1.x), fy(seg.c1.y)), (fx(seg.c2.x), fy(seg.c2.y)), (fx(seg.end_point.x), fy(seg.end_point.y)))
        pen.closePath()

def draw_star(pen):  # colorless: slim six-pointed star
    R, r = 330, 140
    pts = [((R if i % 2 == 0 else r) * math.sin(i * math.pi / 6), (R if i % 2 == 0 else r) * math.cos(i * math.pi / 6)) for i in range(12)]
    pen.moveTo((round(500 + pts[0][0]), round(300 + pts[0][1])))
    for x, y in pts[1:]: pen.lineTo((round(500 + x), round(300 + y)))
    pen.closePath()

args = dict(a.split('=', 1) for a in sys.argv[1:-1]); out = sys.argv[-1]
order = ['.notdef', 'space'] + [c for t in 'GRWLPFDMC' for c in (t, t.lower())]
cmap = {32: 'space'}; strings = {}
for name in order:
    pen = T2CharStringPen(1000, None)
    if name in ('.notdef', 'space'): pass
    elif name.upper() == 'C': draw_star(pen)
    elif name.upper() in args: draw_trace(pen, trace(args[name.upper()]))
    strings[name] = pen.getCharString()
    if len(name) == 1: cmap[ord(name)] = name
fb = FontBuilder(1000, isTTF=False)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap)
fb.setupCFF('TCGEnergy-Regular', {'FullName': 'TCG Energy'}, strings, {})
fb.setupHorizontalMetrics({n: (1000 if n != 'space' else 250, 0) for n in order})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({'familyName': 'TCG Energy', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, sTypoLineGap=0, usWinAscent=800, usWinDescent=200, fsType=0)
fb.setupPost(); fb.save(out); print('wrote', out)
