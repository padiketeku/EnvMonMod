[Home](README.md) · [Weekly guide](weeks/README.md) · [Assessments](assessments/README.md)

# ENV306/506 Learning Schedule 2027

Semester 2, 2027: teaching **Monday 19 July – Friday 15 October 2027** (12 teaching weeks), with the semester break **6–10 September 2027**. AT4 is due Friday 22 October 2027.

For what to do each week, start with the [Weekly guide](weeks/README.md) (Week 1 to Week 12). Classes run on **Wednesdays, 9:00 am – 1:00 pm Darwin time (ACST)**: a 1-hour lecture (9–10 am), then a 3-hour hands-on laboratory (10 am – 1 pm); times and rooms are in the CDU timetable and Learnline.

## The learning sequence

The course moves from tools to drivers, then to change, sensors and finally models. Each prac uses skills from the one before.

| Stage | Pracs | Weeks | Question it answers |
| --- | --- | --- | --- |
| 1 Foundations | 01 | 1–2 | How do I get, process and read satellite images in Earth Engine? |
| 2 Vegetation condition and its drivers | 02, 03 | 3–4 | Is the vegetation changing (trends, seasonality), and how do rainfall, drought, heat and water use explain it? |
| 3 Pattern and change | 04, 05 | 5–7 | What is where (land cover, landscape pattern), and what changed between dates and over decades? |
| 4 Disturbance applications | 06, 07 | 7–8 | How much clearing and fire, and where and when? |
| 5 Beyond optical: SAR and lidar | 08, 09, 10, 11 | 9–10, 12 | How do radar and lidar see water, floodplains, cities and canopy structure? |
| 6 Modelling and AI | 12, 13 | 11–12 | Where is suitable habitat, and can foundation models do this better or faster? |

## Week by week

| Week | Topic/Lecture | Laboratory and other learning activities | Assessments |
| --- | --- | --- | --- |
| [Week 1](weeks/week01.md) Wed 21 Jul | Remote sensing for landscape ecology: what optical, SAR and lidar sensors measure; Google Earth Engine. | Sign up for Earth Engine; Prac 01 concept notes 1.1–1.2; Prac 01: the Earth Engine interface; image management, rectification and registration; Prac 01: enhancement and transformation |  |
| [Week 2](weeks/week02.md) Wed 28 Jul | Vegetation dynamics (NDVI, EVI, savanna phenology) and the Assignment 2 briefing: the Daly River Catchment monitoring scenario that frames all four assessments. | Your study tile: Activity 1.0 in Prac 01; Prac 01: vegetation dynamics (NDVI/EVI); Article review 1: landscape ecology and remote sensing (article review notes 1.1–1.3) |  |
| [Week 3](weeks/week03.md) Wed 4 Aug | Vegetation condition: non-parametric trends (Sen's slope, Mann–Kendall) and seasonality (harmonic regression). | Prac 02: vegetation condition trends (Sen's slope, Mann–Kendall); Prac 02: seasonality (harmonic regression) |  |
| [Week 4](weeks/week04.md) Wed 11 Aug | Climate and hydrology drivers of vegetation: rainfall anomalies, drought indices, land surface temperature and evapotranspiration. | Prac 03: rainfall anomalies and drought indices; Prac 03: land surface temperature and evapotranspiration; Assignment 3 workshop: magazine article (vegetation condition and climate drivers) | **AT2** due Fri 13 Aug, 11:59 pm |
| [Week 5](weeks/week05.md) Wed 18 Aug | Land cover mapping (Random Forest, CART, SVM), accuracy assessment and landscape metrics. | ENV506: AT2 pitch (3 minutes plus 2 minutes of questions); Prac 04: land cover mapping of your Daly tile (RF, CART, SVM); Prac 04: your own polygons, accuracy assessment and landscape metrics |  |
| [Week 6](weeks/week06.md) Wed 25 Aug | Change detection: post-classification comparison and transition matrices, LandTrendr and CCDC, and the uncertainty of change maps. | Prac 05: bi-temporal change and your transition matrix (for AT1); AT1 (in class): critical assessment of your own transition matrix (last hour of the lab, 12–1 pm) | **AT1** in class, Wed 25 Aug (12–1 pm, last hour of the lab) |
| [Week 7](weeks/week07.md) Wed 1 Sep | Monitoring land clearing in northern Australia: global loss maps, annual Sentinel-2 rules, and separating clearing from fire. | Prac 05: LandTrendr and CCDC; Prac 06: monitoring land clearing |  |
| **Semester break** 6–10 Sep (no class Wed 8 Sep) | | | |
| [Week 8](weeks/week08.md) Wed 15 Sep | Fire regimes of north Australian savannas: burn severity, frequency, seasonality and fire management. | Prac 07: fire regime; Article review 2: land clearing and fire in northern Australia (article review notes 2.1–2.4) | **AT3** due Fri 17 Sep, 11:59 pm |
| [Week 9](weeks/week09.md) Wed 22 Sep | Synthetic aperture radar (SAR): how radar sees water and land; linear units for statistics, dB for display. | AT4 check-in, Group A (during the lab, about 5 minutes each); Prac 08: surface water and Sentinel-1 flood mapping; Prac 08: wetlands and mangroves | AT4 check-in 1, Group A |
| [Week 10](weeks/week10.md) Wed 29 Sep | Lidar and canopy structure (GEDI), sensor fusion, and SAR for urban growth. | AT4 check-in, Group B (during the lab, about 5 minutes each); Prac 11: lidar canopy structure (GEDI) and sensor fusion; Prac 10: urban sprawl with Sentinel-1 (elective (d)) | AT4 check-in 1, Group B |
| [Week 11](weeks/week11.md) Wed 6 Oct | Species–landscape relationships and species distribution models: presence-only data, sampling bias and spatial validation. | AT4 check-in, Group A (during the lab, about 5 minutes each); Article review 3: species–landscape relationships (article review notes 3.1–3.3); Prac 12: species distribution modelling (elective (a)) | AT4 check-in 2, Group A |
| [Week 12](weeks/week12.md) Wed 13 Oct | **Guest lecture** (speaker and topic TBC). Before the lab, watch the recorded Week 12 lecture on Learnline: geospatial foundation models (what embeddings are and how to validate them), the crocodile floodplain model, and bringing AT4 together. | AT4 check-in, Group B (during the lab, about 5 minutes each), and make-up check-ins for approved absences; Prac 13: validating the AlphaEarth foundation model (elective (b)); Prac 09: crocodile biomass modelling (elective (c)) | AT4 check-in 2, Group B; confirm AT4 elective by Fri 15 Oct |
| Week 13 (week of 18 Oct) | No classes | | **AT4** due Fri 22 Oct, 11:59 pm |

## Assessment dates

| Task | Weight | Linked pracs | Due |
| --- | --- | --- | --- |
| AT1 Critical assessment: short answers on land cover change (ENV306 400–500 words; ENV506 500–700 words) | 10 % | 04, 05 | In class, last hour of the Week 6 lab (12–1 pm), Wed 25 Aug 2027 |
| AT2 Project proposal: the plan for your AT4 (ENV306 700 words ± 10 %; ENV506 1000 words ± 10 %) | 10 % | 01, plus the AT4 design | Fri 13 Aug 2027, 11:59 pm (Week 4) |
| AT3 Magazine article: vegetation condition and climate drivers (ENV306 700–1000 words; ENV506 1000–1500 words) | 30 % | 02, 03 | Fri 17 Sep 2027, 11:59 pm (Week 8) |
| AT4 Integrated landscape assessment: scientific article (ENV306 2000 words ± 10 %; ENV506 3000 words ± 10 %) + two ungraded check-ins (ENV306 4 min; ENV506 5 min; 50 % cap if the student cannot explain their work) | 50 % | All (core 02–08 and 11; one elective from 09, 10, 12 or 13) | Article Fri 22 Oct 2027, 11:59 pm; check-ins in the Week 9–12 labs |

## Notes for staff

- Week dates follow the CDU Higher Education Semester 2 2027 dates (teaching from 19 Jul; semester break 6–10 Sep; the CDU teaching period ends 29 Oct). This unit's classes end in Week 12 (Wed 13 Oct); Week 13 has no classes so students can finish AT4 (due Fri 22 Oct).
- Classes run on Wednesdays. No 2027 NT public holiday falls on a teaching Wednesday (Picnic Day is Mon 2 Aug; Darwin Show Day, Darwin region only, is Fri 23 Jul).
- Each Wednesday is a 4-hour in-class session, 9:00 am – 1:00 pm Darwin time (ACST): lecture 9–10 am, hands-on laboratory (prac) 10 am – 1 pm. In Week 6, AT1 takes the last hour of the laboratory (12–1 pm).
- AT1 follows its prac in the same lab: the matrix is made in the first part of the Week 6 lab and the supervised answers in its last hour. Students who choose to train Prac 05a on their own polygons must show a tutor that it runs in the Week 5 lab.
- AT4 check-ins: split the class into Groups A and B (balance size and ENV306/ENV506 numbers) and post the groups in Learnline by Fri 3 Sep (Week 7). One examiner checks one group (about 15 students × 4–5 min) during the lab while the other group works on the prac. Check-in 1 (Parts 1–2 and the fire analysis in Part 3) is in Weeks 9–10; check-in 2 (Parts 3–4, the elective (results if its prac has been taught, otherwise the choice and plan) and the synthesis plan) is in Weeks 11–12. Make-up check-ins: Week 12 lab, or online within a week (online for Group B students who miss check-in 2). Run check-ins in a separate quiet room.
- Return AT2 proposal feedback by Fri 27 Aug (Week 6) so students can use it in AT4. Keep a checkpoint record of each student's key values for marking.
- Article reviews (three) are guided discussions of the readings in each prac page: Weeks 2, 8 and 11.
- Guest lecture: Week 12 lecture slot (Wed 13 Oct), before AT4 is due. The Week 12 teaching content (foundation models, the crocodile model, bringing AT4 together) is a recorded lecture students watch before the lab.
- Electives: Prac 10 (Week 10), Prac 12 (Week 11), Prac 13 and Prac 09 (Week 12). Every prac page is available from Week 1, so students can work ahead on their elective. Students confirm their AT4 elective by Fri 15 Oct (Week 12).
- Group posters (Prac 09, 12 and 13), used in the 2026 intensive, are not scheduled in 2027; the poster recipes remain in the prac pages as optional group work.
- All four assessments share one scenario (a hypothetical Daly River Catchment monitoring program).
