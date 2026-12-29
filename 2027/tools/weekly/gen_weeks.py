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
     '| Week | Class (Wednesday) | Focus | Assessment |', '| --- | --- | --- | --- |']
dues = {3: f'AT1 proposal due Fri {w.d(w.fri(3),False)}, 11:59 pm', 7: 'AT2 oral defence, session 1 (groups 1–3)', 8: 'AT2 session 2 (groups 4–6)',
        9: 'AT2 session 3 (groups 7–9)', 11: 'AT3 group presentations (groups 1–5)', 12: 'AT3 group presentations (groups 6–9)'}
for i in range(1, 13):
    R.append(f'| [Week {i}](week{i:02d}.md) | {w.d(w.wed(i))} | {w.W[i]["title"]} | {dues.get(i, "")} |')
    if i == 5: R.append('| Break | (Wed 25 Aug) | Semester break (23–27 Aug): no classes |  |')
R += ['', f'ENV506: AT4 (scientific report) is due **Fri {w.d(w.AT4_DUE,False)} 2027, 11:59 pm**, one week after Week 12, in the CDU exam period; the 15-minute AT4 vivas run {w.d(w.VIVA_FIRST,False)} – {w.d(w.VIVA_LAST,False)}. Details: [assessments](../assessments/README.md).', '']
open(f'{OUT}/README.md', 'w', encoding='utf-8').write('\n'.join(R))
print('ok')
