#!/usr/bin/env python3
"""Build the Blackboard Ultra paste-ready package from the 2026/ markdown.

Usage: python3 tools/build_ultra.py <out_dir> <old_ultra_dir>

<old_ultra_dir> is the previous package (ENV306-506_2026_Ultra/). It supplies HOW-TO-PASTE-INTO-ULTRA.txt and the
hand-written plain-text versions of the ```math formulas (<p class="formula">), matched by their LaTeX. A formula
with no previous plain-text version is kept as a code block and reported.
Conventions: one document per day (the day plan, then that day's prac pages, headings shifted down one level);
links to course pages become text with the Ultra module named; links to scripts name the .txt file in the module;
the "Full scripts" section points to the .txt files; Python/R/QGIS links go to GitHub.
"""
import html, os, re, shutil, subprocess, sys, posixpath

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GH = 'https://github.com/padiketeku/EnvMonMod/{kind}/main/2026/{path}'
STYLE = ('<style>body{font:16px/1.55 Arial,Helvetica,sans-serif;color:#1d2733;max-width:900px;margin:0 auto;padding:20px}'
         'table{border-collapse:collapse;margin:10px 0}th,td{border:1px solid #999;padding:5px 8px;vertical-align:top;text-align:left}'
         'th{background:#dce6f1}pre{background:#f4f6f8;border:1px solid #ccd;padding:10px;white-space:pre-wrap;font:13px/1.4 Consolas,monospace}'
         'code{font-family:Consolas,monospace}blockquote{border-left:4px solid #1f4e79;background:#eef3f8;margin:12px 0;padding:6px 14px}'
         'h1,h2,h3{color:#1f4e79}p.formula{font-size:17px;background:#f7f7f2;border:1px solid #ddd;padding:8px 12px}</style>')
DAY_PRACS = {1: ['01'], 2: ['02', '03'], 3: ['04'], 4: ['05'], 5: ['06', '07'], 6: ['08', '09'], 7: ['10', '11'],
             8: ['12'], 9: ['13'], 10: []}
PRAC_FILES = {f[4:6]: 'pracs/' + f for f in os.listdir(os.path.join(ROOT, 'pracs')) if f.startswith('prac')}
PRAC_DAY = {p: d for d, ps in DAY_PRACS.items() for p in ps}
SCRIPTS = sorted(f for f in os.listdir(os.path.join(ROOT, 'scripts')) if f.endswith('.js'))
SCRIPT_DAY = {s: (1 if s.startswith('prac00') else PRAC_DAY[s[4:6]]) for s in SCRIPTS}
REF = {'reference/article-review-notes.md': 'Article review notes', 'reference/reading-list.md': 'Reading list',
       'reference/datasets-and-troubleshooting.md': 'Datasets and troubleshooting'}
MISSING_FORMULAS = []


def link(src, text, url, day, pracs_here):
    if re.match(r'^[a-z]+:', url):
        return '[%s](%s)' % (text, url)
    if url.startswith('#'):
        return text
    path, _, frag = url.partition('#')
    t = posixpath.normpath(posixpath.join(posixpath.dirname(src), path))
    if t.startswith('pracs/'):
        p = os.path.basename(t)[4:6]
        return text + (' (below)' if p in pracs_here else ' (Day %d module)' % PRAC_DAY[p])
    if t.startswith('days/day'):
        return text + ' (Day %d module)' % int(os.path.basename(t)[3:5])
    if t == 'days/README.md':
        return text
    if t == 'schedule-2026.md':
        return text + ' (Start here module: Schedule)'
    if t == 'README.md':
        return text + ' (Start here module: Welcome and course overview)'
    if t.startswith('assessments/'):
        return text + ' (Assessments module)'
    if t in REF:
        return text + ' (Reference module: %s)' % REF[t]
    if t.startswith('scripts/') and t.endswith('.js'):
        s = os.path.basename(t)
        return text + (' (script file in this module)' if SCRIPT_DAY[s] == day else ' (Day %d module)' % SCRIPT_DAY[s])
    if t == 'scripts':
        return text + ' (the script files in each Day module)'
    kind = 'tree' if os.path.isdir(os.path.join(ROOT, t)) else 'blob'
    return '[%s](%s)' % (text, GH.format(kind=kind, path=t) + ('#' + frag if frag else ''))


def prep(src, day=None, pracs_here=(), formulas=None):
    md = open(os.path.join(ROOT, src), encoding='utf-8').read()
    lines = md.strip('\n').split('\n')
    if lines[0].startswith('[Home]'):
        lines = lines[1:]
    if lines[-1].startswith('[Home]'):
        lines = lines[:-1]
    md = '\n'.join(lines).strip('\n') + '\n'
    scripts = []
    if '\n## Full scripts' in md:
        tail = md[md.index('\n## Full scripts'):]
        scripts = re.findall(r'<summary><strong>([^<]+\.js)</strong>', tail)
        md = md[:md.index('\n## Full scripts')] + (
            '\n## Full scripts\n\nThe complete scripts for this prac are files in this module: %s. Open a file, select all, '
            'copy, and paste it into a new script in the Earth Engine Code Editor, then **Save as** in your Owner '
            'repository.\n' % ', '.join('`%s`' % s.replace('.js', '.txt') for s in scripts))

    def mathblock(m):
        key = m.group(1).strip()
        if formulas is not None and key in formulas:
            return '\n```{=html}\n' + formulas[key] + '\n```\n'
        MISSING_FORMULAS.append((src, key))
        return '\n```\n' + key + '\n```\n'
    md = re.sub(r'```math\n(.*?)\n```', mathblock, md, flags=re.S)
    md = re.sub(r'\[((?:`[^`]*`|[^\]\[])*)\]\(([^)\s]+)\)', lambda m: link(src, m.group(1), m.group(2), day, pracs_here), md)
    return md


def pandoc(md, shift=0):
    args = ['pandoc', '-f', 'gfm+raw_attribute', '-t', 'html5', '--wrap=none', '--no-highlight']
    if shift:
        args.append('--shift-heading-level-by=%d' % shift)
    out = subprocess.run(args, input=md, capture_output=True, text=True, check=True).stdout
    return out.replace('<input type="checkbox" />', '☐')   # Ultra drops form inputs


def page(title, body):
    return ('<!DOCTYPE html>\n<html lang="en-AU"><head><meta charset="utf-8"><title>%s</title>%s</head><body>\n%s\n</body></html>\n'
            % (html.escape(title, quote=False), STYLE, body))


def h1(md):
    m = re.search(r'^# (.+)$', md, re.M)
    return re.sub(r'[`*]', '', m.group(1)) if m else ''


def old_formulas(old):
    """LaTeX -> plain-text formula HTML, pairing the previous package's <p class="formula"> blocks in order with the
    ```math blocks of the markdown at the commit the previous package was built from (git show <rev>:path)."""
    rev = os.environ.get('ULTRA_OLD_REV', 'origin/main')
    out = {}
    for d in range(1, 11):
        fn = os.path.join(old, 'Day%02d' % d, 'Day%02d_document.html' % d)
        olds = re.findall(r'<p class="formula">.*?</p>', open(fn, encoding='utf-8').read(), re.S)
        srcs = ['days/day%02d.md' % d] + [PRAC_FILES[p] for p in DAY_PRACS[d]]
        maths = []
        for s in srcs:
            md = subprocess.run(['git', 'show', '%s:2026/%s' % (rev, s)], cwd=ROOT, capture_output=True, text=True).stdout
            md = md.split('\n## Full scripts')[0]
            maths += [m.strip() for m in re.findall(r'```math\n(.*?)\n```', md, re.S)]
        if len(maths) != len(olds):
            print('Day%02d: %d math blocks vs %d old formulas: not paired' % (d, len(maths), len(olds)))
            continue
        out.update(zip(maths, olds))
    return out


def main():
    out, old = sys.argv[1], sys.argv[2]
    formulas = old_formulas(old)
    if os.path.exists(out):
        shutil.rmtree(out)
    os.makedirs(out)
    shutil.copy(os.path.join(old, 'HOW-TO-PASTE-INTO-ULTRA.txt'), out)
    singles = [('00_Start_here', '01_Welcome_and_course_overview.html', 'README.md'),
               ('00_Start_here', '02_Daily_guide.html', 'days/README.md'),
               ('00_Start_here', '03_Schedule.html', 'schedule-2026.md'),
               ('Assessments', 'Assessment_details.html', 'assessments/README.md'),
               ('Reference', '01_Article_review_notes.html', 'reference/article-review-notes.md'),
               ('Reference', '02_Reading_list.html', 'reference/reading-list.md'),
               ('Reference', '03_Datasets_and_troubleshooting.html', 'reference/datasets-and-troubleshooting.md')]
    for folder, name, src in singles:
        os.makedirs(os.path.join(out, folder), exist_ok=True)
        md = prep(src, formulas=formulas)
        open(os.path.join(out, folder, name), 'w', encoding='utf-8').write(page(re.sub(r'^\d+_', '', name[:-5]).replace('_', ' '), pandoc(md)))
    for d, pracs in DAY_PRACS.items():
        folder = os.path.join(out, 'Day%02d' % d)
        os.makedirs(folder)
        dmd = prep('days/day%02d.md' % d, d, pracs, formulas)
        body = pandoc(dmd)
        for p in pracs:
            body += '<hr />\n'
            if p == '08' and d == 6:
                body += '<blockquote>\n<p>Prac 08 runs across two days: Activities 8.1–8.2 on Day 6 and Activity 8.3 on Day 7.</p>\n</blockquote>\n'
            body += pandoc(prep(PRAC_FILES[p], d, pracs, formulas), shift=1)
        open(os.path.join(folder, 'Day%02d_document.html' % d), 'w', encoding='utf-8').write(page(h1(dmd), body))
        for s in SCRIPTS:
            if SCRIPT_DAY[s] == d:
                shutil.copy(os.path.join(ROOT, 'scripts', s), os.path.join(folder, s.replace('.js', '.txt')))
    print('formulas paired from the previous package:', len(formulas))
    for src, key in MISSING_FORMULAS:
        print('NO plain-text formula (kept as code):', src, key[:70])


if __name__ == '__main__':
    main()
