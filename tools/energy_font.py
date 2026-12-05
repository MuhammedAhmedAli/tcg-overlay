"""Build fonts/TCGEnergy.ttf: the black energy symbols traced from basic energy cards.
Usage: python3 tools/energy_font.py G=card.png R=card.png ... out.ttf
Each glyph fills a 1em circle (ascent 800, descent 200); upper and lower case letters map to the same symbol."""
import sys, math
import numpy as np, potrace
from PIL import Image
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.reverseContourPen import ReverseContourPen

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
cmap = {32: 'space'}; glyphs = {}
for name in order:
    tt = TTGlyphPen(None)
    # TrueType outlines run clockwise: reverse the PostScript-direction contours, cubic -> quadratic
    pen = ReverseContourPen(Cu2QuPen(tt, 1.0))
    if name == '.notdef': pen.moveTo((100, -200)); pen.lineTo((100, 800)); pen.lineTo((900, 800)); pen.lineTo((900, -200)); pen.closePath()
    elif name == 'space': pass
    elif name.upper() == 'C': draw_star(pen)
    elif name.upper() in args: draw_trace(pen, trace(args[name.upper()]))
    glyphs[name] = tt.glyph()
    if len(name) == 1: cmap[ord(name)] = name
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (250 if n == 'space' else 1000, glyphs[n].xMin if hasattr(glyphs[n], 'xMin') else 0) for n in order})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({'familyName': 'TCG Energy', 'styleName': 'Regular', 'uniqueFontIdentifier': 'TCGEnergy-Regular;1.000',
    'fullName': 'TCG Energy Regular', 'psName': 'TCGEnergy-Regular', 'version': 'Version 1.000'})
fb.setupOS2(version=4, usWeightClass=400, usWidthClass=5, fsSelection=0x40, achVendID='NONE', sTypoAscender=800, sTypoDescender=-200, sTypoLineGap=0,
    usWinAscent=800, usWinDescent=200, sxHeight=500, sCapHeight=700, fsType=0, ulUnicodeRange1=1, ulCodePageRange1=1)
from fontTools.misc.timeTools import timestampNow
fb.setupPost(); fb.setupHead(unitsPerEm=1000, fontRevision=1.0, created=timestampNow(), modified=timestampNow())
g = fb.font['glyf']
for n in order:
    g[n].recalcBounds(g); fb.font['hmtx'][n] = (fb.font['hmtx'][n][0], getattr(g[n], 'xMin', 0))
fb.save(out); print('wrote', out)
