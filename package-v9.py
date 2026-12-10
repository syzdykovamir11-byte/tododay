"""Create one portable HTML from local source and its assets."""
from pathlib import Path
import base64
import re

root = Path(__file__).resolve().parent
source = (root / 'index.html').read_text()

def inline_script(match):
    path = root / match.group(1)
    return '<script>' + path.read_text().replace('</script', '<\\/script') + '</script>'

source = re.sub(r'<script\s+src=["\'](?:\./)?(assets/[^"\']+)["\'][^>]*>\s*</script>', inline_script, source)

def inline_font(match):
    path = root / match.group(1)
    encoded = base64.b64encode(path.read_bytes()).decode()
    return 'url("data:font/woff2;base64,' + encoded + '")'

source = re.sub(r'url\(["\']?(?:\./)?(assets/[^)"\']+\.woff2)["\']?\)', inline_font, source)
source = re.sub(r'<link[^>]+href=["\'](?:\./)?assets/[^"\']+\.woff2["\'][^>]*>', '', source)
out = root / 'Tododay redesign v9.html'
source += '\n<!-- Manrope font license\n' + (root / 'assets/Manrope-OFL.txt').read_text().replace('--', '—') + '\n-->\n'
out.write_text(source)
print(out)
print(f'{out.stat().st_size:,} bytes')
