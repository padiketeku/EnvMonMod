import os, weeks as w
import os
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'weeks'); os.makedirs(OUT, exist_ok=True)
def nav(i):
    s = '[Home](../README.md) · [Weekly guide](README.md)'
    if i > 1: s += f' · [← Week {i-1}](week{i-1:02d}.md)'
    if i < 12: s += f' · [Week {i+1} →](week{i+1:02d}.md)'
    return s
for i in range(1, 13):
    x = w.W[i]; m = w.monday(i)
    c = w.wed(i)
    L = [nav(i), '', f'# Week {i} · Wednesday {c.day} {c.strftime("%B")} 2027: {x["title"]}', '',
         f'**Theme.** {x["theme"]}', '', '**This week you will:**', ''] + [f'- {t}' for t in x['learn']] + [
         '', '**Before class:**', ''] + [f'- {t}' for t in x['before']] + [
         '', f'**Lecture:** {x["lecture"]}', '', '**Laboratory:**', '', '| Part | Activity | What to do |', '| --- | --- | --- |']
    L += [f'| {k} | {a} | {b} |' for k, (a, b) in enumerate(x['lab'], 1)]
    L += ['', f'**Assessment this week:** {x["due"]}', '']
    if x['note']: L += [f'**Note:** {x["note"]}', '']
    L += ['**End-of-week checklist:**', ''] + [f'- [ ] {t}' for t in x['check']]
    L += ['', '**Get ready for next week:**' if i < 12 else '**After Week 12:**', ''] + [f'- {t}' for t in x['nxt']]
    L += ['', '---', '', nav(i), '']
    open(f'{OUT}/week{i:02d}.md', 'w', encoding='utf-8').write('\n'.join(L))
# index
R = ['[Home](../README.md) · [Schedule](../schedule-2027.md) · [Assessments](../assessments/README.md)', '',
     '# Weekly guide: twelve weeks of ENV306/506 (Semester 2, 2027)', '',
     'Start each week here. Each week page tells you what you will learn, what to read before class, the lecture topic, what to do in the laboratory (with links to the prac activities), what is due, and a checklist to finish the week. The prac pages hold the full instructions and stay available as a reference.', '',
     'Classes run on **Wednesdays, 9:00 am – 1:00 pm Darwin time (ACST)**: a 1-hour lecture (9–10 am), then a 3-hour hands-on laboratory (prac, 10 am – 1 pm). Times and rooms are in the CDU timetable and Learnline.', '',
     '| Week | Class (Wednesday) | Focus | Due or check-in |', '| --- | --- | --- | --- |']
dues = {4: f'AT2 due Fri {w.d(w.fri(4),False)}, 11:59 pm', 6: f'AT1 in class (Wed {w.d(w.wed(6),False)} lab)', 8: f'AT3 due Fri {w.d(w.fri(8),False)}, 11:59 pm',
        9: 'Check-in 1: Group A', 10: 'Check-in 1: Group B', 11: 'Check-in 2: Group A', 12: f'Check-in 2: Group B; confirm AT4 elective by Fri {w.d(w.fri(12),False)}'}
for i in range(1, 13):
    R.append(f'| [Week {i}](week{i:02d}.md) | {w.d(w.wed(i))} | {w.W[i]["title"]} | {dues.get(i, "")} |')
    if i == 7: R.append('| Break | (Wed 8 Sep) | Semester break (6–10 Sep): no classes |  |')
R += ['', f'AT4 is due **Fri {w.d(w.AT4_DUE,False)} 2027, 11:59 pm**, one week after Week 12.', '']
open(f'{OUT}/README.md', 'w', encoding='utf-8').write('\n'.join(R))
print('ok')
