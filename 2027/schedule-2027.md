[Home](README.md) · [Weekly guide](weeks/README.md) · [Assessments](assessments/README.md)

# ENV306/506 Learning Schedule 2027

Semester 2, 2027: the CDU teaching period is **Monday 19 July – Friday 15 October 2027**, with the semester break **23–27 August 2027** (between Weeks 5 and 6). Classes run in Weeks 1–11. Weeks 12 and 13 hold only the AT4 oral examinations (Wed 13 and Wed 20 October 2027, 9:00 am – 1:30 pm).

For what to do each week, start with the [Weekly guide](weeks/README.md) (Week 1 to Week 12). Classes run on **Wednesdays, 9:00 am – 1:00 pm Darwin time (ACST)**: a 1-hour lecture (9–10 am), then a 3-hour hands-on laboratory (10 am – 1 pm); times and rooms are in the CDU timetable and Learnline.

## The learning sequence

The course moves from tools to drivers, then to change, sensors and finally models. Each prac uses skills from the one before.

| Stage | Pracs | Weeks | Question it answers |
| --- | --- | --- | --- |
| 1 Foundations | 01 | 1–2 | How do I get, process and read satellite images in Earth Engine? |
| 2 Vegetation condition and its drivers | 02, 03 | 3–4 | Is the vegetation changing (trends, seasonality), and how do rainfall, drought, heat and water use explain it? |
| 3 Pattern and change | 04, 05 | 5–7 | What is where (land cover, landscape pattern), and what changed between dates and over decades? |
| 4 Disturbance applications | 06, 07 | 7, 9 | How much clearing and fire, and where and when? |
| 5 Beyond optical: SAR and lidar | 08 | 10 | How do radar and lidar see water, floods and canopy structure, and what does combining sensors add? |
| 6 Habitat modelling | 09 | 11 | Where is habitat suitable for a threatened species, and how far can the model be trusted? |

Week 8 has no lecture or prac: the whole class (9:00 am – 1:00 pm) holds the AT2 group presentations. The article reviews are self-study (flipped classroom): Article review 1 before Week 2, Article review 2 before Week 9, Article review 3 before Week 11.

Optional extensions for ENV506 (not timetabled; materials stay online): Extension E1 (crocodile biomass, restricted data), Extension E2 (urban sprawl with Sentinel-1) and Extension E3 (AlphaEarth foundation model).

## Week by week

| Week | Topic/Lecture | Laboratory and other learning activities | Assessments |
| --- | --- | --- | --- |
| [Week 1](weeks/week01.md) Wed 21 Jul | Remote sensing for landscape ecology: what optical, SAR and lidar sensors measure; Google Earth Engine; the assessment briefing (the four tasks and your study tile). | Sign up for Earth Engine; Prac 01 concept notes 1.1–1.2; Prac 01: Earth Engine basics: composites, NDVI, statistics and export; Prac 01: image management, rectification and registration, enhancement, filtering and transformation |  |
| [Week 2](weeks/week02.md) Wed 28 Jul | Vegetation dynamics (NDVI, EVI, savanna phenology), and how to write AT1. | Your study tile: Activity 1.0 in Prac 01; Prac 01: vegetation dynamics (NDVI/EVI) |  |
| [Week 3](weeks/week03.md) Wed 4 Aug | Vegetation condition: non-parametric trends (Sen's slope, Mann–Kendall) and seasonality (harmonic regression). | Prac 02: vegetation condition trends (Sen's slope, Mann–Kendall); Prac 02: seasonality (harmonic regression) | **AT1** report due Fri 6 Aug, 11:59 pm |
| [Week 4](weeks/week04.md) Wed 11 Aug | Climate and hydrology drivers of vegetation: rainfall anomalies, drought indices, land surface temperature and evapotranspiration. | Prac 03: rainfall anomalies and drought indices; Prac 03: land surface temperature and evapotranspiration |  |
| [Week 5](weeks/week05.md) Wed 18 Aug | Land cover mapping (Random Forest and SVM), accuracy assessment and landscape metrics. | Prac 04: land cover mapping of your Daly tile (Random Forest and SVM); Prac 04: your own polygons, accuracy assessment and landscape metrics; Groups for AT2 and AT3 |  |
| **Semester break** 23–27 Aug (no class Wed 25 Aug) | | | |
| [Week 6](weeks/week06.md) Wed 1 Sep | Change detection: post-classification comparison and transition matrices, LandTrendr and CCDC, and the uncertainty of change maps. | Prac 05: bi-temporal change and your transition matrix; Group work for AT2 and AT3 |  |
| [Week 7](weeks/week07.md) Wed 8 Sep | Monitoring land clearing in northern Australia: global loss maps, annual Sentinel-2 rules, and separating clearing from fire. | Prac 05: LandTrendr and CCDC; Prac 06: monitoring land clearing |  |
| [Week 8](weeks/week08.md) Wed 15 Sep | No lecture: the whole session, 9:00 am – 1:00 pm, is the AT2 group presentations. | AT2 group presentations, to the class, 9:00 am – 1:00 pm | **AT2** group presentations (all groups, to the class); **AT2** slides and **AT3** report due Fri 17 Sep, 11:59 pm |
| [Week 9](weeks/week09.md) Wed 22 Sep | Fire regimes of north Australian savannas: burn severity, frequency, seasonality and fire management. | Prac 07: fire regime |  |
| [Week 10](weeks/week10.md) Wed 29 Sep | **Guest lecture** (speaker and topic TBC), 9:00–10:00 am. Recorded lecture in two parts (watch in Learnline before class): synthetic aperture radar (SAR), how radar sees water and land, with linear units for statistics and dB for display; then lidar (GEDI), canopy structure and why sensors are fused. | Prac 08: Sentinel-1 flood mapping; Prac 08: GEDI lidar and sensor fusion; Prac 08: tile check, and choose your AT4 option |  |
| [Week 11](weeks/week11.md) Wed 6 Oct | Species distribution models: presence-only records, background points, Random Forest and Maxent, and spatial validation. Then: preparing your AT4 oral. | Prac 09: species distribution model (Gouldian finch); Preparing your AT4 oral |  |
| [Week 12](weeks/week12.md) Wed 13 Oct | No lecture: Weeks 12 and 13 are reserved for the AT4 oral examinations. | AT4 individual oral examinations, 9:00 am – 1:30 pm | **AT4** oral examinations (booked slots) |
| Week 13 Wed 20 Oct | No teaching (CDU exam period) | AT4 oral examinations, 9:00 am – 1:30 pm | **AT4** oral examinations (booked slots) |

## Assessment dates

| Task | Description | Weight | ULOs | Due |
| --- | --- | --- | --- | --- |
| AT1 Vegetation condition of your study tile: report (ENV306 700 words ± 10 %; ENV506 1000 words ± 10 %) | Individual: your tile, its NDVI time series and trend (Pracs 01–02) | 10 % | 1, 5 | Fri 6 Aug 2027, 11:59 pm (Week 3) |
| AT2 Vegetation and land cover in the Daly: group presentation (2–3 students; PowerPoint; 15 minutes) | One topic (A seasonality and drought, B land cover and landscape pattern, C land cover change); each member's own-tile results; a joint management message (Pracs 02–05) | 20 % | 2, 4, 5 | Presented to the class in Week 8 (Wed 15 Sep, 9:00 am – 1:00 pm); slides due Fri 17 Sep 2027, 11:59 pm |
| AT3 Vegetation and land cover in your tile: individual report (Word; ENV306 1000 words ± 10 %; ENV506 1500 words ± 10 %) | Your own-tile results for your group topic, with a comparison of two methods | 20 % | 2, 3, 4, 5 | Fri 17 Sep 2027, 11:59 pm (same day as AT2) |
| AT4 Your tile and the unit: individual oral examination (15 minutes) | Land cover and change, clearing or fire, drivers, one option the tile permits (radar, lidar, surface water, mangroves or habitat suitability) and a recommendation for your tile, then questions (Pracs 03–09) | 50 % | 1, 2, 3, 5 | Booked slot, Wed 13 Oct or Wed 20 Oct 2027 (Weeks 12–13) |

## Notes for staff

- Week dates follow the CDU Higher Education Semester 2 2027 dates (www.cdu.edu.au/current-students/important-dates): teaching Mon 19 Jul – Fri 15 Oct; census Wed 11 Aug; semester break 23–27 Aug; revision 18–19 Oct; exams 20–29 Oct; grades released Fri 12 Nov. Teaching ends in Week 11 (Wed 6 Oct). Week 12 (Wed 13 Oct) and Week 13 (Wed 20 Oct, exam period) hold only the AT4 orals.
- Classes run on Wednesdays. No 2027 NT public holiday falls on a teaching Wednesday (Picnic Day is Mon 2 Aug; Darwin Show Day, Darwin region only, is Fri 23 Jul).
- Each Wednesday is a 4-hour in-class session, 9:00 am – 1:00 pm Darwin time (ACST): lecture 9–10 am, hands-on laboratory (prac) 10 am – 1 pm. Every lecture is live except Week 10, when the guest lecture takes the slot and the Week 10 lecture (radar, then lidar) is recorded. Week 8 has no lecture (AT2).
- Planning figure: 30 students, 15 ENV306 and 15 ENV506. Groups are formed within each unit (the two units are marked against different learning outcomes, and ENV506 members get a harder question): five groups of three in each unit, ten groups in all, formed in the Week 5 lab and posted with the AT2 running order by Fri 20 Aug.
- AT2: all ten groups present to the class in Week 8 (Wed 15 Sep, 9:00 am – 1:00 pm, no lecture), one examiner, in one running order: 15 minutes per group in both units (10 presenting, 5 questions; ENV506 members also get a harder evaluative question), each with a 5-minute changeover. Ten groups take 200 minutes; with a 15-minute break that is 215 of the 240 minutes. Keep groups at 3.
- Weeks 9–11: Week 8 has no prac, so Prac 07 (fire) is in Week 9. Radar and lidar share one prac (Prac 08, Week 10: flood mapping, GEDI, sensor fusion and the tile check in class; surface water and mangroves in the students' own time), and species distribution modelling is Prac 09 in Week 11. AT4 part 4 is a choice of five options (radar, lidar, surface water and wetlands, mangroves, habitat suitability): each student presents the one their tile permits, decided by the tile check in Prac 08 (Activity 8.5 step 1). AT2 slides and AT3 reports are both due Fri 17 Sep; feedback for both by Fri 1 Oct, 12 days before the first AT4 orals.
- AT4: 30 individual 15-minute orals (both units; ENV506 students get one extra, harder question) on Wed 13 Oct and Wed 20 Oct, one examiner in the usual class room, booked by Fri 1 Oct. Decided 30 Dec 2026: 2-minute changeovers and both days run 9:00 am – 1:30 pm (270 minutes), 15 orals a day (8 ENV506 + 7 ENV306 on 13 Oct, 7 + 8 on 20 Oct). 15 orals and 14 changeovers take 253 minutes, leaving a 15-minute break and about 2 minutes spare. Week 13 is in the CDU exam period: check slots against students' exams in other units. Make-ups by Fri 29 Oct. Recording the orals for moderation is recommended (a 50 % task).
- Article reviews: self-study, not in class (flipped classroom). Article review 1 before Week 2, Article review 2 before Week 9, Article review 3 before Week 11. Students post one question per review in the Learnline discussion board; answer common questions at the start of the next lecture. The reviews are not marked.
- Guest lecture: Week 10 lecture slot (Wed 29 Sep, 9:00–10:00 am), speaker TBC.
- Area-adjusted accuracy (`prac04c`, Prac 04 Activity 4.3; added 30 Dec 2026): every student labels a stratified random sample of their land cover map in their own time during the semester break (about 1 hour; 20 points per class, below the 50–100 per rare class that Olofsson et al. 2014 recommend, which students are told to report). Topic C students repeat it on their change map (Prac 05 Activity 5.1 step 8) and students who choose clearing for AT4 part 2 on their clearing map (Prac 06 Part D step 2), about 40 minutes each. Expect wide confidence intervals: mark the reporting and interpretation, not the width.
- Prac 09 (species distribution model) needs each student's Atlas of Living Australia download uploaded as an Earth Engine asset before the Week 11 class (set in Week 10). Before the cohort starts, staff check the ALA record counts of the six assigned species for the Daly tiles; students with fewer than 30 thinned presences who choose the habitat option use the Gouldian finch. Check also that every tile permits at least one AT4 option (most Daly tiles suit lidar or habitat; few have mangroves).
- Group posters (Extensions E1 and E3, ENV506 only), used in the 2026 intensive, are not scheduled in 2027; the poster recipes remain in the prac pages as optional group work.
- Every assessment task uses the student's own study tile from prac00 and the pracs taught just before it.
