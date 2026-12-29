import weeks as w, re
def strip(s): return re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
L=['[Home](README.md) · [Weekly guide](weeks/README.md) · [Assessments](assessments/README.md)','',
'# ENV306/506 Learning Schedule 2027','',
'Semester 2, 2027: teaching **Monday 19 July – Friday 15 October 2027** (12 teaching weeks), with the semester break **23–27 August 2027** (between Weeks 5 and 6). ENV506: the AT4 report is due Friday 22 October 2027 and the AT4 vivas run 25–29 October 2027, in the CDU revision and exam period (18–29 October).','',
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
    if i==5: L.append('| **Semester break** 23–27 Aug (no class Wed 25 Aug) | | | |')
L.append(f'| Revision and exams (week of {w.d(w.monday(12)+w.dt.timedelta(7),False)}) | No classes | | **AT4** report due Fri {w.d(w.AT4_DUE,False)}, 11:59 pm |')
L.append(f'| Exam period (week of {w.d(w.VIVA_FIRST,False)}) | No classes | | **AT4** vivas {w.d(w.VIVA_FIRST,False)} – {w.d(w.VIVA_LAST,False)} (15-minute booked slots) |')
L+=['','## Assessment dates (ENV506)','',
'| Task | Description | Weight | ULOs | Due |','| --- | --- | --- | --- | --- |',
f'| AT1 Project proposal report (1000 words ± 10 %) | Individual: question, data, methods, validation and timeline for your tile | 10 % | 1, 5 | Fri {w.d(w.fri(3),False)} 2027, 11:59 pm (Week 3) |',
f'| AT2 Oral defence of project methodology (15 minutes: 10 presenting, 5 questions) | Individual: methods and first results, defended in questions | 20 % | 2, 3 | Booked slot, Wed {w.d(w.wed(7),False)}, {w.d(w.wed(8),False)} or {w.d(w.wed(9),False)} 2027 (Weeks 7–9), between 10:00 am and 1:00 pm |',
f'| AT3 Group oral presentation of project results (45 minutes per group; secured) | Groups of 2–3: own-tile results, cross-tile comparison and joint recommendation; individual questions | 40 % | 2, 4, 5 | Wed {w.d(w.wed(11),False)} (groups 1–5) or Wed {w.d(w.wed(12),False)} 2027 (groups 6–9) |',
f'| AT4 Scientific report for the final project (3000 words ± 10 %; secured by a viva) | Individual: scientific article on your tile; graded on the report; an ungraded 15-minute viva (if not satisfactory, the AT4 mark is halved) | 30 % | 1, 2, 3, 5 | Report Fri {w.d(w.AT4_DUE,False)} 2027, 11:59 pm; viva (exam period) {w.d(w.VIVA_FIRST,False)} – {w.d(w.VIVA_LAST,False)} 2027 |',
'','## Notes for staff','',
'- Week dates follow the CDU Higher Education Semester 2 2027 dates (www.cdu.edu.au/current-students/important-dates): teaching Mon 19 Jul – Fri 15 Oct; census Wed 11 Aug; semester break 23–27 Aug; revision 18–19 Oct; exams 20–29 Oct; grades released Fri 12 Nov. Classes end in Week 12 (Wed 13 Oct). The AT4 report (Fri 22 Oct) and vivas (25–29 Oct) fall in the exam period: avoid viva slots that clash with a student\'s exams. Final date to enrol is Fri 30 Jul: place late enrolments in a group by then.',
'- Classes run on Wednesdays. No 2027 NT public holiday falls on a teaching Wednesday (Picnic Day is Mon 2 Aug; Darwin Show Day, Darwin region only, is Fri 23 Jul).',
'- Each Wednesday is a 4-hour in-class session, 9:00 am – 1:00 pm Darwin time (ACST): lecture 9–10 am, hands-on laboratory (prac) 10 am – 1 pm.',
'- Planning figure: 25 ENV506 students in 9 project groups (7 of 3, 2 of 2), posted in Learnline by Fri 30 Jul (Week 2).',
'- AT2: 15-minute defences (10 min presenting, 5 min questions), one examiner, in a separate room during the lab (10 am – 1 pm) in Weeks 7, 8 and 9, while the other staff member teaches the lab; the lectures run as usual. 8–9 students a session (put the two groups of 2 in different sessions); nine defences with 5-minute changeovers fill the 3-hour lab. Make-ups Wed 29 Sep (Week 10). Feedback by Fri 1 Oct.',
'- AT3: two examiners. Week 11: the whole class, 9:00 am – 1:00 pm (5 groups × 45 min = 3 h 45 min; the lecture is recorded). Week 12: 9:50 am – 1:00 pm after a 45-minute guest lecture (4 groups × 45 min = 3 h, leaving 10 min for changeovers): tell the guest speaker the 9:45 finish. Prac 12 (Week 11) and Pracs 13 and 09 (Week 12) are self-paced, with recorded walkthroughs and a drop-in session; Article review 3 runs online (Learnline discussion, by Fri 8 Oct).',
'- AT4: graded on the report; 15-minute vivas Mon 25 – Fri 29 Oct (exam period), one examiner per viva (two examiners running separate slots; about 7.5 h in all with changeovers). Not satisfactory → the AT4 mark is halved (e.g. 80 → 40).',
'- Keep a checkpoint record of each student\'s key values (from AT2 and AT3) for AT4 marking and the viva.',
'- Article reviews (three): Weeks 2 and 8 in the lab; Week 11 online.',
'- Guest lecture: Week 12 lecture slot (Wed 13 Oct), before AT4 is due.',
'- Group posters (Prac 09, 12 and 13), used in the 2026 intensive, are not scheduled in 2027; the poster recipes remain in the prac pages as optional group work.',
'- All four assessments are steps in one project with one scenario (a hypothetical Daly River Catchment monitoring program).','']
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))), 'schedule-2027.md'),'w',encoding='utf-8').write('\n'.join(L))
