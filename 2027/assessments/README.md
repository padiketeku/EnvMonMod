[Home](../README.md) · [Schedule](../schedule-2027.md) · [Weekly guide](../weeks/README.md)

# ENV506 Summative assessment 2027

Charles Darwin University · Semester 2, 2027 · Wednesdays 9:00 am – 1:00 pm Darwin time (AT4 orals: 9:00 am – 1:30 pm) · The marking rubrics below are also in Learnline.

## 1. Overview

The unit has **four assessment tasks (AT1–AT4)**, all on **your own study tile** in the Daly River catchment (from `prac00`, Week 2). AT2 and AT3 are one group project in two formats, so there are three pieces of work. Each one uses the pracs taught before it.

1. **A short report** early in the semester (AT1).
2. **A group project in two parts**, submitted on the same day: the group presentation (AT2, slides) and your individual report (AT3, Word document).
3. **A final individual oral examination** on your tile and the whole unit (AT4).

| Task | Description | Weight | ULOs | Length | Due |
| ----------------- | ---------------------- | -------- | -------- | ---------- | ------------ |
| **AT1** Vegetation condition of your study tile (report, individual) | Your tile, its NDVI time series and its vegetation trend (Pracs 01–02) | 10 % | 1, 5 | 1000 words (± 10 %) | Fri 6 Aug 2027, 11:59 pm (Week 3) |
| **AT2** Vegetation and land cover in the Daly: group presentation (2–3 students, PowerPoint) | Your group's topic (seasonality and drought, land cover pattern, or land cover change), each member's results for their own tile, and a joint management message (Pracs 02–05) | 20 % | 2, 4, 5 | 15 min per group | Presented to the class on Wed 15 Sep (Week 8), 9:00 am – 1:00 pm; slides submitted by Fri 17 Sep 2027, 11:59 pm |
| **AT3** Vegetation and land cover in your tile: individual report (Word document) | Your own-tile results for your group's topic, with a comparison of two methods (Pracs 02–05) | 20 % | 2, 3, 4, 5 | 1500 words (± 10 %) | Fri 17 Sep 2027, 11:59 pm (Week 8), the same day as the AT2 slides |
| **AT4** Your tile and the unit: individual oral examination | A presentation of your tile's land cover and change, clearing or fire, drivers, one option your tile permits (radar, lidar, surface water, mangroves or habitat suitability) and a recommendation, then questions (Pracs 03–09) | 50 % | 1, 2, 3, 5 | 15 min | Your booked slot: Wed 13 Oct (Week 12) or Wed 20 Oct 2027 (Week 13), 9:00 am – 1:30 pm |

**Unit learning outcomes (ENV506).** By the end of the unit you will be able to:

1. Critically evaluate concepts in environmental change, geospatial data, and Earth observation, including scale, uncertainty, and spatiotemporal dynamics.
2. Analyse and interpret complex, multi-source geospatial datasets to detect, quantify, and attribute environmental change across spatial and temporal scales.
3. Critically evaluate modelling techniques to investigate environmental change in research and applied contexts.
4. Collaborate within teams, exercising initiative and independent professional judgement to design solutions to real-world environmental monitoring problems.
5. Communicate complex analyses and findings clearly and persuasively to specialist and non-specialist audiences using high-quality maps, visualisations, and technical reports.

| ULO | AT1 | AT2 | AT3 | AT4 |
| ---------------------------------- | --- | --- | --- | --- |
| 1 Concepts: scale, uncertainty, spatiotemporal dynamics | ✓ |  |  | ✓ |
| 2 Detect, quantify and attribute change with multi-source data |  | ✓ | ✓ | ✓ |
| 3 Evaluate modelling techniques |  |  | ✓ | ✓ |
| 4 Teamwork and professional judgement |  | ✓ | ✓ |  |
| 5 Communication: maps, visualisations, reports | ✓ | ✓ | ✓ | ✓ |

**Grade bands** (every task and every criterion): HD 85–100 %, D 75–84 %, C 65–74 %, P 50–64 %, F below 50 %. A task's mark is the weighted sum of its criterion marks.

### Key dates

| Week | Date | What happens |
| -------- | ------------ | ---------------------------------------- |
| 2 | Wed 28 Jul | Run `prac00` in the lab: your study tile and its settings |
| 3 | Fri 6 Aug | **AT1 due** (11:59 pm) |
| 5 | Wed 18 Aug | Groups for AT2 and AT3 formed in the lab; each group chooses its topic |
| 5 | Fri 20 Aug | AT1 feedback returned; groups and the AT2 running order posted in Learnline |
| — | 23–27 Aug | Semester break (no class). Before the Week 6 lab: area-adjusted accuracy of your land cover map (Prac 04 Activity 4.3; used in topic B and AT4 part 1) |
| 8 | Wed 15 Sep | **AT2** group presentations, all groups, to the class (9:00 am – 1:00 pm) |
| 8 | Fri 17 Sep | **AT2 slides and AT3 report due** (11:59 pm) |
| 10 | Wed 29 Sep | Guest lecture (9:00 am) |
| 10 | Fri 1 Oct | AT2 and AT3 feedback returned; book your AT4 slot in Learnline by today |
| 11 | Wed 6 Oct | Last teaching class |
| 12 | Wed 13 Oct | **AT4** orals, 9:00 am – 1:30 pm (no teaching) |
| 13 | Wed 20 Oct | **AT4** orals, 9:00 am – 1:30 pm (no teaching; CDU exam period) |

**For every task.** Use your own tile and years from `prac00`. In each script, set `USE_MY_TILE = true` where the script has it. Check that the Console shows your student number and tile (`MY ALLOCATION`) and your tile ID (`Running on`). Label every figure with your student ID and tile ID. Keep your scripts saved in your Owner repository: their version history shows your work.

## 2. AT1 — Vegetation condition of your study tile (report, 10 %)

**ULOs 1, 5 · Individual · 1000 words (± 10 %, 900–1100) · Due Fri 6 Aug 2027, 11:59 pm (Week 3) · Submit in Learnline**

**What it is.** A short report on the vegetation of your study tile: what the tile is like, how its greenness changes through the year, and whether it has been greening or browning. It uses the work you do in the labs of Weeks 1–3. Its feedback comes back by Fri 20 Aug (Week 5), in time to use it in the group project (AT2 and AT3).

**What to do:**

1. Run `prac00` (Prac 01, Activity 1.0) and note your tile ID and years.
2. Describe your tile from your **tile profile** (`prac00`, Prac 01 Activity 1.0 step 4) and the Prac 01 imagery: the dominant surface type and the other main land cover types (with their % of the tile), rivers and water, roads and land use. Make a map of your tile.
3. Build the NDVI or EVI time series at your tile centre (Prac 01, Activity 1.3 step 5). It is one 250 m MODIS pixel, so say so; use the trend map for the whole tile.
4. Map the vegetation trend for your tile with Sen's slope and the Mann–Kendall test (Prac 02, Activity 2.1 step 5, done in the Week 3 lab). Record the area greening and browning.
5. Write the report using the structure below.

**Structure (suggested words):**

| Section | Content | Words |
| -------------- | ---------------------------------------- | -------- |
| Title | Your student ID and tile ID | — |
| 1 Introduction and study area | Why vegetation condition matters in the Daly catchment; your tile (location, dominant surface type and other land cover from your tile profile, land use); a map labelled with your student ID and tile ID | 200 |
| 2 Data and methods | The imagery, index and dates you used; how the time series and the trend were calculated; why these methods suit the question | 250 |
| 3 Results | Your NDVI or EVI time series (figure) and your trend map (figure), with the area greening and browning | 300 |
| 4 Discussion | What explains the pattern (season, rainfall, fire, clearing, thickening); the main uncertainties (cloud, resolution, length of record) | 250 |
| References | At least five, with DOIs or stable URLs; at least three published since 2020 | — |
| Appendix (not counted) | Links to your scripts; GenAI declaration | — |

The figures, captions, references and the appendix do not count towards the word limit.

### AT1 rubric

**C1 Introduction and study area (20 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A clear purpose supported by the literature; the tile is described precisely, with a publication-quality labelled map |
| D | A clear purpose; a good description and map |
| C | The purpose is stated; the description and map are adequate |
| P | The purpose is vague; the description or map is incomplete |
| F | No clear purpose; no map, or not your tile |

**C2 Data and methods (25 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Data, dates and methods are correct and fully described; the choice of index, trend test and period is justified with references, including its effect on scale and uncertainty |
| D | Correct and clearly described; choices justified |
| C | Mostly correct; justification limited |
| P | Incomplete or partly incorrect |
| F | Missing or incorrect |

**C3 Results and interpretation (30 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | The time series and trend are correct for your tile; seasonal and long-term patterns are interpreted with evidence; alternative causes and uncertainties are weighed critically |
| D | Correct results; sound interpretation with some critical discussion |
| C | Correct results; interpretation mainly descriptive |
| P | Results partly correct; little interpretation |
| F | Results missing, incorrect or not for your tile |

**C4 Communication and references (25 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Clear, concise scientific writing; figures with titles, legends, units and captions; at least five relevant, correctly cited references (three since 2020); within the word limit (900–1100 words) |
| D | Clear writing and good figures; minor citation or formatting errors |
| C | Generally clear; figures adequate; references meet the minimum |
| P | Unclear in places; figures lack labels; references incomplete |
| F | Hard to follow; figures missing; few or unverifiable references; well outside the word limit |

## 3. The group project: AT2 and AT3

AT2 and AT3 are **one project in two formats**: your group presents it (AT2, PowerPoint), and each member writes up their own part (AT3, Word document). Both are submitted on the same day, **Fri 17 Sep 2027**, and use the pracs of Weeks 3–7.

**Groups and topics.** Staff form groups of 2–3 ENV506 students (mostly groups of three) in the Week 5 lab (Wed 18 Aug). ENV306 and ENV506 students are in separate groups, because the two units are marked against different learning outcomes, with different questions. Groups and the presentation running order (both units) are posted in Learnline by Fri 20 Aug. Each group chooses one topic; if too many groups choose the same topic, staff may ask some groups to change, so that no more than two groups of your unit take the same topic. With about 15 students in each unit (30 in all), expect five groups of three in each unit, ten groups in all. Each member analyses the topic in their own tile:

| Topic | What each member measures in their own tile | Pracs | Two methods to compare (for AT3) |
| --- | --- | --- | --- |
| A Seasonality and drought | The seasonal cycle (amplitude and peak timing, Landsat 2014–2024), and how far your focus year departed from normal: rainfall anomaly, drought indices month by month, heat and water use | 02 (Activity 2.2), 03 | VCI (greenness only) vs VHI (greenness and temperature) as the drought indicator for your focus year |
| B Land cover and landscape pattern | A land cover map with its area-adjusted accuracy and class areas (Prac 04 Activity 4.3), and landscape metrics | 04 | Random Forest vs SVM (compare their hold-out accuracy and their maps; the area-adjusted accuracy and areas are for your Random Forest map) |
| C Land cover change and regrowth | Change between your two years (with the area-adjusted change area, Prac 05 Activity 5.1 step 8), and disturbance and regrowth over decades | 05 (step 8 uses the Prac 04c script) | The transition matrix vs LandTrendr or CCDC (or LandTrendr vs CCDC) |

Topic A does not reuse AT1: your AT1 trend map (Prac 02, Activity 2.1) is not an AT2 or AT3 result. All groups present in the Week 8 class, after every prac the topics use has been taught.

## 4. AT2 — Vegetation and land cover in the Daly (group presentation, 20 %)

**ULOs 2, 4, 5 · Groups of 2–3 · 15 minutes per group (10 minutes presenting, 5 minutes questions) · In the Week 8 class, Wed 15 Sep 2027, 9:00 am – 1:00 pm, to the class and one examiner, in the posted running order (ENV306 and ENV506 groups present in the same session) · Slides (PowerPoint) and contribution statement submitted in Learnline by Fri 17 Sep 2027, 11:59 pm**

**What it is.** Your group shows the catchment advisory group how your topic differs across the group's tiles, and what land managers should do about it.

**Format:**

1. **Introduction (about 1 minute):** the topic, why it matters in the Daly, the group's tiles on one map, and who did what.
2. **Each member's results (about 2 minutes each in a group of 3, about 3 minutes each in a group of 2):** your own tile, with your maps, numbers and their uncertainty (topics B and C: the area-adjusted estimates with their 95 % confidence intervals). Each member presents their own part.
3. **Comparison and management message (about 2 minutes):** how the tiles differ and why; one clear message for land managers, and how far it can be relied on.
4. **Questions (5 minutes):** the examiner asks each member at least one question on their own results, and a second question that asks them to evaluate critically a method choice or an alternative explanation (for example, how another method, threshold or dataset would change the group's message); other students may ask a question if time allows. Questions from students are not marked.

Keep to 10 minutes: the examiner stops the presentation at 10 minutes so every group gets its turn. Stay for the whole session: you are the audience for the other groups.

**Submit in Learnline by Fri 17 Sep 2027, 11:59 pm** (one submission per group): the slides you presented, unchanged, and a one-page **contribution statement**, signed by every member, saying who did what.

**Marks.** Criteria G1–G4 (80 % of AT2) give one shared mark for the group. Criterion I1 (20 %) is marked for each member on their own answers. If the contribution statement or the examiner shows that a member did not contribute, staff may adjust that member's shared mark after discussing it with the group. A member absent with an approved reason presents their part and answers questions to the examiner within one week.

### AT2 rubric

**G1 Results and comparison across the group's tiles (30 %, ULO 2) — shared**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Correct results for every tile, with uncertainty (topics B and C: area-adjusted areas and accuracies with 95 % confidence intervals and the sample size); the differences between tiles are explained with evidence |
| D | Correct results, with area-adjusted estimates where the topic requires them; a sound comparison with evidence |
| C | Mostly correct results, or mapped (pixel-count) areas only where area-adjusted estimates are required; the tiles are compared, but descriptively |
| P | Results incomplete or with errors; a limited comparison |
| F | Results missing or incorrect; no comparison |

**G2 Management message (20 %, ULO 4) — shared**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A practical, specific message that follows from the results and states its confidence and limits; shows sound professional judgement |
| D | A clear, well-supported message |
| C | A reasonable but general message |
| P | A message weakly linked to the results |
| F | No message |

**G3 Teamwork and coherence (15 %, ULO 4) — shared**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | One integrated presentation: the same methods, figure styles and terms across members; smooth hand-overs; on time; roles clear and fair |
| D | Well integrated, with minor inconsistencies; on time |
| C | The parts fit together but read as separate talks; roughly on time |
| P | Weakly integrated; well under time, or stopped at 10 minutes before the main points were made |
| F | No evident teamwork |

**G4 Visual communication (15 %, ULO 5) — shared**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Publication-quality maps and figures (title, legend, scale, north arrow, units, student and tile IDs); clear to non-specialists without losing accuracy |
| D | High-quality visuals with minor issues |
| C | Adequate visuals; some hard to read or too technical |
| P | Visuals often unclear, unlabelled or cluttered |
| F | Visuals missing or misleading |

**I1 Your answers to questions (20 %, ULOs 2, 4) — individual**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Accurate, specific answers about your own results and the group's comparison; recognises limitations and evaluates a method choice or alternative explanation critically |
| D | Accurate answers with good judgement |
| C | Mostly accurate answers; limited reflection |
| P | Partly accurate answers |
| F | Cannot answer for your own part |

## 5. AT3 — Vegetation and land cover in your tile (individual report, 20 %)

**ULOs 2, 3, 4, 5 · Individual · 1500 words (± 10 %, 1350–1650) · Word document · Due Fri 17 Sep 2027, 11:59 pm (Week 8), the same day as the AT2 slides · Submit in Learnline**

**What it is.** A short scientific report on your own part of the group project: your group's topic in your tile, with a comparison of two methods. It is your own work, even though the topic is shared with your group.

**Structure (suggested words):**

| Section | Content | Words |
| -------------- | ---------------------------------------- | -------- |
| Title | Your student ID, tile ID and group topic | — |
| 1 Introduction | Why the topic matters in the Daly; your tile | 200 |
| 2 Data and methods | The data and methods you used, each justified with a reference, and the two methods you compare (see the topic table) | 350 |
| 3 Results | Your maps, numbers and their uncertainty for your tile (for topics B and C, the area-adjusted estimates with their 95 % confidence intervals and the number of sample points); the results of the two methods side by side | 450 |
| 4 Discussion | Which method works better for your tile, and why; how your tile compares with your group's tiles; limitations | 500 |
| References | At least 10 articles from Q1 journals published in 2017 or later, with DOIs (older methods papers, datasets and reports may be cited as well, but do not count towards the 10) | — |
| Appendix (not counted) | Links to your scripts; GenAI declaration | — |

Figures, tables, captions, references and the appendix do not count towards the word limit. Q1 means the journal is in the top quartile (Q1) of at least one of its subject categories in the SCImago Journal Rank (scimagojr.com) in the year of publication or the latest year listed. Several articles in the prac reading lists and the article review notes qualify, but check each journal's quartile yourself.

### AT3 rubric

**C1 Data and methods (20 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Data, periods and methods correct, fully described and justified with references; reproducible from the report and scripts |
| D | Correct, clearly described and justified |
| C | Mostly correct; justification limited |
| P | Incomplete or partly incorrect |
| F | Missing or incorrect |

**C2 Results with uncertainty (35 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Correct, complete results for your tile, with accuracy or uncertainty for each (topics B and C: area-adjusted areas and accuracies with 95 % confidence intervals, the sample size, and what that sample size means for the estimates); clear figures and tables |
| D | Correct and complete; uncertainty reported for most results, including area-adjusted estimates where the topic requires them |
| C | Mostly correct; uncertainty partly reported, or mapped (pixel-count) areas only where area-adjusted estimates are required |
| P | Incomplete or with errors |
| F | Missing, incorrect, or not for your tile |

**C3 Comparison of methods and discussion (25 %, ULOs 3, 4)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | The two methods are compared critically with evidence from your tile and the literature; the choice is well justified; your tile is compared with your group's tiles using the group's shared results, and the limitations are specific |
| D | A sound comparison and a justified choice; your tile is placed among the group's results; limitations discussed |
| C | A comparison mainly of numbers; limited justification; little use of the group's results |
| P | A weak comparison; choice asserted |
| F | No comparison |

**C4 Writing, figures and references (20 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Clear, concise scientific writing; publication-quality figures with titles, legends, units and captions; at least 10 Q1 journal articles from 2017 or later, correctly cited; within the word limit (1350–1650 words) |
| D | Clear writing and good figures; minor errors |
| C | Generally clear; figures adequate |
| P | Unclear in places; figures lack labels; references incomplete, or fewer than 10 Q1 articles from 2017 or later |
| F | Hard to follow; figures missing; unverifiable references; well outside the word limit |

**Feedback** on AT2 and AT3 is returned by Fri 1 Oct 2027, 12 days before the first AT4 orals.

## 6. AT4 — Your tile and the unit (individual oral examination, 50 %)

**ULOs 1, 2, 3, 5 · Individual · 15 minutes (10 minutes presenting, 5 minutes questions) · Your booked slot on Wed 13 Oct (Week 12) or Wed 20 Oct 2027 (Week 13), between 9:00 am and 1:30 pm. Weeks 12 and 13 have no teaching · In person (online only for an approved reason, camera on)**

**What it is.** You present to an examiner how your tile has changed and why, using what you did across the unit, and then answer questions. It is the final, secured assessment: it shows that the work and the understanding are your own.

**What to present** (up to 8 slides, all for your own tile):

1. **Land cover and change:** your land cover map with its area-adjusted accuracy and class areas (Prac 04 Activity 4.3), and how your tile changed (Pracs 04–05; with the area-adjusted change area from Prac 05 Activity 5.1 step 8 if your group topic was C, and optionally otherwise). If your group topic was B (land cover) or C (change), show how you improved that work with your AT2 and AT3 feedback; otherwise this part is new work.
2. **Clearing or fire:** the clearing in your tile over your clearing period (Prac 06, with the area-adjusted cleared area from Part D step 2 and any regrowth from the Prac 05 LandTrendr table for the same period), or the fire regime over your fire window (Prac 07).
3. **Drivers:** how far the change is linked to climate (your focus-year rainfall anomaly and at least one drought index, Prac 03) and to clearing or fire. If your group topic was A (seasonality and drought), show how you improved that work with your AT2 and AT3 feedback; otherwise this part is new work.
4. **The option your tile permits:** tiles differ (most are savanna woodland, some have floodplain, a few reach the coast), so present **one** of these options, the one your tile supports. Run the tile check first (Prac 08, Activity 8.5 step 1) and say why the option suits your tile and what it adds to your optical results.
   - (a) **Radar:** Sentinel-1 wet-season open-water inundation (a minimum estimate: flooded vegetation is missed), with statistics in linear units (Prac 08, Activity 8.1 step 8). Needs water seen on at least 100 ha, or wetland, in the tile check.
   - (b) **Lidar:** GEDI canopy height by land cover class (Prac 08, Activity 8.4). Needs at least 20 % tree cover and 100 GEDI footprints.
   - (c) **Surface water and wetlands:** the JRC water history and Sentinel-2 wet- and dry-season water (Prac 08, Activity 8.5 steps 8–9). Needs at least 100 ha where water was seen.
   - (d) **Mangrove change:** dieback and recovery from Landsat NDVI inside the c. 2000 mangrove extent, with the agreement between the 2000 and 2021 mangrove maps (Prac 08, Activity 8.6 steps 6–7). Coastal tiles with at least 50 ha of mangrove only.
   - (e) **Habitat suitability:** a species distribution model for your assigned species in your tile, with the spatial-block AUC (Prac 09, Activity 9.3). Any tile; if your species has fewer than 30 thinned presences, use the Gouldian finch and say so.
5. **Recommendation:** your advice for land managers, and how far it can be relied on.

You may also use any optional extension (E1–E3) as extra evidence; it is not required and earns no extra marks on its own.

**Questions (5 minutes).** The examiner asks you to: explain or justify one of your results or methods; open your saved script and explain one step; discuss the limitations of your work; and evaluate critically an alternative: how a different method, dataset, scale or threshold would change your result and your recommendation, with reference to the literature.

**Booking and submission.** Book one 15-minute slot in Learnline by Fri 1 Oct 2027. ENV306 and ENV506 orals share the two days (about 15 orals for each unit, roughly half on each day), so book early. Week 13 (Wed 20 Oct) falls in the CDU exam period: choose a slot that does not clash with your exams in other units. Upload your slides in Learnline by 9:00 am on the day of your oral. Bring your laptop, signed in to the Code Editor with your saved scripts.

**Conditions.** Keep your presentation to 10 minutes: the examiner stops it at 10 minutes so the questions get their full 5 minutes. You may use your slides, but no notes, during the questions. With an approved reason (for example, illness), you sit the oral in a make-up slot by Fri 29 Oct 2027.

### AT4 rubric

**C1 Results across the unit (30 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | All five parts correct and complete for your tile; accuracy and uncertainty reported, including area-adjusted areas and accuracies with 95 % confidence intervals for your land cover map, for your clearing if clearing is your part 2, and for your change map if your group topic was C; the part 4 option justified for your tile and used well |
| D | All five parts correct; uncertainty reported for most results, including the area-adjusted estimates for your land cover map |
| C | Most parts complete; uncertainty partly reported, or mapped (pixel-count) areas only where area-adjusted estimates are required |
| P | Several parts incomplete or with errors |
| F | Results missing, wrong or not for your tile |

**C2 Interpretation: drivers, scale and uncertainty (20 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Drivers weighed against alternative explanations; scale and uncertainty critically evaluated; links to the literature |
| D | Sound interpretation of drivers, scale and uncertainty |
| C | Reasonable but general interpretation |
| P | Mainly restates the results |
| F | No interpretation |

**C3 Methods and their justification (15 %, ULO 3)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Every method is appropriate and justified against an alternative; strengths and limits are weighed convincingly |
| D | Methods appropriate and justified |
| C | Methods mostly appropriate; justification limited |
| P | Some methods unsuitable or unjustified |
| F | Methods cannot be justified |

**C4 Recommendation (10 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A specific, defensible recommendation for land managers that follows from the results, with its confidence and conditions stated |
| D | A clear, supported recommendation with its confidence stated |
| C | A reasonable recommendation, partly supported |
| P | A vague or weakly supported recommendation |
| F | No recommendation |

**C5 Communication (10 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Clear, well-paced and within time; publication-quality maps and figures |
| D | Clear and within time; good figures |
| C | Generally clear; figures adequate |
| P | Hard to follow in places; well under time, or stopped at 10 minutes before the main points were made |
| F | Unclear; figures missing |

**C6 Answers and understanding of your code (15 %, ULOs 2, 3)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Accurate, confident answers; explains the chosen script step precisely and links it to the method; recognises limitations and evaluates an alternative critically, with evidence |
| D | Accurate answers; explains the step clearly |
| C | Mostly accurate answers; explains the step in general terms |
| P | Partly accurate answers; partial explanation of the step |
| F | Cannot answer core questions or explain the code |

## 7. Rules for all tasks

- **Academic integrity and AI.** Your personal tile and years, your saved scripts and their version history, the AT2 questions and the AT4 oral examination all show that the work is yours. This design follows TEQSA's *Assessment reform for the age of artificial intelligence* (Lodge et al., 2023).
  - *Generative AI permitted:* debugging code, grammar, and explaining error messages.
  - *Generative AI not permitted:* generating analysis, interpretation, figures or references.
  - Every written submission (AT1, AT3) includes a GenAI declaration.
- **Restricted data.** The crocodile survey data and floodplain shapefiles (Extension E1) come from Learnline only. Do not post them publicly; share your Earth Engine assets only with your markers.
- **Earth Engine quota.** Plan heavy runs early in a month (see [Datasets and troubleshooting](../reference/datasets-and-troubleshooting.md#earth-engine-compute-quota-free-projects)); the quota resets at the start of each month.
- **Extensions and special consideration** follow CDU policy; Learnline explains how to apply. Apply before the due date wherever you can.

---
[Home](../README.md) · [Schedule](../schedule-2027.md) · [Weekly guide](../weeks/README.md)
