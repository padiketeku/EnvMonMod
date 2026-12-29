import weeks as w, re
def strip(s): return re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
L=['[Home](README.md) · [Weekly guide](weeks/README.md) · [Assessments](assessments/README.md)','',
'# ENV306/506 Learning Schedule 2027','',
'Semester 2, 2027: teaching **Monday 19 July – Friday 15 October 2027** (12 teaching weeks), with the semester break **6–10 September 2027**. AT4 is due Friday 22 October 2027.','',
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
due={4:f'**AT2** due Fri {w.d(w.fri(4),False)}, 11:59 pm',6:f'**AT1** in class, Wed {w.d(w.wed(6),False)} (12–1 pm, last hour of the lab)',8:f'**AT3** due Fri {w.d(w.fri(8),False)}, 11:59 pm',
     9:'AT4 check-in 1, Group A',10:'AT4 check-in 1, Group B',11:'AT4 check-in 2, Group A',12:f'AT4 check-in 2, Group B; confirm AT4 elective by Fri {w.d(w.fri(12),False)}'}
for i in range(1,13):
    x=w.W[i]; lab='; '.join(strip(a).replace('**','') for a,b in x['lab'])
    L.append(f'| [Week {i}](weeks/week{i:02d}.md) Wed {w.d(w.wed(i),False)} | {x["lecture"]} | {lab} | {due.get(i,"")} |')
    if i==7: L.append('| **Semester break** 6–10 Sep (no class Wed 8 Sep) | | | |')
L.append(f'| Week 13 (week of {w.d(w.monday(12)+w.dt.timedelta(7),False)}) | No classes | | **AT4** due Fri {w.d(w.AT4_DUE,False)}, 11:59 pm |')
L+=['','## Assessment dates','',
'| Task | Weight | Linked pracs | Due |','| --- | --- | --- | --- |',
f'| AT1 Critical assessment: short answers on land cover change (ENV306 400–500 words; ENV506 500–700 words) | 10 % | 04, 05 | In class, last hour of the Week 6 lab (12–1 pm), Wed {w.d(w.wed(6),False)} 2027 |',
f'| AT2 Project proposal: the plan for your AT4 (ENV306 700 words ± 10 %; ENV506 1000 words ± 10 %) | 10 % | 01, plus the AT4 design | Fri {w.d(w.fri(4),False)} 2027, 11:59 pm (Week 4) |',
f'| AT3 Magazine article: vegetation condition and climate drivers (ENV306 700–1000 words; ENV506 1000–1500 words) | 30 % | 02, 03 | Fri {w.d(w.fri(8),False)} 2027, 11:59 pm (Week 8) |',
f'| AT4 Integrated landscape assessment: scientific article (ENV306 2000 words ± 10 %; ENV506 3000 words ± 10 %) + two ungraded check-ins (ENV306 4 min; ENV506 5 min; 50 % cap if the student cannot explain their work) | 50 % | All (core 02–08 and 11; one elective from 09, 10, 12 or 13) | Article Fri {w.d(w.AT4_DUE,False)} 2027, 11:59 pm; check-ins in the Week 9–12 labs |',
'','## Notes for staff','',
'- Week dates follow the CDU Higher Education Semester 2 2027 dates (teaching from 19 Jul; semester break 6–10 Sep; the CDU teaching period ends 29 Oct). This unit\'s classes end in Week 12 (Wed 13 Oct); Week 13 has no classes so students can finish AT4 (due Fri 22 Oct).',
'- Classes run on Wednesdays. No 2027 NT public holiday falls on a teaching Wednesday (Picnic Day is Mon 2 Aug; Darwin Show Day, Darwin region only, is Fri 23 Jul).',
'- Each Wednesday is a 4-hour in-class session, 9:00 am – 1:00 pm Darwin time (ACST): lecture 9–10 am, hands-on laboratory (prac) 10 am – 1 pm. In Week 6, AT1 takes the last hour of the laboratory (12–1 pm).',
'- AT1 follows its prac in the same lab: the matrix is made in the first part of the Week 6 lab and the supervised answers in its last hour. Students who choose to train Prac 05a on their own polygons must show a tutor that it runs in the Week 5 lab.',
'- AT4 check-ins: split the class into Groups A and B (balance size and ENV306/ENV506 numbers) and post the groups in Learnline by Fri 3 Sep (Week 7). One examiner checks one group (about 15 students × 4–5 min) during the lab while the other group works on the prac. Check-in 1 (Parts 1–2 and the fire analysis in Part 3) is in Weeks 9–10; check-in 2 (Parts 3–4, the elective (results if its prac has been taught, otherwise the choice and plan) and the synthesis plan) is in Weeks 11–12. Make-up check-ins: Week 12 lab, or online within a week (online for Group B students who miss check-in 2). Run check-ins in a separate quiet room.',
'- Return AT2 proposal feedback by Fri 27 Aug (Week 6) so students can use it in AT4. Keep a checkpoint record of each student\'s key values for marking.',
'- Article reviews (three) are guided discussions of the readings in each prac page: Weeks 2, 8 and 11.',
'- Guest lecture: Week 12 lecture slot (Wed 13 Oct), before AT4 is due. The Week 12 teaching content (foundation models, the crocodile model, bringing AT4 together) is a recorded lecture students watch before the lab.',
'- Electives: Prac 10 (Week 10), Prac 12 (Week 11), Prac 13 and Prac 09 (Week 12). Every prac page is available from Week 1, so students can work ahead on their elective. Students confirm their AT4 elective by Fri 15 Oct (Week 12).',
'- Group posters (Prac 09, 12 and 13), used in the 2026 intensive, are not scheduled in 2027; the poster recipes remain in the prac pages as optional group work.',
'- All four assessments share one scenario (a hypothetical Daly River Catchment monitoring program).','']
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))), 'schedule-2027.md'),'w',encoding='utf-8').write('\n'.join(L))
