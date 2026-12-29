import weeks as w, re
def strip(s): return re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
L=['[Home](README.md) · [Weekly guide](weeks/README.md) · [Assessments](assessments/README.md)','',
'# ENV306/506 Learning Schedule 2027','',
'Semester 2, 2027: the CDU teaching period is **Monday 19 July – Friday 15 October 2027**, with the semester break **23–27 August 2027** (between Weeks 5 and 6). Classes run in Weeks 1–11. Weeks 12 and 13 hold only the ENV506 AT4 oral examinations (Wed 13 and Wed 20 October 2027).','',
'For what to do each week, start with the [Weekly guide](weeks/README.md) (Week 1 to Week 12). Classes run on **Wednesdays, 9:00 am – 1:00 pm Darwin time (ACST)**: a 1-hour lecture (9–10 am), then a 3-hour hands-on laboratory (10 am – 1 pm); times and rooms are in the CDU timetable and Learnline.','',
'## The learning sequence','',
'The course moves from tools to drivers, then to change, sensors and finally models. Each prac uses skills from the one before.','',
'| Stage | Pracs | Weeks | Question it answers |','| --- | --- | --- | --- |',
'| 1 Foundations | 01 | 1–2 | How do I get, process and read satellite images in Earth Engine? |',
'| 2 Vegetation condition and its drivers | 02, 03 | 3–4 | Is the vegetation changing (trends, seasonality), and how do rainfall, drought, heat and water use explain it? |',
'| 3 Pattern and change | 04, 05 | 5–7 | What is where (land cover, landscape pattern), and what changed between dates and over decades? |',
'| 4 Disturbance applications | 06, 07 | 7, 9 | How much clearing and fire, and where and when? |',
'| 5 Beyond optical: SAR and lidar | 08 | 10 | How do radar and lidar see water, floods and canopy structure, and what does combining sensors add? |','| 6 Habitat modelling | 09 | 11 | Where is habitat suitable for a threatened species, and how far can the model be trusted? |','','Week 8 has no lecture or prac: the whole class (9:00 am – 1:00 pm) holds the AT2 group presentations. The article reviews are self-study (flipped classroom): Article review 1 before Week 2, Article review 2 before Week 9, Article review 3 before Week 11.','','Optional extensions (not timetabled; materials stay online): Extension E1 (crocodile biomass, restricted data), Extension E2 (urban sprawl with Sentinel-1) and Extension E3 (AlphaEarth foundation model).','',
'## Week by week','',
'| Week | Topic/Lecture | Laboratory and other learning activities | Assessments |','| --- | --- | --- | --- |']
due={3:f'**AT1** report due Fri {w.d(w.fri(3),False)}, 11:59 pm',
     8:f'**AT2** group presentations (all groups, to the class); **AT2** slides and **AT3** report due Fri {w.d(w.fri(8),False)}, 11:59 pm',12:'**AT4** oral examinations (booked slots)'}
for i in range(1,13):
    x=w.W[i]; lab='; '.join(strip(a).replace('**','') for a,b in x['lab'])
    L.append(f'| [Week {i}](weeks/week{i:02d}.md) Wed {w.d(w.wed(i),False)} | {x["lecture"]} | {lab} | {due.get(i,"")} |')
    if i==5: L.append('| **Semester break** 23–27 Aug (no class Wed 25 Aug) | | | |')
L.append(f'| Week 13 Wed {w.d(w.AT4_DAY2,False)} | No teaching (CDU exam period) | AT4 oral examinations, 9:00 am – 1:00 pm | **AT4** oral examinations (booked slots) |')
L+=['','## Assessment dates (ENV506)','',
'| Task | Description | Weight | ULOs | Due |','| --- | --- | --- | --- | --- |',
f'| AT1 Vegetation condition of your study tile: report (1000 words ± 10 %) | Individual: your tile, its NDVI time series and trend (Pracs 01–02) | 10 % | 1, 5 | Fri {w.d(w.fri(3),False)} 2027, 11:59 pm (Week 3) |',
f'| AT2 Vegetation and land cover in the Daly: group presentation (2–3 students; PowerPoint; 15 minutes) | One topic (A seasonality and drought, B land cover and landscape pattern, C land cover change); each member\'s own-tile results; a joint management message (Pracs 02–05) | 20 % | 2, 4, 5 | Presented to the class in Week 8 (Wed {w.d(w.wed(8),False)}, 9:00 am – 1:00 pm); slides due Fri {w.d(w.fri(8),False)} 2027, 11:59 pm |',
f'| AT3 Vegetation and land cover in your tile: individual report (Word; 1500 words maximum) | Your own-tile results for your group topic, with a comparison of two methods | 20 % | 2, 3, 5 | Fri {w.d(w.fri(8),False)} 2027, 11:59 pm (same day as AT2) |',
f'| AT4 Your tile and the unit: individual oral examination (15 minutes) | Land cover and change, clearing or fire, drivers, one option the tile permits (radar, lidar, surface water, mangroves or habitat suitability) and a recommendation for your tile, then questions (Pracs 03–09) | 50 % | 1, 2, 3, 5 | Booked slot, Wed {w.d(w.wed(12),False)} or Wed {w.d(w.AT4_DAY2,False)} 2027 (Weeks 12–13) |',
'','## Notes for staff','',
'- Week dates follow the CDU Higher Education Semester 2 2027 dates (www.cdu.edu.au/current-students/important-dates): teaching Mon 19 Jul – Fri 15 Oct; census Wed 11 Aug; semester break 23–27 Aug; revision 18–19 Oct; exams 20–29 Oct; grades released Fri 12 Nov. Teaching ends in Week 11 (Wed 6 Oct). Week 12 (Wed 13 Oct) and Week 13 (Wed 20 Oct, exam period) hold only the AT4 orals.',
'- Classes run on Wednesdays. No 2027 NT public holiday falls on a teaching Wednesday (Picnic Day is Mon 2 Aug; Darwin Show Day, Darwin region only, is Fri 23 Jul).',
'- Each Wednesday is a 4-hour in-class session, 9:00 am – 1:00 pm Darwin time (ACST): lecture 9–10 am, hands-on laboratory (prac) 10 am – 1 pm. Every lecture is live except Week 10, when the guest lecture takes the slot and the Week 10 lecture (radar, then lidar) is recorded. Week 8 has no lecture (AT2).',
'- Planning figure: 25 ENV506 students in 9 groups (7 of 3, 2 of 2), formed in the Week 5 lab and posted with the AT2 running order by Fri 20 Aug.',
'- AT2: all groups present to the class in Week 8 (Wed 15 Sep, 9:00 am – 1:00 pm, no lecture), one examiner: 15 minutes per group (10 presenting, 5 questions) with 5-minute changeovers and a 15-minute break, so 9 groups take about 190 of the 240 minutes; up to 11 groups fit. Keep groups at 3 where possible (7 of 3 and 2 of 2 for 25 students).',
'- Weeks 9–11: Week 8 has no prac, so Prac 07 (fire) is in Week 9. Radar and lidar share one prac (Prac 08, Week 10: flood mapping, GEDI, sensor fusion and the tile check in class; surface water and mangroves in the students\' own time), and species distribution modelling is Prac 09 in Week 11. AT4 part 4 is a choice of five options (radar, lidar, surface water and wetlands, mangroves, habitat suitability): each student presents the one their tile permits, decided by the tile check in Prac 08 (Activity 8.5 step 1). AT2 slides and AT3 reports are both due Fri 17 Sep; feedback for both by Fri 1 Oct, 12 days before the first AT4 orals.',
'- AT4: 15-minute individual orals with 3-minute changeovers (13 slots a day, 9:00 am – 1:00 pm; 26 slots for 25 students), booked by Fri 1 Oct, on Wed 13 Oct and Wed 20 Oct, one examiner in the usual class room. Week 13 is in the CDU exam period: check slots against students\' exams in other units. Make-ups by Fri 29 Oct. Recording the orals for moderation is recommended (a 50 % task).',
'- Article reviews: self-study, not in class (flipped classroom). Article review 1 before Week 2, Article review 2 before Week 9, Article review 3 before Week 11. Students post one question per review in the Learnline discussion board; answer common questions at the start of the next lecture. The reviews are not marked.',
'- Guest lecture: Week 10 lecture slot (Wed 29 Sep, 9:00–10:00 am), speaker TBC.',
'- Prac 09 (species distribution model) needs each student\'s Atlas of Living Australia download uploaded as an Earth Engine asset before the Week 11 class (set in Week 10). Before the cohort starts, staff check the ALA record counts of the six assigned species for the Daly tiles; students with fewer than 30 thinned presences who choose the habitat option use the Gouldian finch. Check also that every tile permits at least one AT4 option (most Daly tiles suit lidar or habitat; few have mangroves).',
'- Group posters (Extensions E1 and E3), used in the 2026 intensive, are not scheduled in 2027; the poster recipes remain in the prac pages as optional group work.',
'- Every assessment task uses the student\'s own study tile from prac00 and the pracs taught just before it.','']
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))), 'schedule-2027.md'),'w',encoding='utf-8').write('\n'.join(L))
