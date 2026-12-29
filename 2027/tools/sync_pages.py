"""Refresh the script copies embedded in pracs/*.md ('## Full scripts' section) from scripts/*.js (staff tool).

Usage: python3 tools/sync_pages.py [--check]
Each embedded copy is a <details> block whose summary names the .js file; its line count and code are rewritten.
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, '..')
pat = re.compile(r'(<summary><strong>([\w.-]+\.js)</strong> \()(\d+)( lines\)</summary>\n\n```javascript\n)(.*?)(\n```\n)', re.S)
check = '--check' in sys.argv
changed, missing = [], []
for f in sorted(os.listdir(os.path.join(R, 'pracs'))):
    p = os.path.join(R, 'pracs', f); s = open(p, encoding='utf-8').read()
    def rep(m):
        jp = os.path.join(R, 'scripts', m.group(2))
        if not os.path.exists(jp):
            missing.append(m.group(2)); return m.group(0)
        js = open(jp, encoding='utf-8').read().rstrip()
        out = m.group(1) + str(len(js.split('\n'))) + m.group(4) + js + m.group(6)
        if out != m.group(0): changed.append(m.group(2))
        return out
    s2 = pat.sub(rep, s)
    if s2 != s and not check:
        open(p, 'w', encoding='utf-8').write(s2)
print(('stale: ' if check else 'refreshed: ') + (', '.join(changed) or 'none'))
if missing: print('MISSING scripts referenced by pages: ' + ', '.join(missing))
if check and (changed or missing): sys.exit(1)
