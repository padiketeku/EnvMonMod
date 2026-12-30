"""Insert or refresh the shared MY ALLOCATION block in every prac script (staff tool).

Usage: python3 tools/sync_allocation.py [--check]
The block source is tools/allocation_block.js. It goes right after each script's header comment (the line '****/').
prac00 keeps its own allocator and is skipped. --check only reports scripts whose block differs from the source.
"""
import os, sys, re
HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPTS = os.path.join(HERE, '..', 'scripts')
BLOCK = open(os.path.join(HERE, 'allocation_block.js'), encoding='utf-8').read().rstrip('\n') + '\n'
START = '// ===================== MY ALLOCATION'
END = '// ===================== END MY ALLOCATION =====================\n'
check = '--check' in sys.argv
bad = []
for f in sorted(os.listdir(SCRIPTS)):
    if not f.endswith('.js') or f.startswith('prac00'):
        continue
    p = os.path.join(SCRIPTS, f); s = open(p, encoding='utf-8').read()
    if START in s:
        a = s.index(START); b = s.index(END, a) + len(END)
        new = s[:a] + BLOCK + s[b:]
    else:
        m = re.search(r'^ ?\*{4}/\s*\n', s, re.M)
        if not m:
            raise SystemExit('no header terminator in ' + f)
        new = s[:m.end()] + '\n' + BLOCK + s[m.end():]
    if new != s:
        bad.append(f)
        if not check:
            open(p, 'w', encoding='utf-8').write(new)
print(('differs: ' if check else 'updated: ') + (', '.join(bad) or 'none'))
if check and bad:
    sys.exit(1)
