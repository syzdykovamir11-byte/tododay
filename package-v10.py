"""Sync the editable CSS/JS copies into index.html, then build one portable offline HTML.

motion-v9.css, widgets-v9.css, motion-v10.css and motion-v10.js are the sources of the
inline blocks with the same id in index.html. Edit them, run this script, commit both.
"""
from pathlib import Path
import base64
import re

root = Path(__file__).resolve().parent
index = root / 'index.html'
source = index.read_text()

BLOCKS = [
    ('style', 'motion-v9', 'motion-v9.css'),
    ('style', 'widgets-v9', 'widgets-v9.css'),
    ('style', 'motion-v10', 'motion-v10.css'),
    ('script', 'motion-v10-js', 'motion-v10.js'),
]
for tag, block_id, name in BLOCKS:
    body = (root / name).read_text().strip('\n')
    if tag == 'script':
        body = body.replace('</script', '<\\/script')
    pattern = re.compile(r'(<%s id="%s">)(.*?)(</%s>)' % (tag, block_id, tag), re.S)
    if not pattern.search(source):
        raise SystemExit(f'block <{tag} id="{block_id}"> not found in index.html')
    source = pattern.sub(lambda m: m.group(1) + body + m.group(3), source, count=1)
index.write_text(source)
print('synced', ', '.join(name for _, _, name in BLOCKS), '->', index.name, f'({index.stat().st_size:,} bytes)')


def inline_script(match):
    path = root / match.group(1)
    return '<script>' + path.read_text().replace('</script', '<\\/script') + '</script>'


bundle = re.sub(r'<script\s+src=["\'](?:\./)?(assets/[^"\']+)["\'][^>]*>\s*</script>', inline_script, source)


def inline_font(match):
    encoded = base64.b64encode((root / match.group(1)).read_bytes()).decode()
    return 'url("data:font/woff2;base64,' + encoded + '")'


bundle = re.sub(r'url\(["\']?(?:\./)?(assets/[^)"\']+\.woff2)["\']?\)', inline_font, bundle)
bundle = re.sub(r'<link[^>]+href=["\'](?:\./)?assets/[^"\']+\.woff2["\'][^>]*>', '', bundle)
assert 'src="assets/' not in bundle and 'url(assets/' not in bundle, 'unresolved local asset'
bundle += '\n<!-- Manrope font license\n' + (root / 'assets/Manrope-OFL.txt').read_text().replace('--', '—') + '\n-->\n'
out = root / 'Tododay redesign v10.html'
out.write_text(bundle)
print(out.name, f'{out.stat().st_size:,} bytes')
