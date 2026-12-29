[Home](../README.md) · [Schedule](../schedule-2027.md) · [Weekly guide](../weeks/README.md)

# ENV506 Summative assessment 2027

Charles Darwin University · Semester 2, 2027 · Wednesdays 9:00 am – 1:00 pm Darwin time · The marking rubrics below are also in Learnline.

## 1. Overview: one project, four steps

All four assessment tasks are steps in **one project** on the Daly River Catchment:

1. you plan the project (AT1);
2. you defend your methods (AT2);
3. your group presents its results (AT3);
4. you write the final scientific report (AT4).

Each task builds on the one before, and you use the feedback from each task in the next. **AT3 and AT4 are the major tasks (70 %) and are secured**, so that the marks show your own learning: you present and answer questions on AT3 in person, and an in-person viva checks that you understand your AT4 report.

| Task | Description | Weight | ULOs | Length | Due |
| ------------- | ---------------------- | ------- | ------- | -------- | ------------ |
| AT1 Project proposal report | Individual. Your question, data, methods, validation and timeline for your tile within your group's project | 10 % | 1, 5 | 1000 words (± 10 %) | Fri 6 Aug 2027, 11:59 pm (Week 3) |
| AT2 Oral defence of project methodology | Individual. You present your methods and first results, then defend your choices in questions | 20 % | 2, 3 | 15 minutes (10 presenting, 5 questions) | Your booked slot on Wed 8, 15 or 22 Sep 2027 (Week 7, 8 or 9), between 10:00 am and 1:00 pm |
| AT3 Group oral presentation of project results (secured) | Group of 2–3, in person. Each member presents their own-tile results; the group compares its tiles and makes a joint recommendation; each member is questioned individually | 40 % | 2, 4, 5 | 45 minutes per group | Your group's booked slot: Wed 6 Oct (Week 11), 9:00 am – 1:00 pm, or Wed 13 Oct 2027 (Week 12), 9:50 am – 1:00 pm |
| AT4 Scientific report for the final project (secured) | Individual. A scientific article on your tile, graded on the report; a 15-minute in-person viva checks that you understand it (the viva has no marks, but if you cannot show your understanding, your AT4 mark is halved) | 30 % | 1, 2, 3, 5 | 3000 words (± 10 %); viva 15 minutes | Report Fri 22 Oct 2027, 11:59 pm; viva in your booked slot, Mon 25 – Fri 29 Oct 2027 (both in the CDU exam period, after teaching ends) |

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
| 5 Communication: maps, visualisations, reports | ✓ |  | ✓ | ✓ |

**Grade bands** (every task and every criterion): HD 85–100 %, D 75–84 %, C 65–74 %, P 50–64 %, F below 50 %. A task's mark is the weighted sum of its criterion marks.

## 2. The project

### Scenario

The Daly River Catchment is under growing pressure from land clearing for agriculture, changing fire regimes and a variable climate. It also holds valued river and floodplain ecosystems, and it is Country of deep cultural significance to its Traditional Owners. A catchment advisory group has commissioned a satellite monitoring program. Your group is one of its analysis teams. The advisory group, its program manager and the decisions they face are hypothetical. Real policies, plans and legislation can be cited as background, but the scenario does not describe any real agency's decisions.

### Groups and tiles

- In the **Week 2 lab**, staff place you in a group of 2–3 ENV506 students, and your group chooses **one project question** (below).
- **You work on your own 20 km tile.** Run [`prac00`](../scripts/prac00_my_study_tile.js) with your student number in the Week 2 lab and copy your values into the first lines of your results log: tile ID, change-detection years, focus year, clearing period, fire window and the settings for the self-paced pracs. Every number you report must be for your tile and your years.
- **Shared by the group:** the question, the comparison of the group's tiles, the joint recommendation and the AT3 presentation.
- **Your own work:** the AT1 proposal, the AT2 defence, your own-tile analysis and its part of AT3, and the AT4 report.

> **Before you start any task, check your assigned values.** In every script, set `USE_MY_TILE = true` where the script has it, and check that the Console shows your student number and tile (`MY ALLOCATION`) and your tile ID (`Running on`). Check that the years the script prints are the ones in your results log.

### Project questions (choose one per group)

1. **Clearing and recovery.** How much woody vegetation was cleared in your tiles over your clearing periods, how much has regrown, and what explains the differences between tiles?
2. **Fire and vegetation condition.** Has the fire regime changed in your tiles over your fire windows, and how is it related to vegetation condition trends?
3. **Water and wetlands.** How do wet-season inundation and wetland or riparian vegetation vary between your tiles and years, and what drives the variation?
4. **Canopy structure and disturbance.** How do canopy height and land cover pattern differ between your tiles, and how are they related to clearing and fire history?

### The six elements every project contains (each student, own tile)

| Element | What you produce | Pracs |
| -------- | ------------------------------------- | ----- |
| 1 Baseline | A Random Forest land cover map of your tile from your own training and validation points; error matrix; producer's and user's accuracy; area-adjusted accuracy and area with 95 % confidence intervals (Olofsson et al., 2014) | 04 |
| 2 Change | The change your question asks about, detected and quantified over your assigned period, with the Element 1 uncertainty carried into the estimate | Q1: 05, 06 · Q2: 02, 07 · Q3: 08 · Q4: 05–07, 11 |
| 3 Drivers | A test of how far the change is associated with climate, fire and clearing, with effect sizes (e.g. slopes, correlations or differences, with their uncertainty) | 02, 03, 06, 07 |
| 4 Multi-source | Data from at least two sensor families: optical plus SAR (Sentinel-1) or lidar (GEDI) | 08, 10, 11 |
| 5 Model evaluation | For one step, a comparison of at least two modelling techniques (e.g. Random Forest vs SVM; LandTrendr vs CCDC; GEDI height from Random Forest vs a simpler model), and a sensitivity test of one key parameter; justify your choice | 04, 05, 11 |
| 6 Recommendation | Advice for a named NT decision (e.g. a clearing permit, a fire management plan, a water allocation), and how far it can be relied on | All |

Pracs 12, 13 and 09 are self-paced: the Week 11 and 12 classes are used for AT3, so you work through these pracs on your own, with their recorded walkthroughs in Learnline and a drop-in help session. They are not required for the project, but you may use one of them in AT4 as an additional analysis.

**Justify every key method.** For each method, write one or two sentences saying why you chose it for these data and this question, with a reference, and name its main limitation: *I used [method] because [reason] (Author, year); its main limitation here is [limitation].* Each prac page's **Why these methods** table is a starting point, but read and cite the original source.

### Timeline

| Week | Date | What happens |
| ---- | ---------- | ---------------------------------------- |
| 1 | Wed 21 Jul | Project briefing (lecture); Earth Engine set-up |
| 2 | Wed 28 Jul | `prac00`: your tile and values; groups formed; group chooses its question |
| 3 | Fri 6 Aug | **AT1 due** (11:59 pm) |
| 5 | Fri 20 Aug | AT1 feedback returned; book your AT2 slot by today |
| — | 23–27 Aug | Semester break (no class) |
| 7 | Wed 8 Sep | **AT2**, session 1 (groups 1–3; 15-minute booked slots during the lab, 10:00 am – 1:00 pm) |
| 8 | Wed 15 Sep | **AT2**, session 2 (groups 4–6; booked slots, 10:00 am – 1:00 pm) |
| 9 | Wed 22 Sep | **AT2**, session 3 (groups 7–9; booked slots, 10:00 am – 1:00 pm) |
| 10 | Wed 29 Sep | AT2 make-ups (approved absences only) |
| 10 | Fri 1 Oct | AT2 feedback returned |
| 11 | Wed 6 Oct | **AT3**, groups 1–5 (9:00 am – 1:00 pm); Week 11 lecture recorded; Prac 12 self-paced; AT3 feedback for groups 1–5 by Fri 8 Oct |
| 12 | Wed 13 Oct | Guest lecture (9:00–9:45 am); **AT3**, groups 6–9 (9:50 am – 1:00 pm); Pracs 13 and 09 self-paced; AT3 feedback for groups 6–9 by Fri 15 Oct; book your AT4 viva by Fri 15 Oct |
| Exam period | Fri 22 Oct | **AT4 report due** (11:59 pm) |
| Exam period | Mon 25 – Fri 29 Oct | **AT4 vivas** (15-minute booked slots) |

Groups and session times are posted in Learnline by Fri 30 Jul 2027 (Week 2).

## 3. AT1 — Project proposal report (10 %)

**ULOs 1, 5 · 1000 words (± 10 %, 900–1100) · Individual · Due Fri 6 Aug 2027, 11:59 pm (Week 3) · Submit in Learnline**

**Purpose.** To plan your part of the group project, before most methods are taught, so that you start with a clear question, and so that the feedback reaches you before AT2. Plan from the Week 1–2 lectures and the prac pages, which are all available from Week 1.

**What to do:**

1. With your group, agree the group's question (Week 2 lab).
2. Run `prac00` and record your tile and values. Look at your tile in Pracs 01–02: land cover, rivers, roads, an NDVI time series.
3. Write your own question for your tile within the group's question.
4. For each of the six elements, read the prac pages listed above and choose the data and method you plan to use.
5. Write the proposal using the structure below.

**Structure (suggested words):**

| Section | Content | Words |
| -------------- | ---------------------------------------- | ----- |
| Title, student ID, tile ID, group question | — | — |
| 1 Problem and significance | Your question for your tile, why it matters, and who would use the answer | 200 |
| 2 Study area | Your tile: location, land cover, land use, rivers; a Code Editor map of your tile labelled with your student ID and tile ID | 150 |
| 3 Data and methods | A planning table: for each element (1–6), the data (sensor, product, resolution, dates) and the method; one sentence of justification per method, with a reference | 350 |
| 4 Uncertainty, scale and validation | The main sources of uncertainty you expect (classification error, data gaps, cloud, scale and resolution) and how you will validate each element | 200 |
| 5 Timeline | The work you will complete by AT2, AT3 and AT4 | 100 |
| References | At least eight, with DOIs or stable URLs; at least five published since 2020 | — |

The planning table counts towards the word limit; the map, its caption and the references do not.

### AT1 rubric

**C1 Problem framing and significance (20 %, ULOs 1, 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A specific, answerable question for your tile, clearly within the group question; significance argued from the literature for a named user |
| D | A specific question with clear significance and a named user; minor gaps in the argument |
| C | A clear question; significance stated but general |
| P | A question that is broad or partly answerable; significance asserted, not argued |
| F | No clear question, or not linked to the tile or the group question |

**C2 Data and methods plan (30 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | All six elements planned with appropriate data and methods, each justified with a reference; alternatives considered; the plan is feasible in the time |
| D | All six elements planned and justified; minor gaps in justification or feasibility |
| C | All six elements planned; justification uneven |
| P | Most elements planned; some data or methods unsuitable or unjustified |
| F | Several elements missing or unsuitable |

**C3 Uncertainty, scale and validation (25 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | The main sources of uncertainty and scale effects are identified for your tile and data, with a credible validation design for each element |
| D | Main sources identified with validation for most elements |
| C | Uncertainty and validation addressed, but generically |
| P | Uncertainty or validation mentioned briefly |
| F | Not addressed |

**C4 Communication, map and references (25 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Clear, concise and well structured; a publication-quality labelled map; at least eight relevant, correctly cited references (five since 2020); within the word limit |
| D | Clear and well structured; a good map; references meet the requirement with minor citation errors |
| C | Generally clear; the map is adequate; references meet the minimum |
| P | Some unclear writing; the map lacks labels; references incomplete |
| F | Hard to follow; no map; few or unverifiable references; well outside the word limit |

## 4. AT2 — Oral defence of project methodology (20 %)

**ULOs 2, 3 · 15 minutes (10 minutes presenting, 5 minutes questions) · Individual · Your booked slot on Wed 8 Sep (Week 7), Wed 15 Sep (Week 8) or Wed 22 Sep 2027 (Week 9), between 10:00 am and 1:00 pm · In person (online only for an approved reason, camera on)**

**Purpose.** To show that your methods are sound and that you can justify them, while there is still time to change them.

**On your session day.** The lecture runs as usual. During the lab, one examiner runs the defences in a separate room. Your session (Week 7, 8 or 9) is set by your group and posted in Learnline by Fri 30 Jul; book your 15-minute slot within it in Learnline by Fri 20 Aug 2027. Outside your slot, take part in the lab.

**Format:**

- **10 minutes, you present** (up to 6 slides, or your Code Editor):
  - your question;
  - your methods for all six elements, updated after the AT1 feedback;
  - your **first results**: Element 1 (your baseline map and its error matrix) and one other result made with a method taught by Week 6, that is from Pracs 01–04 or Prac 05 Activity 5.1. For example: the vegetation condition trend of your tile (Prac 02), its rainfall and drought record (Prac 03, Element 3), or your transition matrix as a first change estimate (Prac 05, Element 2). The requirement is the same in all three sessions;
  - what you will do next, up to AT3.
- **5 minutes, questions.** The examiner asks you:
  - to justify one of your methods against an alternative the examiner proposes;
  - to open your saved script and explain one step.

**Bring:**

- your saved scripts (Owner repository) and their version history;
- your results log;
- a one-page methods summary (submitted in Learnline by 9:00 am on the day of your defence).

**Checkpoint record.** The examiner records your key values (for example your woodland area and its 95 % confidence interval, and the value of your other first result). Your AT3 and AT4 numbers must match these, or you must explain the change.

**Missed defence.** With an approved reason (for example, illness), you defend in a make-up slot in the Week 10 lab (Wed 29 Sep 2027) or, if that is not possible, online within one week of your session.

### AT2 rubric

**C1 Methods and first results (30 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Methods for all six elements are appropriate and complete; first results for Element 1 and one more element are correct, for your tile, with accuracy reported |
| D | Methods appropriate and complete; first results correct with minor issues |
| C | Methods mostly appropriate; first results present with some errors or gaps |
| P | Methods partly appropriate; first results incomplete or for the wrong area or years |
| F | Methods unsuitable or missing; no first results |

**C2 Justification and evaluation of methods (30 %, ULO 3)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Every choice is justified against a real alternative, with evidence and references; trade-offs (accuracy, resolution, assumptions, cost) are weighed convincingly |
| D | Choices justified against alternatives with evidence; most trade-offs discussed |
| C | Choices justified, but mainly by description rather than comparison |
| P | Justification limited to "it was used in the prac" |
| F | Choices cannot be justified |

**C3 Understanding of your code (20 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Explains the chosen step accurately, links it to the method, and shows where a reported value comes from in the script; version history shows steady work |
| D | Explains the step clearly and shows where a value comes from |
| C | Explains the step in general terms |
| P | Partial or partly incorrect explanation |
| F | Cannot explain the code |

**C4 Response to questions and plan (20 %, ULO 3)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Answers are accurate and reflective; recognises the limitations of the method; the plan to AT3 is specific and feasible |
| D | Answers accurate; a sensible plan |
| C | Answers mostly accurate; the plan is general |
| P | Answers partly accurate; little planning |
| F | Cannot answer core questions; no plan |

## 5. AT3 — Group oral presentation of project results (40 %, secured)

**ULOs 2, 4, 5 · 45 minutes per group (up to 30 minutes presenting, then 15 minutes of questions) · Groups of 2–3 · Your group's booked slot: Wed 6 Oct (Week 11, 9:00 am – 1:00 pm) or Wed 13 Oct 2027 (Week 12, 9:50 am – 1:00 pm) · In person**

**Purpose.** To present your project's results to the advisory group, which includes specialist reviewers and non-specialist managers. The presentation must work for both.

**Format:**

1. **Group introduction (about 4 minutes):** the question and why it matters, the group's tiles on one map, and who did what.
2. **Each member's results (about 7 minutes each):** your own tile, Elements 1–5, with the uncertainty of each result; presented by you.
3. **Group comparison and recommendation (about 5 minutes):**
   - what is similar and different across the group's tiles, and why;
   - the joint recommendation for a named NT decision (Element 6), and how far it can be relied on.
4. **Questions (15 minutes):** the examiners question each member individually on their own tile's analysis, and may ask any member about any part.

**Secured conditions.** AT3 is held in person, in the lab, in front of at least two staff examiners.

- Each member presents their own part and answers questions without notes, scripts or devices (the slides stay on screen).
- A member who is absent without an approved reason, or who cannot answer for their own part, does not receive the individual part of the mark.
- The examiners add each member's key values to the checkpoint record.

**Submit in Learnline by 9:00 am on the day of your session:**

- the slides (one file per group);
- a one-page **contribution statement**, signed by every member, saying who did what.

**Feedback.** Your AT3 marks and feedback are returned in Learnline by the Friday of your presentation week (Fri 8 Oct or Fri 15 Oct 2027), so you can use them in AT4.

**Marks.** 40 % of the AT3 mark is shared by the group (G1–G3) and 60 % is individual (I1–I3). If the contribution statement or the examiners' observation shows that a member did not contribute to the shared parts, staff may adjust that member's share of the group mark, after discussing it with the group.

### AT3 rubric: group part (40 % of AT3)

**G1 Question, cross-tile comparison and joint recommendation (20 %, ULOs 2, 4)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | The comparison explains the differences between tiles with evidence and uncertainty; the recommendation follows from it, names a real decision, and states its confidence and limits |
| D | A sound comparison with evidence; a clear, well-supported recommendation |
| C | The tiles are compared, but descriptively; the recommendation is reasonable but general |
| P | A limited comparison; the recommendation is weakly linked to the results |
| F | No comparison or recommendation |

**G2 Collaboration and coherence (10 %, ULO 4)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | One integrated argument: consistent methods, figures and terms across members; smooth hand-overs; on time; roles clear and fair |
| D | Well integrated with minor inconsistencies; on time |
| C | Parts fit together, but read as separate talks; roughly on time |
| P | Weakly integrated; inconsistent figures or terms; over or under time |
| F | No evident collaboration |

**G3 Visual communication for a mixed audience (10 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Maps and figures are publication quality (title, legend, scale, north arrow, units, student and tile IDs); the key message is clear to non-specialists without losing technical accuracy |
| D | High-quality visuals; clear for both audiences, with minor issues |
| C | Adequate visuals; some figures are hard to read or too technical |
| P | Visuals often unclear, unlabelled or cluttered |
| F | Visuals missing or misleading |

### AT3 rubric: individual part (60 % of AT3)

**I1 Your own-tile results (35 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Elements 1–5 complete and correct for your tile; change and drivers quantified with uncertainty; at least two sensor families used well; the model comparison is insightful |
| D | Elements 1–5 complete and correct; uncertainty reported; minor gaps |
| C | Most elements complete; uncertainty partly reported |
| P | Several elements incomplete or with errors |
| F | Results missing, not for your tile, or not consistent with your checkpoint record (unexplained) |

**I2 Communication of your part (10 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Clear, confident and well paced; explains technical results in plain language without losing accuracy |
| D | Clear and well paced |
| C | Generally clear; some jargon or uneven pacing |
| P | Hard to follow in places |
| F | Unclear, or reads from the slides throughout |

**I3 Answers to questions (15 %, ULOs 2, 4)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Accurate, specific answers about your own analysis and the group's; recognises limitations and exercises sound professional judgement |
| D | Accurate answers with good judgement |
| C | Mostly accurate answers; limited reflection |
| P | Partly accurate answers |
| F | Cannot answer for your own part |

## 6. AT4 — Scientific report for the final project (30 %, secured)

**ULOs 1, 2, 3, 5 · 3000 words (± 10 %, 2700–3300) · Individual · Report due Fri 22 Oct 2027, 11:59 pm · Viva 15 minutes, in person, in your booked slot, Mon 25 – Fri 29 Oct 2027 (both in the CDU exam period, after teaching ends) · Submit in Learnline**

**Purpose.** To report your project for your tile as a submission-ready scientific article for the advisory group's scientific reviewers, using what you learned from the AT1–AT3 feedback.

**Format.** Follow the MDPI *Remote Sensing* template. Figures and tables carry the results; put method details in the appendix. You may refer to the group's comparison (AT3), with acknowledgement, but every analysis you report must be your own and for your own tile.

**Structure (suggested words):**

| Section | Content | Words |
| -------------- | ---------------------------------------- | ----- |
| Abstract | Question, methods, key numbers with uncertainty, recommendation | 200 |
| 1 Introduction | Literature review of the problem and methods; aims and objectives | 450 |
| 2 Methods | Study area (your tile), data, and the method for each element, each justified with a reference | 600 |
| 3 Results | Elements 1–5, with uncertainty (figures and tables do most of the work) | 650 |
| 4 Discussion | Interpretation and attribution; comparison with the literature and with the group's tiles; scale; limitations | 750 |
| 5 Conclusion and recommendation | Element 6: the advice, for a named decision, and how far it can be relied on | 350 |
| References | Every reference with a DOI or stable URL | — |
| Appendix (not counted) | Script links; results log with three check values at staff-specified coordinates; version history across at least three dates; a response-to-feedback table (AT1–AT3); method details; GenAI declaration | — |

**Numbers must agree.** Numbers that appear in more than one place must agree with each other, with your AT2 checkpoint record and with your AT3 results, or you must explain the difference.

**Secured by a viva.** AT4 is graded on your report only. After you submit, you have a 15-minute in-person viva on it. The viva carries no marks: it checks that you understand the report you submitted. If you cannot show that, your AT4 mark is halved (see below).

**When and where.** Book a 15-minute slot in Learnline by Fri 15 Oct 2027; choose a time that does not clash with your exams in other units. Vivas run Mon 25 – Fri 29 Oct 2027, in person. An online viva, with your camera on, is possible only for an approved reason.

**Bring:** your laptop, signed in to the Earth Engine Code Editor with your saved scripts; your results log; and a copy of your report (on screen or printed).

**What happens in the viva:**

1. The examiner chooses two or three items from your report: for example a result, a figure, a method decision or a number.
2. You explain each one: what you did, why, and what it shows.
3. You open your saved script and reproduce one value from your report (for example an area, an accuracy or a trend).
4. You answer one or two questions on the limitations of your work and your recommendation.

The examiner is checking understanding, not presentation. Nervousness, accent and pace do not count against you, and you may look at your report and results log during the viva.

**What counts as showing your understanding.** You can explain the chosen items in your own words, you can reproduce the value (or explain clearly why it differs), and your report's numbers match your checkpoint record from AT2 and AT3, or you can account for any difference.

**Outcome and penalty:**

| Viva outcome | What it means | Effect on your AT4 mark |
| ------------- | ---------------------------------------- | ------------------------- |
| Satisfactory | You show that you understand your report | Your report mark stands |
| Not satisfactory | You cannot explain the chosen items or reproduce the value, or your numbers do not match your checkpoint record and you cannot account for it | Your AT4 mark is halved (for example, a report marked 80/100 becomes 40/100) |
| Concern about authorship | The viva suggests the work may not be your own | Your AT4 mark is halved, and the matter is referred under CDU's academic integrity policy |
| Did not attend | No viva without an approved reason | Treated as not satisfactory |

The examiner tells you the outcome at the end of the viva and records it, with the reasons, in Learnline. If you are unwell or have another approved reason, you do the viva in a make-up slot within one week.

### AT4 rubric (the report; criterion weights are % of the AT4 mark)

**C1 Introduction and literature (10 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A critical, well-synthesised review of the problem and the methods that identifies a gap; aims follow directly from it |
| D | A sound review with clear aims |
| C | A relevant review, mostly descriptive; aims stated |
| P | Limited review; aims vague |
| F | No meaningful review or aims |

**C2 Methods: appropriate, justified, reproducible (20 %, ULO 3)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Every method is appropriate, justified against an alternative with a reference, and reproducible from the description and appendix; the model comparison and sensitivity test are well designed |
| D | Methods appropriate, justified and reproducible, with minor gaps |
| C | Methods appropriate; justification or reproducibility uneven |
| P | Some methods unsuitable or poorly described |
| F | Methods missing, unsuitable or not reproducible |

**C3 Results with uncertainty (25 %, ULO 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Elements 1–5 complete, correct and consistent; area-adjusted estimates with 95 % confidence intervals carried through; multi-source evidence used well; effect sizes reported |
| D | Elements 1–5 complete and correct; uncertainty reported for most results |
| C | Most elements complete; uncertainty partly reported |
| P | Several elements incomplete or with errors |
| F | Results missing, wrong, or inconsistent with the checkpoint record (unexplained) |

**C4 Discussion: interpretation, attribution, scale and limitations (20 %, ULOs 1, 2)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Insightful interpretation; attribution is weighed against alternative explanations; scale and uncertainty effects are critically evaluated; compared with the literature and the group's tiles; limitations are specific |
| D | Sound interpretation and attribution; scale, uncertainty and limitations discussed |
| C | Reasonable interpretation; attribution and limitations general |
| P | Mainly restates results; little attribution or critique |
| F | No meaningful discussion |

**C5 Recommendation and conclusion (10 %, ULO 1)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | A specific, defensible recommendation for a named NT decision, clearly following from the results, with its confidence and conditions stated |
| D | A clear, supported recommendation with its confidence stated |
| C | A reasonable recommendation, partly supported |
| P | A vague or weakly supported recommendation |
| F | No recommendation |

**C6 Presentation: figures, maps, writing and references (15 %, ULO 5)**

| Grade | Descriptor |
| ------ | -------------------------------------------------- |
| HD | Publication-quality figures and maps (title, legend, scale, north arrow, units, student and tile IDs); clear, concise scientific writing; follows the template; complete appendix; correct references; within the word limit |
| D | High-quality figures and clear writing; minor formatting or citation issues |
| C | Adequate figures and writing; some formatting issues |
| P | Figures or writing often unclear; appendix incomplete |
| F | Poorly presented; references unverifiable; appendix missing; well outside the word limit |

## 7. Rules for all tasks

- **Academic integrity and AI.** Personalised tiles and years, re-runnable check values, version history, the oral defence, the secured AT3 and the AT4 viva all show that the work is yours. This design follows TEQSA's *Assessment reform for the age of artificial intelligence* (Lodge et al., 2023).
  - *Generative AI permitted:* debugging code, grammar, and explaining error messages.
  - *Generative AI not permitted:* generating analysis, interpretation, figures or references.
  - Every written submission includes a GenAI declaration.
- **Restricted data.** The crocodile survey data and floodplain shapefiles (Prac 09) come from Learnline only. Do not post them publicly; share your Earth Engine assets only with your markers.
- **Earth Engine quota.** Plan heavy runs early in a month (see [Datasets and troubleshooting](../reference/datasets-and-troubleshooting.md#earth-engine-compute-quota-free-projects)); the quota resets at the start of each month.
- **Extensions and special consideration** follow CDU policy; apply through Learnline before the due date.

---
[Home](../README.md) · [Schedule](../schedule-2027.md) · [Weekly guide](../weeks/README.md)
