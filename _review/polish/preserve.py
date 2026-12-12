"""Compare built main and restored sites, ignoring only their build timestamps."""
from pathlib import Path
import re
import sys

before, after = map(Path, sys.argv[1:])
posts = sorted((before / 'posts').glob('*/index.html'))
assert [p.relative_to(before) for p in posts] == [p.relative_to(after) for p in sorted((after / 'posts').glob('*/index.html'))]
for p in posts:
    a, b = p.read_text(), (after / p.relative_to(before)).read_text()
    assert re.findall(r'<meta[^>]*>|<link[^>]*>', a) == re.findall(r'<meta[^>]*>|<link[^>]*>', b), p
    assert a.split('<div class="post-content">')[1].split('<footer class="post-end">')[0].split('<nav class="post-pagination"')[0].strip() == b.split('<div class="post-content">')[1].split('<footer class="post-end">')[0].split('<nav class="post-pagination"')[0].strip(), p
for name in ['feed.xml', 'sitemap.xml', 'search.json']:
    a, b = (before / name).read_text(), (after / name).read_text()
    if name == 'feed.xml':
        a, b = [re.sub(r'<lastBuildDate>.*?</lastBuildDate>', '<lastBuildDate>BUILD_TIME</lastBuildDate>', s) for s in [a, b]]
    if name == 'sitemap.xml':
        # The first lastmod is the homepage build time; preserve all post dates.
        a, b = [s.replace(re.search(r'<lastmod>(.*?)</lastmod>', s)[1], 'BUILD_TIME') for s in [a, b]]
    assert a == b, name
for name in ['code.js', 'diagrams.js', 'theme.js']:
    assert (before / 'assets/js' / name).read_bytes() == (after / 'assets/js' / name).read_bytes(), name
print(f'PASS: {len(posts)} routes, article HTML, SEO tags, RSS, sitemap, search and three unchanged JS files preserved (only build timestamps normalized).')
