"""Check the selected design changes only presentation relative to PR #3's prior head."""
from pathlib import Path
import re
import sys
before, after = map(Path, sys.argv[1:])
paths = sorted(p.relative_to(before) for p in before.rglob('*.html'))
assert paths == sorted(p.relative_to(after) for p in after.rglob('*.html'))
for path in paths:
    a, b = (before / path).read_text(), (after / path).read_text()
    b = re.sub(r'    <link rel="stylesheet" href="/assets/css/module-play.css">\n', '', b)
    assert a == b, path
for name in ['feed.xml', 'sitemap.xml', 'search.json']:
    a, b = (before / name).read_text(), (after / name).read_text()
    if name == 'feed.xml':
        a, b = [re.sub(r'<lastBuildDate>.*?</lastBuildDate>', 'BUILD_TIME', s) for s in [a,b]]
    if name == 'sitemap.xml':
        a, b = [s.replace(re.search(r'<lastmod>(.*?)</lastmod>', s)[1], 'BUILD_TIME') for s in [a,b]]
    assert a == b, name
for p in (before / 'assets/js').glob('*.js'):
    assert p.read_bytes() == (after / 'assets/js' / p.name).read_bytes(), p
print(f'PASS {len(paths)} HTML routes identical except the new stylesheet; JS, search, RSS, sitemap preserved.')
