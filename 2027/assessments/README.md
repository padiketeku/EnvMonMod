[Home](../README.md) · [Schedule](../schedule-2027.md) · [Weekly guide](../weeks/README.md)

# ENV306/506 Summative assessment 2027

All four tasks use each student's own 20 km tile in the Daly River Catchment. AT1 interprets land cover change, AT2 plans the AT4 analysis, and AT3 explains vegetation condition and its climate drivers; together they build the skills that AT4 applies to new questions in one integrated landscape assessment. AT4 does not reuse AT1 or AT3 work, so no analysis is marked twice. Personal tiles and years make every student's numbers unique, and check values, version history, a supervised AT1 and an ungraded AT4 verification check (viva) verify the work. Every task maps to all four ULOs. Confirm the due dates in Learnline.

| Task | Weight | Linked pracs | ENV306 length | ENV506 length | Due |
| --- | --- | --- | --- | --- | --- |
| AT1 Critical assessment: short answers on land cover change | 10 % | 04, 05 | 400–500 words | 500–700 words | In class, last hour of the Week 6 lab (12–1 pm), Wed 25 Aug 2027 |
| AT2 Project proposal: the plan for your AT4 | 10 % | 01, plus the AT4 design | 700 words ± 10 % (630–770) | 1000 words ± 10 % (900–1100) | Fri 13 Aug 2027, 11:59 pm (Week 4) |
| AT3 Magazine article: vegetation condition and climate drivers | 30 % | 02, 03 | 700–1000 words | 1000–1500 words | Fri 17 Sep 2027, 11:59 pm (Week 8) |
| AT4 Integrated landscape assessment: scientific article + ungraded verification check (viva) | 50 % | All (core 02–08 and 11; one elective from 09, 10, 12 or 13) | 2000 words ± 10 % (1800–2200) | 3000 words ± 10 % (2700–3300) | Fri 22 Oct 2027, 11:59 pm; check-ins in the Week 9–12 labs |

Word limits exclude the title, references, figure and table captions, and the appendix.

## Scenario: the Daly River Catchment monitoring program

The Daly River Catchment is under growing pressure from land clearing for agriculture, demand for irrigation water, changing fire regimes and a variable climate. It also holds valued river and floodplain ecosystems, and it is Country of deep cultural significance to its Traditional Owners. A catchment advisory group has commissioned a satellite monitoring program and divided the catchment into 20 km monitoring tiles. **You are the analyst responsible for one tile.**

| Task | Your role | What you deliver | Audience |
| --- | --- | --- | --- |
| AT1 | Analyst | A briefing note answering the program manager's questions on your change matrix (in class) | The program manager |
| AT2 | Analyst | A project plan for monitoring your tile | The program manager |
| AT3 | Analyst | A feature article on vegetation condition and climate drivers | Land managers and the interested public |
| AT4 | Analyst (ENV306) or senior analyst (ENV506) | A technical article with a recommendation, explained at two lab check-ins (an ungraded viva) | The advisory group and its scientific reviewers |

ENV506 students act as senior analysts: in AT4 they also advise on the design of the monitoring program and on how far its results can be relied on for decisions.

The advisory group, its program manager and the decisions they face are hypothetical. Real policies, plans and legislation can be cited as background, but the scenario does not describe any real agency's decisions.


## Personal parameters (Week 2, Assignment 2 briefing)

Each student runs [`prac00_my_study_tile.js`](../scripts/prac00_my_study_tile.js) with their student number and records:

- a 20 × 20 km **tile in the Daly River Catchment** (used in AT1, AT3 and AT4);
- an **AT1 year pair** (2014–2024, 5–8 years apart);
- an **AT3 focus year** (2005–2024), whose rainfall and vegetation condition they characterise;
- **AT4 parameters:** a clearing period (Part 2), a 10-year fire window (Part 3), and one setting for each elective (an assigned species, a pair of AlphaEarth years, a focal crocodile river system, and an urban site and year pair).

Staff keep the master allocation sheet and check, before allocation, that each listed species has enough Atlas of Living Australia records.

> **Before you start any assessment: check your assigned values.** In 2026 several students did part of an assignment before noticing they had not used their own assigned years or settings. Each time you start AT1, AT3 or AT4 work:
> 1. Copy your values from `prac00` into the first lines of your results log: tile ID, AT1 year pair, AT3 focus year, AT4 clearing period, fire window and elective setting.
> 2. In every script you run, set `USE_MY_TILE = true` (where the script has it) and check the Console: `MY ALLOCATION` must show your student number and tile, and `Running on` must show your tile ID, not the teaching example.
> 3. Check that the years each script prints are the ones in your results log.

## Safeguards against AI-generated work

No take-home task can be made completely "AI-proof". This design follows TEQSA's *Assessment reform for the age of artificial intelligence* (Lodge et al., 2023): assess process, personalise data, and secure key outcomes under supervision.

| Safeguard | How it works | Applies to |
| --- | --- | --- |
| 1. Personalised tile and years | Results are unique to each student. | AT1–AT4 |
| 2. Re-runnable check values | A versioned Code Editor link (or a Python/R notebook, or a QGIS model plus its export script) and a results log with three check values at staff-specified coordinates. Markers re-run the work, and the values must match. | AT3, AT4 |
| 3. Process evidence | Version history across at least 3 dates, Tasks screenshots, and figures labelled with the student ID and tile code. | AT3, AT4 |
| 4. Supervised writing | AT1 is answered in class, with no generative AI, on unseen questions about the student's **own** transition matrix. | AT1 |
| 5. Oral verification | Two ungraded AT4 lab check-ins (ENV306 4 min; ENV506 5 min each), with a checkpoint record and the 50 % cap if the student cannot explain their work; and the ENV506 AT2 pitch. | AT2 (506), AT4 |
| 6. Internal consistency | AT4 parts reuse each other's numbers (e.g. woodland area in Part 1 and cleared area in Part 2). Markers cross-check them. | AT4 |
| 7. Feedback loop | A response-to-feedback table shows how AT2 feedback on the plan was applied in AT4. | AT4 |
| 8. Situated content | NT data, in-class references, and the student's own error analysis. | All |
| 9. Verifiable references | A DOI or stable URL for every reference. | All |
| 10. GenAI declaration | Permitted: debugging, grammar, explaining errors. Not permitted: generating analysis, interpretation, figures or references. | All |

**Viva gate (AT4):** the check-ins are ungraded: they add no marks. If the student still cannot reproduce or explain their workflow after the second check-in, or the article does not match the checkpoint record, the AT4 mark is capped at 50 % of the awarded mark, with a possible integrity referral.

**Justifying your methods (AT2–AT4):** for each key method in your methods section, give one or two sentences saying why you chose it for these data and this question, with a reference, and name its main limitation: *I used [method] because [reason] (Author, year); its main limitation here is [limitation].* Each prac page has a **Why these methods** table (end of section 1) to start from, but read and cite the original source, not the table.

**Restricted data:** the crocodile survey data and floodplain shapefiles come from Learnline only. Students must not post them publicly, and should share their assets only with markers.

**Grade bands:** HD 85–100 %, D 75–84 %, C 65–74 %, P 50–64 %, F below 50 %. The marking criteria for each task are in Learnline.

## AT1 — Critical assessment: short answers (10 %), from Pracs 04–05, supervised

**Role and audience:** the program manager has your transition matrix and calls you in for a briefing. Your answers form a briefing note: short, specific and honest about uncertainty.

**Before (Prac 05, first part of the Week 6 lab):** run [`prac05a_transition_matrix.js`](../scripts/prac05a_transition_matrix.js) for your tile and AT1 year pair, and export your transition matrix. By default the script builds its training points from WorldCover 2021 in the same way as Prac 04a (no assets needed); optionally it trains on your own Prac 04a polygons (`USE_MY_TRAINING = true`, checked by a tutor before the Week 6 lab). Either is acceptable; state which you used. (In your matrix: woodland = Tree cover, agriculture = Cropland, bare soil = Bare.)

**In class (last hour of the Week 6 lab, 12–1 pm, no generative AI, lockdown Learnline or paper):** answer the program manager's unseen questions about **your own** matrix, such as:

1. Report and explain the transition matrix.
2. Explain the relationship between woodland and agriculture.
3. Justify the uncertainty in the woodland–agriculture change, given that the data are remotely sensed.
4. Explain the relationship between water, agriculture and bare soil.
5. Discuss the sources of uncertainty in that change.

- **ENV306:** 400–500 words.
- **ENV506:** 500–700 words. Also quantify how a stated classification error rate (given in class) would change the woodland-loss estimate, and judge whether the matrix is fit for a named NT decision.



## AT2 — Project proposal (10 %)

**Role and audience:** as the analyst for your tile, you submit a project plan to the program manager.

Students plan their **integrated AT4** for their own tile. AT2 is due in Week 4, before most AT4 methods are taught: plan the later parts from the Week 2 briefing and the prac pages (all are available from Week 1), and update the plan after feedback and as the pracs are taught. The elective named in AT2 is provisional and is confirmed by Fri 15 Oct 2027 (Week 12).

- **ENV306 (700 words ± 10 %):** the management question for your tile and its end user; landscape-ecology framing; a Code Editor map of your tile with your student ID; a planning table giving the data and method for each AT4 part; your choice of Part 4 or an elective; validation plan; timeline; at least five references with DOIs; a working script link.
- **ENV506 (1000 words ± 10 %):** as for ENV306, plus:
  - testable hypotheses grounded in theory, including one on attribution (climate, fire or clearing);
  - a multi-sensor design (optical, SAR and lidar; Pracs 08–11);
  - a validation sample-size or spatial cross-validation design;
  - a plan for carrying uncertainty from Part 1 into Parts 2, 5 and 6;
  - the decision pathway;
  - at least eight references (at least five since 2020);
  - a **3-minute pitch with 2 minutes of Q&A** (start of the Week 5 lab).



## AT3 — Magazine article: vegetation condition and climate drivers (30 %), from Pracs 02–03

**Role and audience:** the advisory group publishes a feature article from each analyst for land managers and the interested public. Write for readers who know the land but not remote sensing.

**Task:** *Is the vegetation in your tile changing, and is climate the reason?* Write a short scientific article for a magazine read by ecologists and land managers. Cover the background (including past studies), aim, study area, methods, results, discussion and references.

- **ENV306 (700–1000 words):**
  1. an NDVI or EVI trend map of your tile for 2001–2024 (MODIS), with Sen's slope and Mann–Kendall significance, and the area greening and browning;
  2. seasonality from harmonic regression (amplitude and timing of peak greenness) for at least two land covers in your tile;
  3. rainfall anomalies (CHIRPS) and VCI/VHI for your focus year, compared with the long-term record;
  4. an interpretation: is rainfall consistent with the trend, what else could explain it, and what does it mean for land managers?
- **ENV506 (1000–1500 words):** as for ENV306, plus:
  1. a Benjamini–Hochberg false-discovery-rate correction of the trend significance;
  2. a gamma-fitted SPI (3- and 12-month) and the lagged correlation between rainfall and NDVI;
  3. RESTREND: the trend in NDVI residuals after rainfall, mapping change that rainfall does not explain;
  4. LST and ET (or the evaporative stress index) to locate water stress in your focus year.

The appendix contains the script link, results log and check values, process evidence and the GenAI declaration.



## AT4 — Integrated landscape assessment (50 %) + ungraded check-ins

**Role and audience:** the advisory group must make a decision that affects your tile. Your article goes to the group and its scientific reviewers, and you explain your analysis at two lab check-ins (an ungraded viva). ENV506 senior analysts also advise on the design of the monitoring program.

**Question:** *What is changing in your tile, why, and what should managers do?* Write a submission-ready article in the format of the MDPI *Remote Sensing* template: Abstract; Introduction (literature review, aims and objectives); Methods; Results; Discussion (with limitations); Conclusion; References. Figures and tables carry the results; method details go in the appendix.

| Part | Question | What you produce | Pracs |
| --- | --- | --- | --- |
| 1 Pattern | What is where, and how fragmented is it? | A Random Forest land cover map of your tile from your own training and validation points; error matrix, producer's and user's accuracy, area per class; at least two landscape metrics | 04 |
| 2 Change | What changed, when, and how fast? | Clearing over your clearing period (Hansen GFC and Sentinel-2, Prac 06), regrowth per year over the same period (LandTrendr recovery, Prac 05b), and the disturbance history from LandTrendr or CCDC | 05, 06 |
| 3 Drivers | Is the change linked to climate or fire? | Climate over your clearing period and fire window (CHIRPS rainfall anomalies, or SPI/SPEI), tested against the year-to-year clearing, regrowth and burned area from Parts 2–3; fire frequency and seasonality over your 10-year window (MCD64A1 checked against ESA FireCCI51, `ESA/CCI/FireCCI/5_1`); burn severity for one fire year, with the NT season classes compared with Key & Benson | 02, 03, 07 |
| 4 Beyond optical | What do SAR and lidar add? | Sentinel-1 (linear units) for wet-season change, inundation or cloud-free clearing detection, and GEDI canopy height or biomass by land cover class | 08, 11 |
| 5 Elective (choose one) | A linked case study | (a) habitat suitability for your assigned species, with spatial-block cross-validation and the effect of your Part 2 clearing; (b) AlphaEarth embeddings tested against your Part 1 map and Part 2 change for your AlphaEarth years; (c) crocodile biomass vs floodplain inundation for your focal river within the multi-river model; (d) urban expansion at your assigned site and years with Sentinel-1 | 12, 13, 09, 10 |
| 6 Synthesis | What should a named NT decision-maker do, and how certain is that advice? | An integration of the parts, their uncertainties, and a recommendation for a named decision (e.g. a clearing permit, a fire management plan, water allocation) | All |

- **ENV306 (2000 words ± 10 %):** Parts 1, 2, 3 and 6, plus **either** Part 4 **or** one elective (Part 5). Each part needs a reproducible workflow and an accuracy or validation step; the Discussion covers limitations.
- **ENV506 (3000 words ± 10 %):** all six parts, plus:
  1. an attribution analysis: how much of the change in your tile is associated with climate, fire and clearing, with effect sizes;
  2. area-adjusted accuracy with 95 % confidence intervals, carried into the change and elective estimates;
  3. a sensitivity analysis of at least two parameters;
  4. a scale analysis (e.g. tile vs catchment, or 30 m vs 250 m) interpreted through landscape-ecology theory;
  5. a policy evaluation of the named NT decision;
  6. advice on the monitoring program: what to measure, how often and at what resolution, and how far the results can be relied on for decisions.
  7. for elective (c), crocodile biomass: river effects, lags, a zone-design sensitivity test, and an optical vs SAR comparison (Prac 09); for elective (d), urban expansion: Sentinel-1 + Sentinel-2 fusion, LEI analysis and a threshold sensitivity test (Prac 10).

Numbers reused across parts must agree; explain any difference.

**Viva: two lab check-ins (ungraded verification)**

The viva carries no marks. It confirms, while the work is fresh, that your AT4 analysis is your own. Instead of one long viva at the end of semester, you have **two short check-ins during your laboratory, after the AT4 work has been taught**. Each check-in covers the AT4 parts taught so far.

Staff place you in Group A or Group B from the class list, balancing group size and the number of ENV306 and ENV506 students. Your group is posted in Learnline by Fri 3 Sep 2027 (Week 7).

| Check-in | Group A | Group B | What is covered |
| --- | --- | --- | --- |
| First | Week 9 lab | Week 10 lab | Part 1 (land cover and accuracy), Part 2 (clearing, and LandTrendr or CCDC) and the fire analysis in Part 3, as far as you have gone |
| Second | Week 11 lab | Week 12 lab | Part 3 (fire and climate), Part 4 (SAR and lidar), your elective (results if its prac has been taught; otherwise your choice and plan), and your synthesis plan |

- **ENV306 (4 min per check-in):** open your saved script and its version history, explain one step and one decision, and interpret one figure.
- **ENV506 (5 min per check-in):** as for ENV306; at the second check-in, also defend a method choice against an alternative the examiner proposes.
- **Checkpoint record:** the examiner notes your key values (for example, woodland area, cleared hectares, burned area) on a checkpoint record. The numbers in your submitted article must match it, or you must explain any change.
- **Missed check-in:** if you miss a check-in for an approved reason (for example, illness), you do it in the make-up slot (Week 12 lab) or online within one week; a Group B student who misses check-in 2 (itself in the Week 12 lab) does it online.

The outcome is recorded as *satisfactory* or *not satisfactory*. If you cannot explain a part at your first check-in, you get help and try again at your second. If the outcome is still *not satisfactory* after the second check-in, or your article's numbers do not match your checkpoint record and a short online follow-up does not resolve it, your AT4 mark is capped at 50 % of the mark awarded for the article, with a possible integrity referral.

