"""2027 prac renumbering, applied to the 2026 deck text before the spec edits (see build.py).
Old -> new: Prac 11 (lidar) -> Prac 08, Prac 12 (SDM) -> Prac 09, Prac 09 -> Extension E1, Prac 10 -> Extension E2,
Prac 13 -> Extension E3; activity numbers (11.1 -> 8.2, 12.1 -> 9.1, 9.0 -> E1.0, ...) and script/export names follow."""
import re
NEW = {'09': 'E1', '10': 'E2', '11': '08b', '12': '09', '13': 'E3'}
ACT = {'9': 'E1', '10': 'E2', '11': '8', '12': '9', '13': 'E3'}
SHIFT = {'11': 1}   # lidar activities 11.1-11.3 became 8.2-8.4
NAME = {'09': 'Extension E1', '10': 'Extension E2', '11': 'Prac 08', '12': 'Prac 09', '13': 'Extension E3'}
PAT = re.compile(r'\b(?P<tok>[Pp]rac)(?P<n>09|10|11|12|13)(?=\b|_)|\bPrac (?P<hn>09|10|11|12|13)\b'
                 r'|(?P<act>Activit(?:y|ies) )(?P<a>9|10|11|12|13)\.(?P<b>\d)(?:(?P<dash>–)(?P<a2>9|10|11|12|13)\.(?P<b2>\d))?')

def _r(m):
    if m.group('tok'):
        return m.group('tok') + NEW[m.group('n')]
    if m.group('hn'):
        return NAME[m.group('hn')]
    out = m.group('act') + ACT[m.group('a')] + '.' + str(int(m.group('b')) + SHIFT.get(m.group('a'), 0))
    if m.group('dash'):
        out += '–' + ACT[m.group('a2')] + '.' + str(int(m.group('b2')) + SHIFT.get(m.group('a2'), 0))
    return out

def renum(text):
    return PAT.sub(_r, text)
