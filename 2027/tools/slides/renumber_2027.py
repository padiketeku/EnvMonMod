"""2027 prac renumbering, applied to the 2026 deck text before the spec edits (see build.py).
Old -> new: Prac 11 -> Prac 09, Prac 12 -> Prac 10, Prac 09 -> Extension E1, Prac 10 -> Extension E2, Prac 13 -> Extension E3;
activity numbers (11.3 -> 9.3, 9.0 -> E1.0, ...) and script/export names follow."""
import re
NEW = {'09': 'E1', '10': 'E2', '11': '09', '12': '10', '13': 'E3'}
ACT = {'9': 'E1', '10': 'E2', '11': '9', '12': '10', '13': 'E3'}
NAME = {'09': 'Extension E1', '10': 'Extension E2', '11': 'Prac 09', '12': 'Prac 10', '13': 'Extension E3'}
PAT = re.compile(r'\b(?P<tok>[Pp]rac)(?P<n>09|10|11|12|13)(?=\b|_)|\bPrac (?P<hn>09|10|11|12|13)\b'
                 r'|(?P<act>Activit(?:y|ies) )(?P<a>9|10|11|12|13)\.(?P<b>\d)(?:(?P<dash>–)(?P<a2>9|10|11|12|13)\.(?P<b2>\d))?')

def _r(m):
    if m.group('tok'):
        return m.group('tok') + NEW[m.group('n')]
    if m.group('hn'):
        return NAME[m.group('hn')]
    out = m.group('act') + ACT[m.group('a')] + '.' + m.group('b')
    if m.group('dash'):
        out += '–' + ACT[m.group('a2')] + '.' + m.group('b2')
    return out

def renum(text):
    return PAT.sub(_r, text)
