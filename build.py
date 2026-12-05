"""Build the self-contained index.html: inline the fonts and html-to-image into src/template.html."""
import base64, re, pathlib
root = pathlib.Path(__file__).parent
css = (root / 'fonts/fonts.css').read_text()
files = {}
for m in re.finditer(r'/\* latin \*/\s*@font-face \{(.*?)\}', css, re.S):
    body = m.group(1)
    fam = re.search(r"font-family: '([^']+)'", body).group(1)
    w = int(re.search(r'font-weight: (\d+)', body).group(1))
    fn = re.search(r'url\((.*?)\)', body).group(1).rsplit('/', 1)[1]
    files.setdefault((fam, fn), []).append(w)  # variable fonts share one file across weights
faces = []
for (fam, fn), ws in files.items():
    wr = f'{min(ws)} {max(ws)}' if len(ws) > 1 else str(ws[0])
    b = base64.b64encode((root / 'fonts' / fn).read_bytes()).decode()
    faces.append("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, wr, b))
# energy symbols: the glyphs of fonts/TCGEnergy.otf as CSS masks (the font itself is for Resolve)
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from urllib.parse import quote
ef = TTFont(root / 'fonts/TCGEnergy.otf'); gs = ef.getGlyphSet(); masks = []
for t in 'GRWLPFDMC':
    pen = SVGPathPen(gs); gs[t].draw(pen)
    svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 -800 1000 1000'><path transform='scale(1,-1)' d='%s'/></svg>" % pen.getCommands()
    masks.append('.e[data-t=%s]::before{-webkit-mask-image:url("data:image/svg+xml,%s");mask-image:url("data:image/svg+xml,%s")}' % (t, quote(svg), quote(svg)))
faces.append('\n'.join(masks))
lib = (root / 'vendor/html-to-image.js').read_text().replace('</script', '<\\/script')
out = (root / 'src/template.html').read_text().replace('%%FONTS%%', '\n'.join(faces)).replace('%%LIB%%', lib).replace('%%FUSION%%', (root / 'src/fusion.js').read_text().replace('</script', '<\\/script'))
(root / 'index.html').write_text(out)
print('index.html', len(out), 'bytes')
