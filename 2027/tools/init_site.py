#!/usr/bin/env python3
"""Create empty 2027 site pages (shell only) from the 2026 site design, then fill them with rebuild_site.py.

Usage: python3 tools/init_site.py <2026-site-dir> <out-dir>      then   python3 tools/rebuild_site.py <out-dir>
The 2026 index.html supplies the <head> styles and the copy-button script. The top navigation becomes the weekly
one, the footer names 2027, and each page gets its own <title> (its first heading). all-in-one.html gets one
<section id="page-NAME"> per page, in the order of rebuild_site.PAGES, with in-page links.
"""
import os, re, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rebuild_site as R

def nav(prefix, allinone=False):
    def h(name): return ('#page-' + name) if allinone else (name + '.html')
    top = [('index', 'Home'), ('weekly-guide', 'Weekly guide')] + [('week%02d' % i, 'Week %d' % i) for i in range(1, 13)] + \
          [('assessments', 'Assessments'), ('schedule-%s' % R.YEAR, 'Schedule')]
    sub = [(R.PAGES[k], ('Extension ' if R.PAGES[k][4] == 'E' else 'Prac ') + R.PAGES[k][4:6]) for k in sorted(R.PAGES) if k.startswith('pracs/')] + \
          [('article-review-notes', 'Article review notes'), ('reading-list', 'Reading'), ('datasets-and-troubleshooting', 'Datasets')]
    a = lambda items: ''.join('<a href="%s">%s</a>' % (h(n), t) for n, t in items)
    return '<nav class="top">%s</nav><nav class="top sub"><span>Reference:</span>%s</nav>' % (a(top), a(sub))

def main():
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    t = open(os.path.join(src, 'index.html'), encoding='utf-8').read()
    head = t[:t.index('<body>')]
    tail = t[t.index('<footer>'):]
    tail = re.sub(r'<footer>.*?</footer>', '<footer>%s Environmental Monitoring and Modelling · Charles Darwin University · Semester 2, %s. '
                  'Scripts are also in the course GitHub repository: <a href="https://github.com/padiketeku/EnvMonMod/tree/main/%s">padiketeku/EnvMonMod</a>.</footer>'
                  % (R.LABEL, R.YEAR, R.PREFIX), tail, flags=re.S)
    for src_md, name in R.PAGES.items():
        md = open(os.path.join(R.ROOT, src_md), encoding='utf-8').read()
        m = re.search(r'^# (.+)$', md, re.M); title = re.sub(r'[`*]|\[([^\]]*)\]\([^)]*\)', r'\1', m.group(1)) if m else name
        h = re.sub(r'<title>[^<]*</title>', '<title>%s · %s</title>' % (html.escape(title, quote=False), R.LABEL), head)
        open(os.path.join(out, name + '.html'), 'w', encoding='utf-8').write(h + '<body>' + nav('') + '\n<div class="wrap">\n' + tail)
    h = re.sub(r'<title>[^<]*</title>', '<title>%s Environmental Monitoring and Modelling %s</title>' % (R.LABEL, R.YEAR), head)
    body = ''.join('<section id="page-%s">\n</section>\n' % n for n in R.PAGES.values())
    open(os.path.join(out, 'all-in-one.html'), 'w', encoding='utf-8').write(h + '<body>' + nav('', True) + '\n<div class="wrap">' + body + tail)
    print('shells:', len(R.PAGES) + 1)

if __name__ == '__main__':
    main()
