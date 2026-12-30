# ENV306/506 Environmental Monitoring and Modelling

**Charles Darwin University · Semester 2, 2027 · CDU teaching period Monday 19 July – Friday 15 October 2027 (semester break 23–27 August); classes in Weeks 1–11, AT4 orals in Weeks 12–13 (9:00 am – 1:30 pm) · Wednesdays 9:00 am – 1:00 pm Darwin time: lecture 9–10 am, hands-on laboratory 10 am – 1 pm**

> **Students: use the version for your unit.** [ENV306 (undergraduate)](env306/README.md) shows Pracs 01–09 and the ENV306 assessment. [ENV506 (postgraduate)](env506/README.md) shows everything, with the optional Extensions E1–E3, the ENV506 challenge code, an "ENV506: what this prac gives you" box on every prac page and the ENV506 assessment. This page and the folders below it are the combined staff version: the master copy from which both are generated (edit here, then run `python3 tools/levels/build_levels.py`).

> **Start here each week: the [Weekly guide](weeks/README.md).** The week pages (classes in Weeks 1–11; AT4 orals in Weeks 12–13) tell you what to read before class, the lecture topic, what to do in the laboratory, what is due, and what to finish before the next week.

ENV306 (AQF 7, undergraduate) and ENV506 (AQF 9, postgraduate) are taught together in **Semester 2, 2027**, from **Mon 19 Jul to Fri 15 Oct 2027** (the CDU teaching period, with the semester break 23–27 Aug; classes in Weeks 1–11, AT4 orals in Weeks 12–13). Class times and rooms are in the CDU timetable and Learnline. The unit teaches landscape ecology, digital image processing and spatial modelling through Northern Territory (NT) case studies. **The Google Earth Engine (GEE) Code Editor is the main environment, so there is nothing to install. Optional Python (earthengine-api + geemap), R (rgee) and QGIS (Earth Engine plugin + GRASS/SAGA/dzetsaka) versions of the pracs are in [`alternatives/`](alternatives); a few steps are Code Editor only.**

| Data family | Sensors | Pracs |
| --- | --- | --- |
| **Optical** (passive, reflected sunlight) | Landsat 5/7/8/9, Sentinel-2, MODIS | 01–09, E3 (and as reference data in E1 and E2) |
| **SAR** (active microwave, all-weather) | Sentinel-1 C-band, ALOS PALSAR-2 L-band | 08, E1, E2 |
| **Lidar** (active laser, 3-D structure) | GEDI spaceborne waveform lidar | 08 (and in the AlphaEarth inputs, Extension E3) |

## Unit learning outcomes

**ENV306 (undergraduate)**

| ULO | Statement |
| --- | --- |
| 1 | Evaluate concepts in environmental change, geospatial data, and Earth observation, including scale, uncertainty, and spatiotemporal dynamics. |
| 2 | Analyse spatial and temporal datasets to identify patterns and trends in environmental systems. |
| 3 | Apply appropriate modelling techniques to investigate environmental change in research and applied contexts. |
| 4 | Collaborate effectively with peers to complete analytical tasks and projects. |
| 5 | Communicate the results of environmental change analyses through maps, visualisations, and written reports to both specialist and non-specialist audiences. |

**ENV506 (postgraduate)**

| ULO | Statement |
| --- | --- |
| 1 | Critically evaluate concepts in environmental change, geospatial data, and Earth observation, including scale, uncertainty, and spatiotemporal dynamics. |
| 2 | Analyse and interpret complex, multi-source geospatial datasets to detect, quantify, and attribute environmental change across spatial and temporal scales. |
| 3 | Critically evaluate modelling techniques to investigate environmental change in research and applied contexts. |
| 4 | Collaborate within teams, exercising initiative and independent professional judgement to design solutions to real-world environmental monitoring problems. |
| 5 | Communicate complex analyses and findings clearly and persuasively to specialist and non-specialist audiences using high-quality maps, visualisations, and technical reports. |

ENV306 students complete the **Core** activities and questions. ENV506 students also complete the **Extension (ENV506)** items, which require critique, independent design, uncertainty quantification and synthesis with the literature. Both units do the same four assessment tasks on the same dates; ENV306 has shorter word limits and fewer references (AT1 700 and AT3 1000 words, each ± 10 %, against ENV506's 1000 and 1500 words ± 10 %; the same 15-minute AT2 and AT4, with harder questions for ENV506; AT3 at least 5 Q1 journal articles against 10) and does not see the optional Extensions E1–E3. The prac and week pages give the 2027 ULO numbers, which are the same for both units (the statements differ: see the tables above).

## How each prac is organised

1. **Concept notes:** the theory, key formulas and NT context.
2. **Practical activities:** step-by-step, hands-on work in the Code Editor with a ready-to-run script.
3. **Challenge questions (knowledge check):** Core questions for everyone, plus Extension (ENV506) questions.
4. **Link to summative assessment:** which assessment tasks the prac supports.
5. **Reading:** recent, findable references with DOIs or stable links.

Most scripts follow the layout **1 Study area → 2 Data → 3 Processing → 4 Analysis → 5 Visualise → 6 Export**. Core questions appear as `// Q:` comments and ENV506 extensions as `// EXT:`. Students save their own copy in their Code Editor **Owner** repository: its version history helps show that the work is yours (see *Academic integrity* in the [assessment details](assessments/README.md)).

## The learning sequence

The course moves from tools to drivers, then to change, sensors and finally models. Each prac uses skills from the one before. The week-by-week schedule is in [schedule-2027.md](schedule-2027.md).

| Stage | Pracs | Question it answers |
| --- | --- | --- |
| 1 Foundations | 01 | How do I get, process and read satellite images in Earth Engine? |
| 2 Vegetation condition and its drivers | 02, 03 | Is the vegetation changing (trends, seasonality), and how do rainfall, drought, heat and water use explain it? |
| 3 Pattern and change | 04, 05 | What is where (land cover, landscape pattern), and what changed between dates and over decades? |
| 4 Disturbance applications | 06, 07 | How much clearing and fire, and where and when? |
| 5 Beyond optical: SAR and lidar | 08 | How do radar and lidar see water, floods and canopy structure, and what does combining sensors add? |
| 6 Habitat modelling | 09 | Where is habitat suitable for a threatened species, and how far can the model be trusted? |
| Optional extensions | E1–E3 | Crocodile habitat, urban growth with radar, and foundation models (AlphaEarth) |

## Practicals in teaching order

| Week | Prac | Topic | Scripts |
| --- | --- | --- | --- |
| 1–2 | [01](pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md) | Earth Engine, image processing fundamentals, vegetation dynamics; your tile profile (AT1) | `prac00`, `prac01a`–`c` |
| 3 | [02](pracs/prac02-monitoring-vegetation-condition-trends-and-seasonality.md) | Vegetation condition: trends (Sen's slope, Mann–Kendall) and seasonality (harmonic regression) (AT1, AT2, AT3) | `prac02a`, `prac02b` |
| 4 | [03](pracs/prac03-climate-and-hydrology-drivers-rainfall-anomalies-drought-indices-lst-and-et.md) | Climate and hydrology drivers: rainfall anomalies, drought indices, LST, ET (AT2, AT3, AT4) | `prac03a`–`c` |
| 5 | [04](pracs/prac04-land-cover-mapping-and-landscape-metrics.md) | Land cover mapping (RF, SVM) and landscape metrics (AT2, AT3, AT4) | `prac04a`–`c` |
| 6–7 | [05](pracs/prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md) | Change detection: transition matrix, LandTrendr, CCDC (AT2, AT3, AT4) | `prac05a`, `prac05b` |
| 7 | [06](pracs/prac06-monitoring-land-clearing.md) | Monitoring land clearing (AT4) | `prac06` |
| 9 | [07](pracs/prac07-fire-regime-burn-severity-frequency-and-seasonality.md) | Fire regime: severity, frequency, seasonality (AT4) | `prac07a`, `prac07b` |
| 10 | [08](pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md) | Radar and lidar: Sentinel-1 floods, GEDI canopy structure, sensor fusion; surface water, wetlands and mangroves; the tile check (AT4) | `prac08a`–`d` |
| 11 | [09](pracs/prac09-species-distribution-modelling-gouldian-finch.md) | Species distribution modelling: Gouldian finch and your assigned species (an AT4 option) | `prac09` |
| Optional | [E1](pracs/pracE1-crocodile-biomass-modelling-with-sar-floodplain-inundation.md) | Crocodile biomass modelling (data from Learnline only) | `pracE1` |
| Optional | [E2](pracs/pracE2-urban-sprawl-detection-with-sentinel-1.md) | Urban sprawl with Sentinel-1 | `pracE2` |
| Optional | [E3](pracs/pracE3-geospatial-foundation-models-validating-alphaearth.md) | Geospatial foundation models: validating AlphaEarth | `pracE3` |

Code Editor scripts are in [`scripts/`](scripts). Run [`prac00_my_study_tile.js`](scripts/prac00_my_study_tile.js) in the Week 2 lab (Prac 01, Activity 1.0) to get your personal Daly tile, years and settings.

- **Summative assessment** (AT1–AT4, each with its description, weight, ULOs and rubric): ENV506 [assessments/README.md](assessments/README.md) (master copy); ENV306 [env306/assessments/README.md](env306/assessments/README.md), made from the master by `tools/levels/assessment_306.py`.
- **Reading list:** [reference/reading-list.md](reference/reading-list.md)
- **Article review reading list and summary notes:** [reference/article-review-notes.md](reference/article-review-notes.md)
- **Datasets and troubleshooting:** [reference/datasets-and-troubleshooting.md](reference/datasets-and-troubleshooting.md)
- **Python, R and QGIS options:** [alternatives/README.md](alternatives/README.md)

## How the unit is designed

- **A logical sequence:** foundations, then vegetation condition and its climate drivers, then pattern and change, disturbance, SAR and lidar, habitat modelling, and AI in the extensions. SAR flood mapping (Prac 08) is taught before it is applied to crocodiles (Extension E1) and cities (Extension E2). AlphaEarth comes last, so it is judged against methods students already know.
- **NT throughout:** every prac uses Northern Territory case studies.
- **Three data families:** optical, SAR and lidar, combined in Prac 08 and used in AT4. The species distribution model (Prac 09) then uses predictors from earlier pracs.
- **Rigorous science:** significance testing, accuracy assessment (including area-adjusted accuracy and area estimates from a stratified random sample, Prac 04 Activity 4.3), spatial cross-validation and uncertainty run through the pracs.
- **Four assessment tasks on your own tile (AT2 and AT3 are one group project):** a report on vegetation condition (AT1, Pracs 01–02, Week 3); a group project in two parts submitted on the same day (Week 8), a group presentation (AT2) and an individual report (AT3), on seasonality and drought, land cover or land cover change (Pracs 02–05); and a final individual oral examination (AT4, Pracs 03–09) in Weeks 12–13. Classes run in Weeks 1–11.
- **Choice of environment:** optional Python, R and QGIS versions; the Code Editor remains the main environment.
- **Consistent structure:** every prac has concept notes, activities, challenge questions, an assessment link and recent readings.

## Getting the scripts into the Code Editor

1. Sign up for Earth Engine with a Google account and select or create a Cloud project (noncommercial and academic use is free).
2. Open the course repository for **your unit** in the Code Editor (**Scripts → Reader**): ENV306 and ENV506 each have their own, shared by staff in Learnline (the ENV506 one also holds the Extension E1–E3 scripts and the ENV506 challenge code). Or create a new script and paste in any file from [`scripts/`](scripts). Each prac page also ends with a **Full scripts** section holding a copy of every script for that prac.
3. **Save as** your own copy in your **Owner** repository before editing. Its version history helps show that the work is yours.
4. Create a Google Drive folder called `GEE_NT`. All exports go there.
5. **Set your student number in every script.** Every script from `prac01a` onwards has a `MY ALLOCATION` block near the top, just below the header comments. Change only `STUDENT_NUMBER` (it must be the same number you used in `prac00`); the block then works out your tile, years and settings itself, so you never paste geometries or asset paths. If the Console prints a ⚠ line saying the number is still the example (123456), you have not changed it.
6. **Teaching example or your tile.** Most scripts have a `RUN ON` switch, `var USE_MY_TILE = false;`. Leave it `false` to follow the class example; set it to `true` (and click **Run**) for your own tile, years or site. The Console line `Running on` always says which one you are looking at.

## Licence and data

The course materials are for teaching use at CDU. Datasets belong to their providers (see the Earth Engine catalogue pages).
**Restricted data:** the crocodile survey data (`croc-biomass-data.csv`) and the river floodplain shapefiles (`flooded_areas_shapefiles.zip`) for Extension E1 are distributed through **Learnline only**. They are not in this repository; do not commit or share them publicly. Students upload them to their own Earth Engine assets (Activity E1.0).
