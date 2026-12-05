"""Build the self-contained index.html: inline the fonts and html-to-image into src/template.html."""
import base64, re, pathlib
root = pathlib.Path(__file__).parent
css = (root / 'fonts/bc.css').read_text()
faces = []
for m in re.finditer(r'/\* latin \*/\s*@font-face \{(.*?)\}', css, re.S):
    body = m.group(1)
    w = re.search(r'font-weight: (\d+)', body).group(1)
    fn = re.search(r'url\((.*?)\)', body).group(1).rsplit('/', 1)[1]
    b = base64.b64encode((root / 'fonts' / fn).read_bytes()).decode()
    faces.append("@font-face{font-family:'Barlow Condensed';font-style:normal;font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % (w, b))
lib = (root / 'vendor/html-to-image.js').read_text().replace('</script', '<\\/script')
out = (root / 'src/template.html').read_text().replace('%%FONTS%%', '\n'.join(faces)).replace('%%LIB%%', lib)
(root / 'index.html').write_text(out)
print('index.html', len(out), 'bytes')
