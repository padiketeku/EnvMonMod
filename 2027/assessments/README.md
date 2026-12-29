[Home](../README.md) · [Schedule](../schedule-2027.md) · [Weekly guide](../weeks/README.md)

# ENV506 Summative assessment 2027

Charles Darwin University · Semester 2, 2027 · Wednesdays 9:00 am – 1:00 pm Darwin time · The marking rubrics below are also in Learnline.

## 1. Overview

There are four assessment tasks. Each one uses the pracs taught just before it, on **your own study tile** in the Daly River catchment (from `prac00`, Week 2). Classes end in Week 12. The final report is due one week later.

| Task | Description | Weight | ULOs | Length | Due |
| ----------------- | ---------------------- | -------- | -------- | ---------- | ------------ |
| **AT1** Vegetation condition of your study tile (report, individual) | Your tile, its NDVI time series and its vegetation trend (Pracs 01–02) | 10 % | 1, 5 | 1000 words (± 10 %) | Fri 6 Aug 2027, 11:59 pm (Week 3) |
| **AT2** Land cover and change in your tile (individual oral presentation) | Your land cover map, its accuracy, a comparison of classifiers and your transition matrix (Pracs 04–05) | 20 % | 2, 3, 5 | 15 min | Your booked slot in the Week 7, 8 or 9 lab (Wed 8, 15 or 22 Sep 2027) |
| **AT3** Monitoring disturbance in the Daly (group oral presentation, 2–3 students) | Your group's topic (land clearing, fire, water or canopy structure), each member's results for their own tile, and a joint management message (Pracs 05–08, 11) | 40 % | 2, 4, 5 | 30 min per group | Your group's slot in the Week 11 or 12 lab (Wed 6 or 13 Oct 2027) |
| **AT4** Scientific report on your tile (report, individual) | A scientific article that brings the unit together for your tile, with a recommendation for land managers | 30 % | 1, 2, 3, 5 | 3000 words (± 10 %) | Fri 22 Oct 2027, 11:59 pm (after Week 12) |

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
| 3 Evaluate modelling techniques |  | ✓ |  | ✓ |
| 4 Teamwork and professional judgement |  |  | ✓ |  |
| 5 Communication: maps, visualisations, reports | ✓ | ✓ | ✓ | ✓ |

**Grade bands** (every task and every criterion): HD 85–100 %, D 75–84 %, C 65–74 %, P 50–64 %, F below 50 %. A task's mark is the weighted sum of its criterion marks.

### Key dates

| Week | Date | What happens |
| -------- | ------------ | ---------------------------------------- |
| 2 | Wed 28 Jul | Run `prac00` in the lab: your study tile and its settings |
| 3 | Fri 6 Aug | **AT1 due** (11:59 pm) |
| 5 | Fri 20 Aug | AT1 feedback returned; book your AT2 slot in Learnline by today |
| — | 23–27 Aug | Semester break (no class) |
| 6 | Wed 1 Sep | AT3 groups formed in the lab; each group chooses its topic |
| 7, 8, 9 | Wed 8, 15, 22 Sep | **AT2** individual presentations, in booked slots during the lab |
| 10 | Wed 29 Sep | Guest lecture (9:00 am); AT2 make-ups (approved absences only) |
| 10 | Fri 1 Oct | AT2 feedback returned |
| 11 | Wed 6 Oct | **AT3**, groups 1–5, in the lab (10:00 am – 1:00 pm) |
| 12 | Wed 13 Oct | **AT3**, groups 6–9, in the lab (10:00 am – 1:00 pm); last class |
| — | Fri 22 Oct | **AT4 due** (11:59 pm) |

**For every task.** Use your own tile and years from `prac00`. In each script, set `USE_MY_TILE = true` where the script has it. Check that the Console shows your student number and tile (`MY ALLOCATION`) and your tile ID (`Running on`). Label every figure with your student ID and tile ID. Keep your scripts saved in your Owner repository: their version history shows your work.

## 2. AT1 — Vegetation condition of your study tile (report, 10 %)

**ULOs 1, 5 · Individual · 1000 words (± 10 %, 900–1100) · Due Fri 6 Aug 2027, 11:59 pm (Week 3) · Submit in Learnline**

**What it is.** A short report on the vegetation of your study tile: what the tile is like, how its greenness changes through the year, and whether it has been greening or browning. It uses the work you do in the labs of Weeks 1–3, and its feedback comes back before you start AT2.

**What to do:**

1. Run `prac00` (Prac 01, Activity 1.0) and note your tile ID and years.
2. Describe your tile from the Prac 01 imagery: land cover, rivers, roads, land use. Make a map of your tile.
3. Build the NDVI or EVI time series for your tile (Prac 01, Activity 1.3 step 5).
4. Map the vegetation trend for your tile with Sen's slope and the Mann–Kendall test (Prac 02, Activity 2.1 step 5, done in the Week 3 lab). Record the area greening and browning.
5. Write the report using the structure below.

**Structure (suggested words):**

| Section | Content | Words |
| -------------- | ---------------------------------------- | ----- |
| Title | Your student ID and tile ID | — |
| 1 Introduction and study area | Why vegetation condition matters in the Daly catchment; your tile (location, land cover, land use); a map labelled with your student ID and tile ID | 200 |
| 2 Data and methods | The imagery, index and dates you used; how the time series and the trend were calculated; why these methods suit the question | 250 |
| 3 Results | Your NDVI or EVI time series (figure) and your trend map (figure), with the area greening and browning | 300 |
| 4 Discussion | What explains the pattern (season, rainfall, fire, clearing, thickening); the main uncertainties (cloud, resolution, length of record) | 250 |
| References | At least five, with DOIs or stable URLs; at least three published since 2020 | — |

The figures, captions and references do not count towards the word limit.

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
| HD | Clear, concise scientific writing; figures with titles, legends, units and captions; at least five relevant, correctly cited references (three since 2020); within the word limit |
| D | Clear writing and good figures; minor citation or formatting errors |
| C | Generally clear; figures adequate; references meet the minimum |
| P | Unclear in places; figures lack labels; references incomplete |
| F | Hard to follow; figures missing; few or unverifiable references; well outside the word limit |

## 3. AT2 — Land cover and change in your tile (individual oral presentation, 20 %)

**ULOs 2, 3, 5 · Individual · 15 minutes (10 minutes presenting, 5 minutes questions) · Your booked slot in the lab (10:00 am – 1:00 pm) on Wed 8 Sep (Week 7), Wed 15 Sep (Week 8) or Wed 22 Sep 2027 (Week 9) · In person (online only for an approved reason, camera on)**

**What it is.** A short presentation, to one examiner, of the land cover map you made for your tile and the change between two dates. It uses Prac 04 (Week 5) and Prac 05 Activity 5.1 (Week 6), so everyone presents the same work, whichever week they choose.

**Booking.** Book one 15-minute slot in Learnline by Fri 20 Aug 2027. Each lab has nine slots. Presentations run in a separate room. Outside your slot, you take part in the lab as usual.

**What to present** (up to 6 slides, or your Code Editor):

1. Your Random Forest land cover map of your tile (Prac 04, Activity 4.1, with your own training polygons): the classes, the error matrix, overall, producer's and user's accuracy, and the area of each class.
2. A comparison of Random Forest with CART or SVM. Say which you trust for your tile, and why.
3. Two landscape metrics for your tile (Prac 04, Activity 4.2), and what they say about its pattern.
4. Your transition matrix between your two change-detection years (Prac 05, Activity 5.1). Say which transitions are real change and which may be classification error, and why.

**Questions (5 minutes).** The examiner asks you to justify one of your choices and to open your saved script and explain one step.

**Bring** your laptop, signed in to the Code Editor with your saved scripts.

**Missed presentation.** With an approved reason (for example, illness), you present in a make-up slot in the Week 10 lab (Wed 29 Sep 2027) or, if that is not possible, online within one week.

**Feedback** is returned by Fri 1 Oct 2027.

### AT2 rubric

**C1 Land cover map, accuracy and change (35 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | The map, accuracy measures, areas, metrics and transition matrix are correct and complete for your tile; real change is separated convincingly from classification error |
| D | Correct and complete; change and error discussed sensibly |
| C | Mostly correct; some gaps; change described rather than evaluated |
| P | Partly correct or incomplete; little evaluation of change |
| F | Missing, incorrect, or not for your tile |

**C2 Comparison and evaluation of methods (25 %, ULO 3)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | The classifiers are compared with evidence from your results and the literature; strengths, limits and assumptions are weighed, and the choice is well justified |
| D | A sound, evidence-based comparison and a justified choice |
| C | A comparison mainly of accuracy figures; limited justification |
| P | A limited comparison; choice asserted |
| F | No comparison |

**C3 Understanding of your code (20 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Explains the chosen step accurately, links it to the method, and shows where a reported value comes from in the script |
| D | Explains the step clearly and shows where a value comes from |
| C | Explains the step in general terms |
| P | Partial or partly incorrect explanation |
| F | Cannot explain the code |

**C4 Communication and answers (20 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Clear, well paced and within time; maps and figures are publication quality; answers are accurate and confident |
| D | Clear and within time; good figures; accurate answers |
| C | Generally clear; figures adequate; answers mostly accurate |
| P | Hard to follow in places, or well over or under time; answers partly accurate |
| F | Unclear; cannot answer the questions |

## 4. AT3 — Monitoring disturbance in the Daly (group oral presentation, 40 %)

**ULOs 2, 4, 5 · Groups of 2–3 · 30 minutes per group (20 minutes presenting, 10 minutes questions) · Your group's slot in the lab (10:00 am – 1:00 pm) on Wed 6 Oct (Week 11, groups 1–5) or Wed 13 Oct 2027 (Week 12, groups 6–9) · In person, to the class and two staff examiners**

**What it is.** Your group shows the class, acting as a catchment advisory group, how one kind of disturbance differs across the group's tiles, and what land managers should do about it. Each member presents the results for their own tile, and the group draws them together.

**Groups and topics.** Staff form groups of 2–3 in the Week 6 lab (Wed 1 Sep). Groups and presentation slots are posted in Learnline by Fri 3 Sep. Each group chooses one topic:

| Topic | What each member measures in their own tile | Pracs |
| --- | --- | --- |
| A Land clearing and regrowth | Clearing over your clearing period, and regrowth | 05 (Activity 5.2), 06 |
| B Fire regime | Fire frequency, season and severity over your fire window | 07 |
| C Surface water and floods | Wet-season inundation and its change between years | 08 |
| D Canopy structure | Canopy height by land cover, and its link to clearing or fire | 11 |

Prac 11 (topic D) is taught in Week 10, so groups that choose topic D present in Week 12.

**Format:**

1. **Introduction (about 2 minutes):** the topic, why it matters in the Daly, the group's tiles on one map, and who did what.
2. **Each member's results (about 5 minutes each):** your own tile, with your maps, numbers and their uncertainty. Each member presents their own part.
3. **Comparison and management message (about 3 minutes):** how the tiles differ and why; one clear message for land managers, and how far it can be relied on.
4. **Questions (10 minutes):** the examiners question each member on their own results, and may ask anyone about the comparison.

**Conditions.** AT3 is assessed in person. Each member presents and answers without notes, scripts or devices (the slides stay on screen). Everyone attends both presentation sessions as the audience.

**Submit in Learnline by 9:00 am on your presentation day:**

- the slides (one file per group);
- a one-page **contribution statement**, signed by every member, saying who did what.

**Marks.** 40 % of the AT3 mark is shared by the group (G1–G3) and 60 % is individual (I1–I3). If the contribution statement or the examiners show that a member did not contribute to the shared parts, staff may adjust that member's group mark after discussing it with the group. A member absent with an approved reason presents their part and answers questions to the examiners within one week, and receives the group's shared mark.

**Feedback** is returned by the Friday of your presentation week (Fri 8 Oct or Fri 15 Oct 2027), in time for AT4.

### AT3 rubric: group part (40 % of AT3)

**G1 Comparison and management message (20 %, ULOs 2, 4)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | The differences between tiles are explained with evidence and uncertainty; the management message follows from the results, is practical, and states its confidence and limits |
| D | A sound comparison with evidence; a clear, well-supported message |
| C | The tiles are compared, but descriptively; the message is reasonable but general |
| P | A limited comparison; the message is weakly linked to the results |
| F | No comparison or message |

**G2 Teamwork and coherence (10 %, ULO 4)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | One integrated presentation: the same methods, figure styles and terms across members; smooth hand-overs; on time; roles clear and fair |
| D | Well integrated, with minor inconsistencies; on time |
| C | The parts fit together but read as separate talks; roughly on time |
| P | Weakly integrated; inconsistent figures or terms; well over or under time |
| F | No evident teamwork |

**G3 Visual communication for a mixed audience (10 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Maps and figures are publication quality (title, legend, scale, north arrow, units, student and tile IDs); the message is clear to non-specialists without losing accuracy |
| D | High-quality visuals; clear for both audiences, with minor issues |
| C | Adequate visuals; some figures hard to read or too technical |
| P | Visuals often unclear, unlabelled or cluttered |
| F | Visuals missing or misleading |

### AT3 rubric: individual part (60 % of AT3)

**I1 Your own-tile results (35 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Correct, complete results for your tile and topic, quantified with their uncertainty, and interpreted with evidence |
| D | Correct and complete; uncertainty reported; minor gaps |
| C | Mostly correct; uncertainty partly reported |
| P | Incomplete or with errors |
| F | Missing, incorrect, or not for your tile |

**I2 Communication of your part (10 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Clear, confident and well paced; explains technical results in plain language without losing accuracy |
| D | Clear and well paced |
| C | Generally clear; some jargon or uneven pacing |
| P | Hard to follow in places |
| F | Unclear, or reads the slides throughout |

**I3 Answers to questions (15 %, ULOs 2, 4)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Accurate, specific answers about your own results and the group's comparison; recognises limitations and shows sound professional judgement |
| D | Accurate answers with good judgement |
| C | Mostly accurate answers; limited reflection |
| P | Partly accurate answers |
| F | Cannot answer for your own part |

## 5. AT4 — Scientific report on your tile (report, 30 %)

**ULOs 1, 2, 3, 5 · Individual · 3000 words (± 10 %, 2700–3300) · Due Fri 22 Oct 2027, 11:59 pm (one week after the last class) · Submit in Learnline**

**What it is.** A scientific article on how your tile has changed and why, written for the scientific reviewers of the catchment advisory group. It brings together what you did in the unit and improves it with your AT1–AT3 feedback.

**What your report must contain** (all for your own tile):

1. **Land cover and change:** your land cover map, its accuracy and your change analysis (from AT2, improved).
2. **Your AT3 topic in your tile:** clearing and regrowth, fire, water or canopy structure.
3. **Drivers:** how far the change is linked to climate (rainfall and drought, Prac 03) and to disturbance (clearing or fire, Pracs 06–07), with effect sizes or numbers.
4. **Radar or lidar:** at least one result from Sentinel-1 or GEDI (Prac 08, 10 or 11), and what it adds to the optical results.
5. **A comparison of two methods** for one of your analyses, for example Random Forest vs SVM, LandTrendr vs CCDC, or MODIS vs FireCCI burned area. Say which works better for your tile, and why.
6. **A recommendation for land managers** (for example on clearing, fire management or water), and how far it can be relied on.

You may also use one of the self-paced Pracs 09, 12 or 13 as an additional analysis.

**Format.** Follow the MDPI *Remote Sensing* template. Figures and tables carry the results; put method details in the appendix. You may refer to your group's AT3 comparison, with acknowledgement, but every analysis you report must be your own.

**Structure (suggested words):**

| Section | Content | Words |
| -------------- | ---------------------------------------- | ----- |
| Abstract | Question, methods, key numbers with uncertainty, recommendation | 200 |
| 1 Introduction | Literature review of the problem and methods; aims | 450 |
| 2 Methods | Study area (your tile), data, and each method, justified with a reference | 650 |
| 3 Results | Items 1–5 above, with uncertainty (figures and tables do most of the work) | 700 |
| 4 Discussion | Interpretation and drivers; the method comparison; scale; limitations; comparison with the literature | 700 |
| 5 Conclusion and recommendation | Item 6 above | 300 |
| References | Every reference with a DOI or stable URL | — |
| Appendix (not counted) | Links to your scripts; a table of three check values at the coordinates given in Learnline; method details; a short table showing how you used your AT1–AT3 feedback; GenAI declaration | — |

**Your numbers.** Markers can re-run your scripts and check the three values in your appendix. Numbers you presented in AT2 or AT3 should match your report, or you should explain the change (for example, a corrected classification).

### AT4 rubric

**C1 Introduction and literature (10 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A critical, well-synthesised review of the problem and methods that identifies a gap; aims follow directly from it |
| D | A sound review with clear aims |
| C | A relevant review, mostly descriptive; aims stated |
| P | Limited review; aims vague |
| F | No meaningful review or aims |

**C2 Methods and method comparison (20 %, ULO 3)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Every method is appropriate, justified with a reference, and reproducible from the report and appendix; the comparison of two methods is well designed and critically evaluated |
| D | Methods appropriate, justified and reproducible; a sound comparison |
| C | Methods appropriate; justification, reproducibility or comparison uneven |
| P | Some methods unsuitable or poorly described; a weak comparison |
| F | Methods missing, unsuitable or not reproducible; no comparison |

**C3 Results with uncertainty (25 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Items 1–5 complete and correct for your tile; accuracy and uncertainty reported for each result; radar or lidar evidence used well |
| D | Items 1–5 complete and correct; uncertainty reported for most results |
| C | Most items complete; uncertainty partly reported |
| P | Several items incomplete or with errors |
| F | Results missing, wrong or not for your tile |

**C4 Discussion: interpretation, drivers, scale and limitations (20 %, ULOs 1, 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Insightful interpretation; drivers weighed against alternative explanations; scale and uncertainty critically evaluated; compared with the literature; limitations specific |
| D | Sound interpretation; drivers, scale and limitations discussed |
| C | Reasonable interpretation; drivers and limitations general |
| P | Mainly restates the results |
| F | No meaningful discussion |

**C5 Recommendation and conclusion (10 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A specific, defensible recommendation for land managers that follows from the results, with its confidence and conditions stated |
| D | A clear, supported recommendation with its confidence stated |
| C | A reasonable recommendation, partly supported |
| P | A vague or weakly supported recommendation |
| F | No recommendation |

**C6 Presentation: figures, writing and references (15 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Publication-quality figures and maps (title, legend, scale, north arrow, units, student and tile IDs); clear, concise scientific writing; follows the template; complete appendix; correct references; within the word limit |
| D | High-quality figures and clear writing; minor formatting or citation issues |
| C | Adequate figures and writing; some formatting issues |
| P | Figures or writing often unclear; appendix incomplete |
| F | Poorly presented; references unverifiable; appendix missing; well outside the word limit |

## 6. Rules for all tasks

- **Academic integrity and AI.** Your personal tile and years, your saved scripts and their version history, the in-person presentations and the check values in AT4 all show that the work is yours. This design follows TEQSA's *Assessment reform for the age of artificial intelligence* (Lodge et al., 2023).
  - *Generative AI permitted:* debugging code, grammar, and explaining error messages.
  - *Generative AI not permitted:* generating analysis, interpretation, figures or references.
  - Every written submission (AT1, AT4) includes a GenAI declaration.
- **Restricted data.** The crocodile survey data and floodplain shapefiles (Prac 09) come from Learnline only. Do not post them publicly; share your Earth Engine assets only with your markers.
- **Earth Engine quota.** Plan heavy runs early in a month (see [Datasets and troubleshooting](../reference/datasets-and-troubleshooting.md#earth-engine-compute-quota-free-projects)); the quota resets at the start of each month.
- **Extensions and special consideration** follow CDU policy; apply through Learnline before the due date.

---
[Home](../README.md) · [Schedule](../schedule-2027.md) · [Weekly guide](../weeks/README.md)
