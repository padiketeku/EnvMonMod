import weeks as w, re
def strip(s): return re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
L=['[Home](README.md) · [Weekly guide](weeks/README.md) · [Assessments](assessments/README.md)','',
'# ENV306/506 Learning Schedule 2027','',
'Semester 2, 2027: teaching **Monday 19 July – Friday 15 October 2027** (12 teaching weeks), with the semester break **6–10 September 2027**. AT4 (report) is due Friday 22 October 2027; AT4 vivas 25–29 October 2027.','',
'For what to do each week, start with the [Weekly guide](weeks/README.md) (Week 1 to Week 12). Classes run on **Wednesdays, 9:00 am – 1:00 pm Darwin time (ACST)**: a 1-hour lecture (9–10 am), then a 3-hour hands-on laboratory (10 am – 1 pm); times and rooms are in the CDU timetable and Learnline.','',
'## The learning sequence','',
'The course moves from tools to drivers, then to change, sensors and finally models. Each prac uses skills from the one before.','',
'| Stage | Pracs | Weeks | Question it answers |','| --- | --- | --- | --- |',
'| 1 Foundations | 01 | 1–2 | How do I get, process and read satellite images in Earth Engine? |',
'| 2 Vegetation condition and its drivers | 02, 03 | 3–4 | Is the vegetation changing (trends, seasonality), and how do rainfall, drought, heat and water use explain it? |',
'| 3 Pattern and change | 04, 05 | 5–7 | What is where (land cover, landscape pattern), and what changed between dates and over decades? |',
'| 4 Disturbance applications | 06, 07 | 7–8 | How much clearing and fire, and where and when? |',
'| 5 Beyond optical: SAR and lidar | 08, 09, 10, 11 | 9–10, 12 | How do radar and lidar see water, floodplains, cities and canopy structure? |',
'| 6 Modelling and AI | 12, 13 | 11–12 | Where is suitable habitat, and can foundation models do this better or faster? |','',
'## Week by week','',
'| Week | Topic/Lecture | Laboratory and other learning activities | Assessments |','| --- | --- | --- | --- |']
due={3:f'**AT1** proposal due Fri {w.d(w.fri(3),False)}, 11:59 pm',7:'**AT2** oral defence, session 1 (groups 1–3)',8:'**AT2** session 2 (groups 4–6)',
     9:'**AT2** session 3 (groups 7–9)',11:'**AT3** group presentations (groups 1–5)',12:'**AT3** group presentations (groups 6–9)'}
for i in range(1,13):
    x=w.W[i]; lab='; '.join(strip(a).replace('**','') for a,b in x['lab'])
    L.append(f'| [Week {i}](weeks/week{i:02d}.md) Wed {w.d(w.wed(i),False)} | {x["lecture"]} | {lab} | {due.get(i,"")} |')
    if i==7: L.append('| **Semester break** 6–10 Sep (no class Wed 8 Sep) | | | |')
L.append(f'| Week 13 (week of {w.d(w.monday(12)+w.dt.timedelta(7),False)}) | No classes | | **AT4** report due Fri {w.d(w.AT4_DUE,False)}, 11:59 pm |')
L.append(f'| Week 14 (week of {w.d(w.VIVA_FIRST,False)}) | No classes | | **AT4** vivas {w.d(w.VIVA_FIRST,False)} – {w.d(w.VIVA_LAST,False)} (booked slots) |')
L+=['','## Assessment dates','',
'| Task | Description | Weight | ULOs | Due |','| --- | --- | --- | --- | --- |',
f'| AT1 Project proposal report (1000 words ± 10 %) | Individual: question, data, methods, validation and timeline for your tile | 10 % | 1, 5 | Fri {w.d(w.fri(3),False)} 2027, 11:59 pm (Week 3) |',
f'| AT2 Oral defence of project methodology (30 minutes) | Individual: methods and first results, defended in questions | 20 % | 2, 3 | Booked slot, Wed {w.d(w.wed(7),False)}, {w.d(w.wed(8),False)} or {w.d(w.wed(9),False)} 2027 (Weeks 7–9), 9:00 am – 1:00 pm |',
f'| AT3 Group oral presentation of project results (45 minutes per group; secured) | Groups of 2–3: own-tile results, cross-tile comparison and joint recommendation; individual questions | 40 % | 2, 4, 5 | Wed {w.d(w.wed(11),False)} (groups 1–5) or Wed {w.d(w.wed(12),False)} 2027 (groups 6–9) |',
f'| AT4 Scientific report for the final project (3000 words ± 10 %; secured by a viva) | Individual: scientific article on your tile; graded on the report; an ungraded 15-minute viva can cap the mark | 30 % | 1, 2, 3, 5 | Report Fri {w.d(w.AT4_DUE,False)} 2027, 11:59 pm; viva {w.d(w.VIVA_FIRST,False)} – {w.d(w.VIVA_LAST,False)} 2027 |',
'','## Notes for staff','',
'- Week dates follow the CDU Higher Education Semester 2 2027 dates (teaching from 19 Jul; semester break 6–10 Sep; the CDU teaching period ends 29 Oct). This unit\'s classes end in Week 12 (Wed 13 Oct); Week 13 has no classes so students can finish AT4 (due Fri 22 Oct).',
'- Classes run on Wednesdays. No 2027 NT public holiday falls on a teaching Wednesday (Picnic Day is Mon 2 Aug; Darwin Show Day, Darwin region only, is Fri 23 Jul).',
'- Each Wednesday is a 4-hour in-class session, 9:00 am – 1:00 pm Darwin time (ACST): lecture 9–10 am, hands-on laboratory (prac) 10 am – 1 pm.',
'- Planning figure: 25 ENV506 students in 9 project groups (7 of 3, 2 of 2), posted in Learnline by Fri 30 Jul (Week 2).',
'- AT2: one examiner, Wed 9 am – 1 pm in Weeks 7, 8 and 9 (8 slots a day), while the other staff member teaches the lab; the Week 7–9 lectures are recorded. Make-ups Wed 29 Sep (Week 10). Feedback by Fri 1 Oct.',
'- AT3: two examiners, the whole Week 11 class (5 groups; the lecture is recorded) and the Week 12 lab after the guest lecture (4 groups). Prac 12 (Week 11) and Pracs 13 and 09 (Week 12) are self-paced, with recorded walkthroughs and a drop-in session; Article review 3 runs online (Learnline discussion, by Fri 8 Oct).',
'- AT4: graded on the report; 15-minute vivas Mon 25 – Fri 29 Oct (two examiners, about 7.5 h) within the CDU teaching period (ends 29 Oct). Not satisfactory → AT4 capped at 50 % of the awarded mark.',
'- Keep a checkpoint record of each student\'s key values (from AT2 and AT3) for AT4 marking and the viva.',
'- Article reviews (three): Weeks 2 and 8 in the lab; Week 11 online.',
'- Guest lecture: Week 12 lecture slot (Wed 13 Oct), before AT4 is due.',
'- Group posters (Prac 09, 12 and 13), used in the 2026 intensive, are not scheduled in 2027; the poster recipes remain in the prac pages as optional group work.',
'- All four assessments are steps in one project with one scenario (a hypothetical Daly River Catchment monitoring program).','']
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))), 'schedule-2027.md'),'w',encoding='utf-8').write('\n'.join(L))
