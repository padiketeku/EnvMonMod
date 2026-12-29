#!/usr/bin/env python3
"""Rebuild a GitHub Pages site from this year's markdown (2027/: weekly guides in weeks/).

Usage:  python3 tools/rebuild_site.py <path-to-gh-pages-checkout> [--check-unchanged PAGE.html]

Each existing page keeps its own shell (everything up to and including <div class="wrap"> and everything from
<footer>), so styles, navigation bars and the copy-button script are untouched. Only the body is regenerated with
pandoc (gfm + tex_math_dollars, MathML). all-in-one.html is rebuilt section by section (<section id="page-NAME">).
Relative links are rewritten: .md pages -> NAME.html (or #page-NAME in all-in-one); other repo files -> GitHub.
"""
import os, re, subprocess, sys, posixpath

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))          # .../2026
YEAR = os.path.basename(ROOT)                                                 # '2027'
GH = 'https://github.com/padiketeku/EnvMonMod/{kind}/main/' + YEAR + '/{path}'

PAGES = {'README.md': 'index', 'weeks/README.md': 'weekly-guide', 'schedule-%s.md' % YEAR: 'schedule-%s' % YEAR,
         'assessments/README.md': 'assessments', 'alternatives/README.md': 'alternatives',
         'alternatives/qgis/README.md': 'qgis'}
for d in ('weeks', 'pracs', 'reference'):
    for f in sorted(os.listdir(os.path.join(ROOT, d))):
        if f.endswith('.md') and f != 'README.md':
            PAGES[d + '/' + f] = f[:-3]


def rewrite(src_rel, url, allinone):
    if re.match(r'^[a-z]+:', url) or url.startswith('#') or url.startswith('//'):
        return url
    path, _, frag = url.partition('#')
    target = posixpath.normpath(posixpath.join(posixpath.dirname(src_rel), path)) if path else src_rel
    if target in PAGES:
        name = PAGES[target]
        if allinone:
            return '#' + (frag if frag else 'page-' + name)
        return name + '.html' + ('#' + frag if frag else '')
    if target.startswith('..'):
        return url
    kind = 'tree' if os.path.isdir(os.path.join(ROOT, target)) else 'blob'
    return GH.format(kind=kind, path=target) + ('#' + frag if frag else '')


def render(src_rel, allinone=False):
    md = open(os.path.join(ROOT, src_rel), encoding='utf-8').read()
    lines = md.split('\n')
    if lines and lines[0].startswith('[Home]'):          # breadcrumb line lives in the page shell (nav.sub)
        md = '\n'.join(lines[1:]).lstrip('\n')
    lines = md.rstrip('\n').split('\n')
    if lines and lines[-1].startswith('[Home]'):         # bottom breadcrumb: the shell already has navigation
        md = '\n'.join(lines[:-1]) + '\n'
    html = subprocess.run(['pandoc', '-f', 'gfm+tex_math_dollars', '-t', 'html5', '--mathml', '--wrap=none'],
                          input=md, capture_output=True, text=True, check=True).stdout
    return re.sub(r'(href|src)="([^"]*)"', lambda m: '%s="%s"' % (m.group(1), rewrite(src_rel, m.group(2), allinone)), html)


def main():
    out = sys.argv[1]
    changed = []
    for src, name in PAGES.items():
        fn = os.path.join(out, name + '.html')
        if not os.path.exists(fn):
            print('no existing page (skipped, needs a shell):', fn); continue
        old = open(fn, encoding='utf-8').read()
        a = old.index('<div class="wrap">') + len('<div class="wrap">')
        b = old.index('<footer>')
        new = old[:a] + '\n' + render(src) + old[b:]
        if new != old:
            open(fn, 'w', encoding='utf-8').write(new); changed.append(name)
    fn = os.path.join(out, 'all-in-one.html')
    s = open(fn, encoding='utf-8').read()
    for src, name in PAGES.items():
        tag = '<section id="page-%s">' % name
        i = s.find(tag)
        if i < 0:
            print('all-in-one: no section for', name); continue
        j = s.index('</section>', i)
        s = s[:i + len(tag)] + '\n' + render(src, allinone=True) + s[j:]
    open(fn, 'w', encoding='utf-8').write(s)
    print('pages rewritten:', len(changed), ', '.join(changed))


if __name__ == '__main__':
    main()
