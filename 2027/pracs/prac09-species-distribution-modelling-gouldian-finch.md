[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 08](prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md) · [Extension E1 →](pracE1-crocodile-biomass-modelling-with-sar-floodplain-inundation.md)

# Prac 09: Species distribution modelling: Gouldian finch and your assigned species

**When:** [Week 11](../weeks/week11.md) lab (Wed 6 Oct, 10:00 am – 12:00 pm; then 12:00–1:00 pm preparing your AT4 oral). Before class: Activity 9.1 steps 1–13 (download and upload the records). In class: Activity 9.1 steps 14–21 and Activity 9.2 (Gouldian finch). After class: Activity 9.3 (your species and your tile), if habitat suitability is your AT4 option. · **Script:** [`prac09_species_distribution_model.js`](../scripts/prac09_species_distribution_model.js) · **ULOs:** 1, 2, 3 

**Also available in:** Python [`prac09_species_distribution_model.py`](../alternatives/python/prac09_species_distribution_model.py) · R [`prac09_species_distribution_model.R`](../alternatives/r/prac09_species_distribution_model.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Model habitat suitability with predictors of the kinds you met in earlier pracs (climate as in Prac 03, NDVI as in Pracs 01–02, tree cover as in Prac 04, fire as in Prac 07, surface water as in Prac 08; the script loads its own copies, at 1 km), then test it with spatial cross-validation and model comparison. Habitat suitability for your assigned species in your tile is option (e) for part 4 of your AT4 oral; unlike the radar, water and mangrove options, it suits any tile.

> **Before you start.** Open [`prac09_species_distribution_model.js`](../scripts/prac09_species_distribution_model.js) in the Code Editor: paste it from this page's [Full scripts](#full-scripts) section (or from `scripts/`) into a new script, then **Save as** in your Owner repository. Set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top (the same number as in `prac00`). Keep a results log (a document or spreadsheet) open for every number you record. **Before the Week 11 class**, create a free Atlas of Living Australia (ALA) account and do Activity 9.1 steps 1–13 for the Gouldian finch (about 30 minutes): ALA emails the download link, which can take a while, and the upload to Earth Engine takes a few minutes more. Without the uploaded asset you cannot run the model in class. If you can, download and upload your assigned species at the same time (Activity 9.3).

> **Read first (about 30 min).** Before you start, read these summary notes in the *Article review reading list and summary notes* (Learnline, and [reference/article-review-notes.md](../reference/article-review-notes.md)):
>
> - **3.1 Stobo-Wilson et al. (2020)**, drivers of mammal richness in the Top End
> - **3.2 Randin et al. (2020)**, remote sensing in species distribution models
> - **3.3 Einoder et al. (2023)**, long-unburnt areas, fire size and mammal declines
>
> **Carry these ideas into the prac:**
>
> - Species respond to habitat condition, fire pattern, grazing and predators, not only to climate (Stobo-Wilson et al.; Einoder et al.).
> - Remote sensing predictors add land cover, habitat structure and disturbance to climate-only models, but each predictor should represent an ecological **process** (Randin et al.).
> - Predictors are often correlated (fire and grazing both reduce ground cover), and record dates should match predictor dates.

## 1. Concept notes

**Species distribution models (SDMs)** relate where a species occurs to environmental predictors, then predict **relative habitat suitability** across a landscape. They link landscape pattern to species and are used in threatened-species planning, reserve design and impact assessment.

| Component | In this prac |
| --- | --- |
| Response | Presence records from the Atlas of Living Australia (ALA), with **background** points instead of true absences |
| Predictors | Climate (WorldClim), terrain, NDVI (mean and dry season), MODIS tree cover, fire frequency, late-fire frequency, distance to water (pixels that JRC saw as water more than 50 % of the time) |
| Algorithms | Random Forest (probability) and Maxent (`ee.Classifier.amnhMaxent`) |
| Evaluation | ROC curve and AUC on held-out data, random vs **spatial-block** cross-validation; variable importance |

**Gouldian finch** (*Erythrura gouldiae*) is a threatened granivore of tropical savanna. It depends on seeding grasses, hollow-bearing eucalypts for nesting, and daily access to surface water. Frequent late dry season fires and grazing reduce its food, so fire-regime predictors are ecologically relevant.

**Pitfalls.**

- **Sampling bias:** records cluster near roads and towns. Thin the records, and consider a target-group background.
- **Spatial autocorrelation:** random cross-validation inflates AUC, so use spatial blocks (Roberts et al., 2017).
- **Presence-background output:** the model gives *relative* suitability, not probability of occurrence, and a high-suitability pixel is not evidence that the species is there now.
- **AUC with background points:** background points are not absences (some may hold the species), so AUC here measures how well the model separates presences from the landscape at large, not true accuracy. It cannot reach 1 and it rises with the size of the background region, so compare AUCs only between models with the same records and background, and report the spatial-block AUC (Lobo et al., 2008).
- **Equilibrium:** the model assumes the species occupies all suitable habitat.
- **Transferability:** predictions to new times or places are risky.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Model | Maxent (presence–background) | Designed for presence-only records such as ALA data | GLM/GAM with pseudo-absences | Phillips et al. (2006); Elith et al. (2011) |
| Comparison model | Random Forest on presences and background | Strong performer in presence-only benchmarks | Boosted regression trees | Valavi et al. (2022) |
| Sampling bias | Spatial thinning and a defined background region (or target-group background) | Clustered records near roads and towns otherwise dominate the model | No correction | Aiello-Lammens et al. (2015); Phillips et al. (2009) |
| Evaluation | AUC on test data and on spatial blocks | Random splits overstate accuracy when records are clustered | Random k-fold only | Fielding & Bell (1997); Roberts et al. (2017) |
| Platform | SDM in Earth Engine | Predictors and model in one place, for the whole NT | R (dismo, maxnet) | Crego et al. (2022) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

**Activity 9.1 – Get the records and fit the model.**

*Download the records from the Atlas of Living Australia* (steps from the ALA help pages [How to download occurrence records](https://support.ala.org.au/support/solutions/articles/6000196714-how-to-download-occurrence-records) and [How to use facets to filter ALA data](https://support.ala.org.au/support/solutions/articles/6000249564-how-to-use-facets-to-filter-ala-data); the website layout can change slightly).

1. Go to [ala.org.au](https://www.ala.org.au) and log in (create a free account if you do not have one). ALA asks you to be logged in before you download.
2. Search for the species by its scientific name (*Erythrura gouldiae* for the teaching example) and open its **occurrence records** (the list of records, not the species page).
3. Narrow the records with the filters (facets) in **Narrow your search** on the left. If a filter category is missing, click **Customise filters**, tick it and click **Update**. Use **Choose more** to select several values at once.
   - **State or Territory** (under Location): Northern Territory.
   - **Year** or **Year (by decade)** (under Event): 2000 onwards.
   - **Coordinate uncertainty (in metres)** (under Location): only values below 1,000 m.
   - If you cannot set the year or uncertainty filter on the website, skip it here and do it in the spreadsheet (step 7).
4. Click **Download** (top right), choose **Occurrence records**, and choose **CSV** as the file format. **Customised download** lets you choose the fields; otherwise the full Darwin Core file is fine.
5. Select the **reason for the download** that fits (this is university coursework) and click **Next**.
6. ALA prepares the file and emails you a link (or click **Download now** on the progress page; past downloads are under **My Downloads**). If the file arrives as a .zip, unzip it and open the CSV of records inside.
7. Open the CSV in a spreadsheet. If you could not filter on the website, delete the rows with a year before 2000, and the rows with an empty or ≥ 1000 value in the coordinate-uncertainty column (`coordinateUncertaintyInMeters`).
8. Keep only these columns and delete the rest: `decimalLongitude`, `decimalLatitude`, `eventDate` (or `year`), `coordinateUncertaintyInMeters` and `scientificName`. (If your file's headings differ slightly, keep the columns that hold the decimal longitude and latitude, the date, the uncertainty and the name.) Delete any row with an empty longitude or latitude.
9. **Save as** CSV (comma-separated). Record in your results log how many rows (records) remain.

*Upload the records to Earth Engine* (steps from the Earth Engine guide [Importing table data](https://developers.google.com/earth-engine/guides/table_upload)).

10. In the Code Editor open the **Assets** tab, click **NEW** and choose **CSV file** under **Table Upload**. Click **SELECT** and choose your CSV.
11. Give the asset a name, e.g. `gouldian_finch_ALA`.
12. Open **Advanced options** and type the column names for the coordinates: x (longitude) column `decimalLongitude`, y (latitude) column `decimalLatitude`. This is essential: it turns every row into a point. (The upload looks for columns called `longitude` and `latitude` unless you set them here.)
13. Click **OK** to start the upload and wait until the task finishes in the **Tasks** tab. Then refresh the **Assets** tab, click the new asset and copy its ID (it looks like `projects/YOUR_PROJECT/assets/gouldian_finch_ALA`).

*Run the script up to the mute marker.* The script has one mute marker: a line holding only `/*` just below section `2 Data: occurrences` (it follows a comment that starts `STOP HERE on the first Run`). Everything below it is switched off until you delete it. Do **not** delete the final line `/* */` at the very end.

14. In the `SETTINGS: species, presence asset and model tests` section, paste your asset ID between the quotes of `FINCH_ASSET`. Leave `USE_MY_TILE = false`, `USE_MY_SPECIES = false` and the model-test settings as they are. Click **Run**.
15. Read the Console: `Species modelled` (Gouldian finch), `2: Records in your uploaded asset`, `2: Records inside the NT` and `2: Status`. Record the two counts. On the map, check `2: Records inside the NT` (red dots) and `2: Modelling region (records bbox + 150 km, within the NT)` (blue outline).
    - Check: `2: Records in your uploaded asset` equals the number of rows you saved in step 9, and `2: Records inside the NT` is the same or smaller.
    - If `2: Records inside the NT` is 0 (and `2: Status` says `NO RECORDS INSIDE THE NT`), the rows were not turned into points: delete the asset and upload again (steps 10–13), setting the x and y columns in **Advanced options**.
    - If the Console shows an error that the asset cannot be found, the ID in `FINCH_ASSET` is wrong: copy it again from the Assets tab.
16. When `2: Status` starts with `OK`, delete the `/*` line below section 2 and click **Run** again (allow a few minutes).

*Read the model results.* The modelling region (blue outline) is the records' bounding box plus 150 km, clipped to the NT; background points and the suitability maps cover only this region, not the whole NT.

17. Read `2b: Predictors used (12 unless DROP_PREDICTORS removes some)` and justify each predictor ecologically in your results log (12 bands at 1 km, EPSG:3577).
18. Read `3: Presences with all predictor values (before thinning)`, `3: Thinned presences (one per 1 km cell)` and `3: Background points (random)`. Record them.
    - Check: thinned ≤ before thinning ≤ `2: Records inside the NT`, and the background count is at most 5,000.
19. Read `Random Forest test AUC` and `Maxent test AUC` (random 70/30 split) and the charts `Random Forest ROC curve` and `Maxent ROC curve`. Record both AUCs.
    - Check: each AUC is between 0 and 1 (0.5 = no better than random).
20. Read the chart `RF variable importance` and record the three most important predictors.
21. Turn on `Suitability — Random Forest`, `Suitability — Maxent` and `Presences (thinned)`, and note where the two models disagree.

**If few records remain.** A model built on very few thinned presences is unstable (the AUC values change a lot when anything changes). If `3: Thinned presences (one per 1 km cell)` is small, in this order: (1) check that you did not filter out more than intended (e.g. the State filter); (2) relax the coordinate uncertainty limit (for example keep records up to 2,000 m) and say so in your results log; (3) for your own species, ask staff before going further. Never invent or copy records you did not download.

> **Reading link (notes 3.1–3.3), for step 17.** Use Randin et al. to link each predictor to a process, and Stobo-Wilson et al. and Einoder et al. for the savanna processes that matter (fire frequency and size, time since fire, habitat structure, grazing). Records go back to 2000, but the climate predictors are 1960–1990 averages (WorldClim), NDVI and tree cover are for 2015–2024 and fire for 2005–2024: note the date mismatch.

**Activity 9.2 – Validation and model comparison.**

1. **Compare** the random split with the 50 km spatial blocks (section `4c Spatial block cross-validation (50 km blocks, 5 folds)`, already in the script). Read `4c: Spatial-block CV (RF) per fold` and `4c: Mean spatial-block AUC (compare with the random-split AUC above)`, and record how much lower or higher it is than `Random Forest test AUC`. Turn on `4c: Presences (inspect fold property)` and click a few points with the Inspector to see their `fold`.
   - Check: the `n_test_presences` values of the five folds add up to `3: Thinned presences (one per 1 km cell)` (every presence is in exactly one fold). A fold with very few presences gives an unstable AUC.
2. **Suitability in an area.** Read `5b: Mean suitability in AREA (0–1)` and `5b: Share of AREA with suitability > 0.5 (0–1; × 100 = %)` (each lists `suitability_RF` and `suitability_Maxent`), and `5b: Number of 1 km pixels with a suitability value in AREA`. With `USE_MY_TILE = false` AREA is the whole Daly River catchment (`Running on` says `teaching example: Daly River catchment`; black outline `5b: AREA outline`). Record the values.
   - Check: every mean and share is between 0 and 1.
3. Start the export `Prac09_suitability_finch_example` in the **Tasks** tab if you want the GeoTIFF.

**Activity 9.3 – Your species and your tile** (after class; AT4 option (e), habitat suitability, if you choose it).

1. Your species is printed in the Console as `Your assigned species` (it is `MY_SPECIES` in the MY ALLOCATION block). Download its records from ALA exactly as in Activity 9.1 steps 1–9, using its scientific name.
2. Upload them as a separate asset (steps 10–13), named for the species, e.g. `northern_quoll_ALA`, and paste the ID into `MY_SPECIES_ASSET` (SETTINGS section).
3. Set `USE_MY_SPECIES = true` and `USE_MY_TILE = true` and click **Run**. `Species modelled` must now show your species, and `Running on` your tile ID (the same as in prac00). The export name contains `myspecies` and `mytile`.
4. Record `2: Records in your uploaded asset`, `2: Records inside the NT` and `3: Thinned presences (one per 1 km cell)`. If the thinned count is small, follow "If few records remain" above. **If fewer than 30 thinned presences remain, use the Gouldian finch for AT4 instead (`USE_MY_SPECIES = false`, `USE_MY_TILE = true`) and say so in your oral.**
5. Record both test AUCs, the mean spatial-block AUC and the three most important predictors for your species (as in Activities 9.1–9.2).
6. Record the `5b:` values (Activity 9.2 step 2) for your tile, for both models.
   - Check: `5b: Number of 1 km pixels with a suitability value in AREA` is about 400 (a 20 km tile is 400 km² = 400 pixels of 1 km²). Clearly fewer means part of your tile has no suitability value (outside the modelling region or a masked predictor): say so when you report the mean. If it is 0 (and the mean is empty), your tile lies outside the modelling region.
7. Turn on `Suitability — Random Forest` and `5b: AREA outline` and compare the suitability pattern with your Prac 05 change map and your Prac 06 clearing or Prac 07 fire map. Note where cleared, burnt or changed areas coincide with high suitability: this is the link your AT4 recommendation builds on.
8. Sensitive species: ALA states that records of sensitive species are generalised (their locations are made less precise), and its filters include a **Sensitive** category (under Assertions). Several assigned species are threatened: check the coordinate uncertainty column, and report it if you keep records less precise than the 1 km pixel.

**Testing the model (optional, own time).** Four tests (P1–P4, the model-test settings in the script) each change one element; report the effect on the AUC values, the variable importance and the maps. Run the class version first and keep its numbers as the comparison. Change one setting at a time, then set it back afterwards. A test that bears on your species is good evidence for the "how far it can be relied on" part of AT4.

- **P1 – Spatial blocks vs random split.** No setting to change for the first comparison: use Activity 9.2 step 1. Then change `BLOCK` in section `4c Spatial block cross-validation (50 km blocks, 5 folds)` to `25000` and to `100000` (metres), click **Run** each time and record `4c: Mean spatial-block AUC (compare with the random-split AUC above)` and the `n_test_presences` per fold.
- **P2 – Target-group background.** Download from ALA (steps 1–9) the records of a group of related species recorded in the same region by similar surveys (for example other finches or other savanna birds; state the list in your results log), and upload them as a second asset (steps 10–13). Paste its ID into `TARGET_GROUP_ASSET` and set `BACKGROUND = 'targetGroup'`. Click **Run**.
  - Check: the Console line now reads `3: Background points (target group)` and its count is above 0 and at most 5,000. If it is 0, the target-group asset has no points inside the modelling region (re-check the upload).
- **P3 – Predictor set without fire.** Set `DROP_PREDICTORS = ['fire_freq', 'late_fire_freq']`. Click **Run**.
  - Check: `2b: Predictors used (12 unless DROP_PREDICTORS removes some)` lists 10 names without `fire_freq` and `late_fire_freq`, and the `RF variable importance` chart has no fire bars.
- **P4 – Maxent feature types.** Set `MAXENT_FEATURES` to `'linear'`, then `'linearQuadratic'`, `'linearHinge'` and `'all'` (the class run uses `'auto'`, where Maxent chooses the features itself). Click **Run** each time and record `Maxent test AUC`, and compare the `Suitability — Maxent` maps (smooth or patchy?).
  - Check: `Model-test settings: BACKGROUND, DROP_PREDICTORS, MAXENT_FEATURES` shows the value you set; the Random Forest numbers do not change between these runs (only Maxent uses this setting).

> **Reading link (notes 3.1 and 3.3).** Test P3 removes the fire predictors. Both papers suggest that fire pattern matters to savanna fauna, so predict the effect before you run it, then explain the result. If removing fire changes little, check whether another predictor (for example tree cover or NDVI) is carrying the same information, the correlated-predictor problem raised in the notes.


**Key code** (copied from [`prac09_species_distribution_model.js`](../scripts/prac09_species_distribution_model.js), section `4 Models`; run the full script for the complete workflow):

```javascript
var MAXENT_OPTIONS = {
  auto:            {autoFeature: true},
  linear:          {autoFeature: false, linear: true, quadratic: false, product: false, threshold: false, hinge: false},
  linearQuadratic: {autoFeature: false, linear: true, quadratic: true,  product: false, threshold: false, hinge: false},
  linearHinge:     {autoFeature: false, linear: true, quadratic: false, product: false, threshold: false, hinge: true},
  all:             {autoFeature: false, linear: true, quadratic: true,  product: true,  threshold: true,  hinge: true}
};
```

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT4.

**Core**

1. Why do SDMs use background points rather than absences with ALA data?
2. Which predictors matter most? Does that fit Gouldian finch ecology (fire, seeding grasses, water, hollows)?
3. Why does AUC drop with spatial blocks, and which estimate should a manager trust?
4. Where do RF and Maxent disagree, and why might the models over-predict near towns?
5. How could NT fire managers use the map, and what must they be told about its limits?

**Extension (ENV506)**

1. Correct sampling bias with a target-group background (other ALA savanna bird records; `BACKGROUND = 'targetGroup'`), and compare the maps.
2. Add GEDI canopy height (Prac 08) as a proxy for hollow-bearing trees. Does it improve the model?
3. Project the model under +1.5 °C, and critique SDM transferability.

## 4. Link to summative assessment

- **AT4 (oral), part 4, option (e) — habitat suitability:** for your assigned species in your tile (Activity 9.3): mean suitability and the share above 0.5, with the spatial-block AUC, and how the change, clearing or fire you mapped affects that habitat. Explain why the model gives relative suitability, not probability of occurrence, and treat 0.5 as a fixed reference for comparing areas, not as an ecological threshold. This option suits any tile; choose it, or one of the Prac 08 options your tile permits (tile check, Prac 08 Activity 8.5 step 1).

## 5. Reading

- Crego, R. D., Stabach, J. A., & Connette, G. (2022). Implementation of species distribution models in Google Earth Engine. *Diversity and Distributions, 28*(5), 904–916. https://doi.org/10.1111/ddi.13491
- Valavi, R., Guillera-Arroita, G., Lahoz-Monfort, J. J., & Elith, J. (2022). Predictive performance of presence-only species distribution models: A benchmark study with reproducible code. *Ecological Monographs, 92*(1), e01486. https://doi.org/10.1002/ecm.1486
- Elith, J., et al. (2011). A statistical explanation of MaxEnt for ecologists. *Diversity and Distributions, 17*, 43–57. https://doi.org/10.1111/j.1472-4642.2010.00725.x
- Roberts, D. R., et al. (2017). Cross-validation strategies for data with temporal, spatial, hierarchical, or phylogenetic structure. *Ecography, 40*, 913–929. https://doi.org/10.1111/ecog.02881
- Phillips, S. J., Anderson, R. P., & Schapire, R. E. (2006). Maximum entropy modeling of species geographic distributions. *Ecological Modelling, 190*, 231–259. https://doi.org/10.1016/j.ecolmodel.2005.03.026
- Stobo-Wilson, A. M., et al. (2020). Bottom-up and top-down processes influence contemporary patterns of mammal species richness in Australia's monsoonal tropics. *Biological Conservation, 247*, 108638. https://doi.org/10.1016/j.biocon.2020.108638 (article review notes)
- Randin, C. F., et al. (2020). Monitoring biodiversity in the Anthropocene using remote sensing in species distribution models. *Remote Sensing of Environment, 239*, 111626. https://doi.org/10.1016/j.rse.2019.111626 (article review notes)
- Einoder, L. D., et al. (2023). Long term monitoring reveals the importance of large, long unburnt areas and smaller fires in moderating mammal declines in fire-prone savanna of northern Australia. *Journal of Applied Ecology, 60*(10), 2251–2266. https://doi.org/10.1111/1365-2664.14482 (article review notes)
- Aiello-Lammens, M. E., Boria, R. A., Radosavljevic, A., Vilela, B., & Anderson, R. P. (2015). spThin: An R package for spatial thinning of species occurrence records for use in ecological niche models. *Ecography, 38*(5), 541–545. https://doi.org/10.1111/ecog.01132
- Phillips, S. J., Dudík, M., Elith, J., et al. (2009). Sample selection bias and presence-only distribution models: Implications for background and pseudo-absence data. *Ecological Applications, 19*(1), 181–197. https://doi.org/10.1890/07-2153.1
- Fielding, A. H., & Bell, J. F. (1997). A review of methods for the assessment of prediction errors in conservation presence/absence models. *Environmental Conservation, 24*(1), 38–49. https://doi.org/10.1017/S0376892997000088
- Lobo, J. M., Jiménez-Valverde, A., & Real, R. (2008). AUC: A misleading measure of the performance of predictive distribution models. *Global Ecology and Biogeography, 17*(2), 145–151. https://doi.org/10.1111/j.1466-8238.2007.00358.x

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac09_species_distribution_model.js</strong> (427 lines)</summary>

```javascript
/**** Prac 09 — Habitat suitability / species distribution model: Gouldian finch (Erythrura gouldiae), NT
 * Presence data: Atlas of Living Australia (ala.org.au) → download occurrences (CSV), keep records since 2000 with
 *   coordinate uncertainty < 1 km. Upload to GEE: Assets → NEW → CSV file → in Advanced options set the X column to
 *   decimalLongitude and the Y column to decimalLatitude → copy the asset ID into FINCH_ASSET (SETTINGS section).
 *   The prac page (Activity 9.1) gives the ALA download steps one by one.
 * Models: Random Forest (probability) and Maxent (ee.Classifier.amnhMaxent) with background points.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: where in the NT is habitat suitable for the endangered Gouldian finch (or your assigned species)?
 *   Links ALA presence records to climate, vegetation, fire and water layers, compares them with background points
 *   drawn from the modelling region (the records' bounding box + 150 km, clipped to the NT), and fits two models
 *   (Random Forest and Maxent). It maps suitability (0–1), tests the models with a random split and with
 *   spatial-block cross-validation, and summarises suitability in AREA (the Daly catchment, or your tile).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Upload the presence data (prac page, Activity 9.1), then EDIT FINCH_ASSET in the SETTINGS section:
 *       Code Editor → Assets tab → click the uploaded asset → copy its ID (it looks like
 *       projects/YOUR_PROJECT/assets/gouldian_finch_ALA) and paste it between the quotes.
 *   (3) Click Run. The script stops at the mute marker below section 2 (a line holding only "/*"), so the first
 *       Run shows only the record counts and the modelling region. Check the counts, then delete that "/*" line
 *       and click Run again for the models. The cross-validation in 4c trains five extra models: allow a few minutes.
 *   (4) Read the Console, turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *   Other settings (SETTINGS section): USE_MY_TILE (area for the suitability summary), USE_MY_SPECIES and
 *   MY_SPECIES_ASSET (your assigned species), and the model-test settings BACKGROUND,
 *   TARGET_GROUP_ASSET, DROP_PREDICTORS and MAXENT_FEATURES.
 *
 * WHAT YOU WILL SEE:
 *   First Run (mute marker in place): Console: species modelled, records in the asset, records inside the NT, and
 *   a status line; Map: the records and the modelling region.
 *   After deleting the mute marker: Map: Suitability — Random Forest; Suitability — Maxent (off); thinned presences
 *   (red); presences with their fold number (4c, off; click with the Inspector to see 'fold'); AREA outline.
 *   Console: presences with predictor values and thinned presence counts; background count; test AUC and ROC curve
 *   for RF and Maxent; spatial-block AUC per fold and its mean; RF variable importance bar chart; mean suitability
 *   and share above 0.5 in AREA.
 *
 * DATA:
 *   - Your uploaded asset: presences of the species from the Atlas of Living Australia (points, since 2000).
 *   - FAO/GAUL/2015/level1 — state boundaries (NT outline).
 *   - WWF/HydroATLAS/v1/Basins/level05 — Daly catchment outline (from the MY ALLOCATION block).
 *   - WORLDCLIM/V1/BIO — WorldClim bioclimatic variables, ~1 km, 1960–1990 climate averages.
 *   - NASA/NASADEM_HGT/001 — NASADEM elevation, 30 m.
 *   - MODIS/061/MOD13A3 — MODIS monthly NDVI, 1 km, 2015–2024.
 *   - MODIS/061/MOD44B — MODIS yearly percent tree cover, 250 m, 2015–2024.
 *   - MODIS/061/MCD64A1 — MODIS monthly burned area (BurnDate), 500 m, 2005–2024.
 *   - JRC/GSW1_4/GlobalSurfaceWater ('occurrence') — 30 m, 1984–2021.
 *   All predictors are resampled to 1 km (SCALE) in EPSG:3577.
 *
 * LINKS: pracs/prac09-species-distribution-modelling-gouldian-finch.md
 *   (course repository). Feeds Prac 09 (Activities 9.1–9.3) and AT4 (option (e), habitat suitability: Activity 9.3).
 *
 * KEY GEE IDEAS:
 *   - Building a multi-band predictor stack and fixing its projection and scale (reproject).
 *   - sampleRegions (values at points) vs sample (values at random pixels); distinct() to thin points.
 *   - Classifiers in PROBABILITY mode (Random Forest, Maxent) and classify() for maps and tables.
 *   - Server-side lists, arrays and map() to compute ROC curves and AUC.
 *
 * Q = core (ENV306 and ENV506). EXT = ENV506 extension.
 ****/


// ===================== MY ALLOCATION — edit STUDENT_NUMBER only =====================
// This block is identical in every prac script. It works out YOUR tile, YOUR years and YOUR settings from
// your student number, exactly as prac00 does, so you never need to paste a polygon or load an asset.
// EDIT the next line: your digits only (s123456 → 123456). Use the same number in every script.
var STUDENT_NUMBER = 123456;   // <-- EDIT HERE
var COHORT_SALT = 2027;        // staff only: rotates allocations between cohorts. Do not change.
if (STUDENT_NUMBER === 123456) {
  print('⚠ STUDENT_NUMBER is still the example (123456). Edit STUDENT_NUMBER in the MY ALLOCATION block, or your results are not for your tile.');
}
// pickC: the same deterministic pick as prac00, done in your browser (plain JavaScript numbers).
function pickC(list, k) { return list[(STUDENT_NUMBER * k + COHORT_SALT) % list.length]; }
function rangeC(a, b) { var out = []; for (var y = a; y <= b; y++) out.push(y); return out; }
// Your personal years and settings (plain numbers and text, usable anywhere in the script).
var MY_FOCUS_YEAR = pickC(rangeC(2005, 2024), 31);                     // focus year (Pracs 02–03)
var MY_CHANGE_GAP = pickC([5, 6, 7, 8], 17);
var MY_CHANGE_YEAR_A = pickC(rangeC(2014, 2024 - MY_CHANGE_GAP), 37);      // change-detection years (Prac 05)
var MY_CHANGE_YEAR_B = MY_CHANGE_YEAR_A + MY_CHANGE_GAP;
var MY_CLEARING_START = pickC([2019, 2020], 13);                     // clearing period (Prac 06): START to START + 4
var MY_FIRE_START = pickC([2010, 2011], 11);                         // fire window (Prac 07): START to START + 9 (ends 2019 or 2020)
var MY_CROC_RIVER = pickC(['Adelaide', 'Mary', 'Daly', 'Liverpool', 'Blyth', 'Glyde'], 19);   // Extension E1
var MY_URBAN_SITE = pickC(['Palmerston', 'Darwin northern suburbs', 'Litchfield rural fringe', 'Katherine',
                           'Alice Springs', 'Nhulunbuy'], 23);                                  // Extension E2
var MY_URBAN_PAIR = pickC([[2016, 2024], [2017, 2025], [2018, 2025], [2016, 2023]], 29);        // Extension E2
var MY_SPECIES = pickC(['Gouldian finch (Erythrura gouldiae)', 'Partridge pigeon (Geophaps smithii)',
  'Northern quoll (Dasyurus hallucatus)', 'Black-footed tree-rat (Mesembriomys gouldii)',
  'Brush-tailed rabbit-rat (Conilurus penicillatus)', 'Red goshawk (Erythrotriorchis radiatus)'], 43);   // Prac 09
var MY_ALPHA_PAIR = pickC([[2018, 2024], [2019, 2024], [2018, 2023], [2019, 2023]], 41);        // Extension E3
// Your tile: the same 20 km grid over the Daly catchment as prac00 (computed on Google's servers).
var MY_DALY = ee.FeatureCollection('WWF/HydroATLAS/v1/Basins/level05')
  .filterBounds(ee.Geometry.Point([131.25, -14.07])).geometry();
var MY_GRID = MY_DALY.coveringGrid(ee.Projection('EPSG:3577').atScale(20000))
  .map(function(cell) {
    var inside = cell.geometry().intersection(MY_DALY, 100).area(100).divide(cell.geometry().area(100));
    return cell.set('inside', inside);
  })
  .filter(ee.Filter.gt('inside', 0.99)).sort('system:index')
  .map(function(cell) { return cell.setGeometry(cell.geometry().transform('EPSG:4326', 10)); })
  .sort('system:index');
var MY_TILE_INDEX = ee.Number(STUDENT_NUMBER).multiply(7919).add(COHORT_SALT).mod(MY_GRID.size());
var MY_TILE = ee.Feature(MY_GRID.toList(MY_GRID.size()).get(MY_TILE_INDEX)).geometry();   // your 20 km tile
var MY_TILE_ID = ee.String('DALY-').cat(MY_TILE_INDEX.int().format('%03d'));
print('MY ALLOCATION — student', STUDENT_NUMBER, 'tile', MY_TILE_ID);
// ===================== END MY ALLOCATION =====================

// ---------- RUN ON: the teaching example, or MY TILE ----------
// false = the teaching example used in class. true = your own tile and years (assessment work).
// Nothing else needs editing to switch: every section below uses AREA and the years set here.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile
// AREA is only used for the suitability summary in section 5b (mean suitability and share above 0.5).
// Teaching example: the whole Daly River catchment (MY_DALY, from the MY ALLOCATION block).
var TEACHING_AREA = MY_DALY;
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Daly River catchment');

// ---------- SETTINGS: species, presence asset and model tests ----------
// Species. false = Gouldian finch (the teaching example). true = your assigned species:
// upload its ALA records the same way and paste the asset ID into MY_SPECIES_ASSET.
var USE_MY_SPECIES = false;   // <-- EDIT: true for your assigned species
var FINCH_ASSET = 'projects/YOUR_PROJECT/assets/gouldian_finch_ALA';    // <-- EDIT: your Gouldian finch asset ID
var MY_SPECIES_ASSET = 'projects/YOUR_PROJECT/assets/my_species_ALA';   // <-- EDIT: your assigned species' asset ID
var SPECIES_NAME = USE_MY_SPECIES ? MY_SPECIES : 'Gouldian finch (Erythrura gouldiae)';
var OCC_ASSET = USE_MY_SPECIES ? MY_SPECIES_ASSET : FINCH_ASSET;
print('Species modelled', SPECIES_NAME);
print('Your assigned species', MY_SPECIES);
if (OCC_ASSET.indexOf('YOUR_PROJECT') >= 0) {
  print('⚠ The presence asset ID is still the placeholder. Paste your own asset ID into ' +
        (USE_MY_SPECIES ? 'MY_SPECIES_ASSET' : 'FINCH_ASSET') + ' (SETTINGS section), or the next lines will show an error.');
}
// Model-test settings (tests P1–P4; see the prac page). Leave them as they are for the class run.
// BACKGROUND: 'random' = random 1 km pixels in the modelling region (default);
//             'targetGroup' = records of related species from ALA (TARGET_GROUP_ASSET), which share the sampling
//             bias of the presences (test P2).
var BACKGROUND = 'random';   // <-- EDIT (P2): 'random' or 'targetGroup'
var TARGET_GROUP_ASSET = 'projects/YOUR_PROJECT/assets/target_group_ALA';   // <-- EDIT (P2): target-group asset ID
// DROP_PREDICTORS: names of predictor bands to leave out, e.g. ['fire_freq', 'late_fire_freq'] for "no fire" (P3).
var DROP_PREDICTORS = [];   // <-- EDIT (P3)
// MAXENT_FEATURES: which Maxent feature types may be used (P4).
//   'auto' = Maxent chooses from the number of training samples (autoFeature: true, the default);
//   'linear' = linear only; 'linearQuadratic' = linear + quadratic; 'linearHinge' = linear + hinge;
//   'all' = linear, quadratic, product, threshold and hinge.
var MAXENT_FEATURES = 'auto';   // <-- EDIT (P4)
print('Model-test settings: BACKGROUND, DROP_PREDICTORS, MAXENT_FEATURES', BACKGROUND, DROP_PREDICTORS, MAXENT_FEATURES);

// ---------- 1 Study area ----------
// The NT boundary. SCALE (metres) is the pixel size for every predictor and sample.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory')).geometry();
Map.centerObject(nt, 5);
var SCALE = 1000;   // 1 km: matches the coarsest predictors (WorldClim, MODIS NDVI) and the ALA location accuracy (< 1 km)

// ---------- 2 Data: occurrences ----------
// PRESENCE points = places where the species was recorded. Each uploaded row is a point because you set the
// X (longitude) and Y (latitude) columns when uploading; the script uses those point geometries (not column names).
var occAll = ee.FeatureCollection(OCC_ASSET);
print('2: Records in your uploaded asset', occAll.size());
// Keep only records inside the NT. Records without a location (no geometry) are dropped here too.
var occ = occAll.filterBounds(nt);
print('2: Records inside the NT', occ.size());
print('2: Status', ee.Algorithms.If(occ.size().eq(0),
  'NO RECORDS INSIDE THE NT. Most likely the upload did not turn the rows into points: delete the asset and upload the ' +
  'CSV again with Advanced options X column = decimalLongitude and Y column = decimalLatitude (prac page, Activity 9.1). ' +
  'Also check that the CSV holds records from the NT.',
  'OK: records loaded as points. Check the red dots on the map, then delete the /* line below section 2 and Run again.'));
Map.addLayer(occ, {color: 'red'}, '2: Records inside the NT');

// The modelling region: the bounding box of all records, buffered by 150 km, clipped to the NT.
// Background points and the suitability maps cover this region only (not the whole NT).
var bbox = occ.geometry().bounds(100).buffer(150000);
// Take the intersection of the NT and bbox (i.e. the overlap)
var region = bbox.intersection(nt, ee.ErrorMargin(1));
Map.addLayer(ee.FeatureCollection(region).style({color: 'blue', fillColor: '00000000', width: 2}), {},
  '2: Modelling region (records bbox + 150 km, within the NT)');


//--------------------------------------------------
// STOP HERE on the first Run: set FINCH_ASSET (SETTINGS section), click Run, and check '2: Records inside the NT'
// and '2: Status'. When the status says OK, delete the line below that holds only "/*" and click Run again.
/*
//--------------------------------------------------

// ---------- 2b Predictors ----------
// Environmental layers that may limit where the species can live: climate, terrain, greenness, tree cover, fire and water.
// Each becomes one band of the predictor stack below.
var bio = ee.Image('WORLDCLIM/V1/BIO');
var dem = ee.Image('NASA/NASADEM_HGT/001').select('elevation');
// MODIS NDVI is stored as integers; × 0.0001 is the scale factor that gives NDVI (unitless, −1 to 1).
var ndviMean = ee.ImageCollection('MODIS/061/MOD13A3').filterDate('2015-01-01', '2025-01-01').select('NDVI').mean().multiply(0.0001);
// Late dry-season (Aug–Oct) greenness: shows where vegetation stays green when food and water are scarce.
var ndviDry = ee.ImageCollection('MODIS/061/MOD13A3').filterDate('2015-01-01', '2025-01-01')
  .filter(ee.Filter.calendarRange(8, 10, 'month')).select('NDVI').mean().multiply(0.0001);
// Mean percent tree cover (0–100 %) over 2015–2024: hollow-bearing trees are needed for nesting.
var treeCover = ee.ImageCollection('MODIS/061/MOD44B').filterDate('2015-01-01', '2025-01-01').select('Percent_Tree_Cover').mean();
// Fire frequency: for each year 2005–2024, BurnDate (day of year burnt; 0 = not burnt) > 0 means burnt that year.
// unmask(0) treats missing as unburnt. sum() over the 20 yearly 1/0 images = number of years burnt.
var fires = ee.ImageCollection.fromImages(ee.List.sequence(2005, 2024).map(function(y) {
  return ee.ImageCollection('MODIS/061/MCD64A1').filter(ee.Filter.calendarRange(y, y, 'year'))
    .select('BurnDate').max().gt(0).unmask(0);
})).sum();
// Late-season fires: latest burn day ≥ 213 (about 1 August) — hotter, more destructive fires. Counts years with one.
var lateFires = ee.ImageCollection.fromImages(ee.List.sequence(2005, 2024).map(function(y) {
  return ee.ImageCollection('MODIS/061/MCD64A1').filter(ee.Filter.calendarRange(y, y, 'year'))
    .select('BurnDate').max().gte(213).unmask(0);
})).sum();
// Water: pixels with water in > 50 % of JRC observations (a starting value — test others). Finches drink daily.
var water = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(50).unmask(0);
// fastDistanceTransform gives SQUARED distance in pixels (searching up to 500 pixels). sqrt() → pixels;
// × pixel side length (sqrt of pixel area, m) → metres. reproject fixes the grid (EPSG:3577 at 250 m) so the
// result doesn't change with the map zoom level.
var distWater = water.fastDistanceTransform(500, 'pixels').sqrt().multiply(ee.Image.pixelArea().sqrt())
  .reproject({crs: 'EPSG:3577', scale: 250});

// Stack all predictors into one image and give each band a clear name.
// WorldClim stores temperature as °C × 10, so ÷ 10 gives °C. bio12 = annual rainfall (mm); bio15 = rainfall
// seasonality (coefficient of variation, %).
// EPSG:3577 = GDA94 / Australian Albers, an equal-area projection in metres — every 1 km pixel has the same area.
var predictorsAll = ee.Image.cat([
  bio.select('bio01').divide(10).rename('temp_mean'),
  bio.select('bio05').divide(10).rename('temp_max_warm'),
  bio.select('bio12').rename('rain_annual'),
  bio.select('bio15').rename('rain_seasonality'),
  dem.rename('elevation'),
  ee.Terrain.slope(dem).rename('slope'),
  ndviMean.rename('ndvi_mean'), ndviDry.rename('ndvi_dry'),
  treeCover.rename('tree_cover'),
  fires.rename('fire_freq'), lateFires.rename('late_fire_freq'),
  distWater.rename('dist_water_m')
]).clip(region).reproject({crs: 'EPSG:3577', scale: SCALE});
// DROP_PREDICTORS (SETTINGS) removes the listed bands; with [] all 12 predictors are kept.
var predictors = predictorsAll.select(predictorsAll.bandNames().removeAll(DROP_PREDICTORS));
var bands = predictors.bandNames();   // server-side list of the predictor names used
print('2b: Predictors used (12 unless DROP_PREDICTORS removes some)', bands);

// Q: Justify each predictor ecologically for a granivorous savanna finch that nests in tree hollows and drinks daily
//    (or for your assigned species).

// ---------- 3 Presence & background ----------
// PRESENCE (pa = 1): where the species WAS recorded. BACKGROUND (pa = 0): points in the modelling region (records'
// bounding box + 150 km, clipped to the NT) that describe the environments available. Background points are NOT
// absences — the species may live there unrecorded. So the model learns how presence sites differ from the modelling
// region in general, and its output is relative suitability, not true probability.
// Thin presences to one per predictor pixel (reduces sampling bias / pseudo-replication)
// Why thin: ALA records cluster near roads, towns and popular birding sites, and many records repeat the same spot.
// Without thinning, those places dominate the model and test points sit on top of training points.
// sampleRegions: read the predictor values at every presence point and tag it pa = 1. Points with any masked
// predictor are dropped. geometries: true keeps the point locations (needed for thinning and block CV).
var presence = predictors.sampleRegions({collection: occ.map(function(f) { return f.set('pa', 1); }),
  properties: ['pa'], scale: SCALE, geometries: true, tileScale: 4});
print('3: Presences with all predictor values (before thinning)', presence.size());
// addCell(): give each point a grid-cell ID from its Albers x and y (metres ÷ 1000, rounded down), e.g. "123_-1456".
// transform('EPSG:3577', 1): convert the point to Albers metres (1 m allowed error).
function addCell(f) {
  var c = f.geometry().transform('EPSG:3577', 1).coordinates();
  return f.set('cell', ee.Number(c.get(0)).divide(SCALE).floor().int().format('%d')
    .cat('_').cat(ee.Number(c.get(1)).divide(SCALE).floor().int().format('%d')));
}
presence = presence.map(addCell).distinct('cell');   // keep one presence per 1 km cell
print('3: Thinned presences (one per 1 km cell)', presence.size());

// Background, chosen by BACKGROUND (SETTINGS):
//  'random': up to 10,000 random 1 km pixels in the modelling region (seed 11 = repeatable), keep a random 5,000
//            (sample() returns points grouped by place, so the first 5,000 would not be a random subset), tag pa = 0.
//  'targetGroup': the records in TARGET_GROUP_ASSET inside the modelling region, thinned to one per 1 km cell like
//                 the presences, at most 5,000 (a random 5,000 if there are more), tag pa = 0.
var background;
if (BACKGROUND === 'targetGroup') {
  background = predictors.sampleRegions({
      collection: ee.FeatureCollection(TARGET_GROUP_ASSET).filterBounds(region).map(function(f) { return f.set('pa', 0); }),
      properties: ['pa'], scale: SCALE, geometries: true, tileScale: 4})
    .map(addCell).distinct('cell').randomColumn('bgr', 11).limit(5000, 'bgr');
} else {
  if (BACKGROUND !== 'random') { print('⚠ BACKGROUND must be \'random\' or \'targetGroup\'. Using random.'); }
  background = predictors.sample({region: region, scale: SCALE, numPixels: 10000, seed: 11, geometries: true, tileScale: 4})
    .randomColumn('bgr', 11).limit(5000, 'bgr').map(function(f) { return f.set('pa', 0); });
}
print('3: Background points (' + (BACKGROUND === 'targetGroup' ? 'target group' : 'random') + ')', background.size());

// Merge presences and background, add a random number 0–1 (seed 5), and split 70 % train / 30 % test.
var data = presence.merge(background).randomColumn('rand', 5);
var train = data.filter(ee.Filter.lt('rand', 0.7));
var test = data.filter(ee.Filter.gte('rand', 0.7));

// ---------- 4 Models ----------
// Two common SDM methods trained on the same data: Random Forest (many decision trees) and Maxent.
// RF: 500 trees; minLeafPopulation: 5 limits overfitting; PROBABILITY mode outputs the share of trees voting presence (0–1).
var rf = ee.Classifier.smileRandomForest({numberOfTrees: 500, minLeafPopulation: 5, seed: 1})
  .setOutputMode('PROBABILITY').train(train, 'pa', bands);
// Maxent: designed for presence-background data. MAXENT_FEATURES (SETTINGS) chooses the response shapes it may use.
// With autoFeature: true Maxent chooses them itself from the number of training samples, and the five
// feature switches (linear, quadratic, product, threshold, hinge) are ignored.
var MAXENT_OPTIONS = {
  auto:            {autoFeature: true},
  linear:          {autoFeature: false, linear: true, quadratic: false, product: false, threshold: false, hinge: false},
  linearQuadratic: {autoFeature: false, linear: true, quadratic: true,  product: false, threshold: false, hinge: false},
  linearHinge:     {autoFeature: false, linear: true, quadratic: false, product: false, threshold: false, hinge: true},
  all:             {autoFeature: false, linear: true, quadratic: true,  product: true,  threshold: true,  hinge: true}
};
var mxParams = MAXENT_OPTIONS[MAXENT_FEATURES];
if (!mxParams) {
  print('⚠ MAXENT_FEATURES must be auto, linear, linearQuadratic, linearHinge or all. Using auto.');
  mxParams = MAXENT_OPTIONS.auto;
}
mxParams.seed = 1;
var maxent = ee.Classifier.amnhMaxent(mxParams)
  .train(train, 'pa', bands);   // outputs a 'probability' band (cloglog by default)

// classify() applies each model to every pixel of the predictor stack → suitability maps (0–1).
var suitRF = predictors.classify(rf).rename('suitability_RF');
var suitMX = predictors.classify(maxent).select('probability').rename('suitability_Maxent');

// ---------- 4b Evaluation: ROC / AUC on the test set ----------
// ROC curve: for thresholds 0, 0.02 … 1, the true positive rate (test presences scored ≥ threshold) vs the false
// positive rate (test background scored ≥ threshold). AUC = area under that curve: 0.5 = no better than random,
// 1 = perfect. With background points (not absences) the best possible AUC is below 1.
function auc(classifier, name, outBand) {
  var scored = test.classify(classifier, 'score');   // RF: the probability goes into property 'score'
  // Maxent writes its result to 'probability', so copy that into 'score' instead.
  if (outBand) { scored = test.classify(classifier).map(function(f) { return f.set('score', f.get(outBand)); }); }
  var pos = scored.filter(ee.Filter.eq('pa', 1)), neg = scored.filter(ee.Filter.eq('pa', 0));
  var nPos = pos.size(), nNeg = neg.size();
  var thresholds = ee.List.sequence(0, 1, 0.02);
  var roc = ee.FeatureCollection(thresholds.map(function(t) {
    var tpr = pos.filter(ee.Filter.gte('score', t)).size().divide(nPos);   // sensitivity
    var fpr = neg.filter(ee.Filter.gte('score', t)).size().divide(nNeg);   // 1 − specificity
    return ee.Feature(null, {threshold: t, TPR: tpr, FPR: fpr});
  })).sort('FPR');
  // Trapezoid rule: AUC = sum of (step in FPR) × (average TPR of the two neighbouring points).
  var fprL = ee.Array(roc.aggregate_array('FPR')), tprL = ee.Array(roc.aggregate_array('TPR'));
  var n = fprL.length().get([0]);   // number of ROC points
  var dx = fprL.slice(0, 1).subtract(fprL.slice(0, 0, n.subtract(1)));   // FPR[i+1] − FPR[i]
  var yAvg = tprL.slice(0, 1).add(tprL.slice(0, 0, n.subtract(1))).divide(2);   // (TPR[i+1] + TPR[i]) / 2
  var aucVal = dx.multiply(yAvg).reduce('sum', [0]).get([0]);
  print(name + ' test AUC', aucVal);
  print(ui.Chart.feature.byFeature(roc, 'FPR', 'TPR').setOptions({title: name + ' ROC curve',
    hAxis: {title: 'False positive rate'}, vAxis: {title: 'True positive rate'}, pointSize: 2}));
  return roc;
}
auc(rf, 'Random Forest');
auc(maxent, 'Maxent', 'probability');

// ---------- 4c Spatial block cross-validation (50 km blocks, 5 folds) ----------
// Random splits put test points next to training points, so AUC is optimistic. Hold out whole blocks instead.
// Nearby points have similar environments (spatial autocorrelation). In a random split the model is tested on points
// almost identical to ones it trained on, so it looks better than it is. Holding out whole 50 km blocks forces it
// to predict into new areas — a harder, more honest test, so expect a LOWER AUC than in 4b.
var BLOCK = 50000;   // metres
var FOLDS = 5;   // each block is assigned to one of 5 folds; each fold is held out once
// Assign every point (presence and background) to a 50 km block from its Albers coordinates, then to a fold.
// (7·bx + 13·by) mod 5 is a simple rule that scatters neighbouring blocks across different folds; abs() avoids
// negative fold numbers from negative coordinates.
var blocked = data.map(function(f) {
  var c = f.geometry().transform('EPSG:3577', 1).coordinates();
  var bx = ee.Number(c.get(0)).divide(BLOCK).floor();   // block column
  var by = ee.Number(c.get(1)).divide(BLOCK).floor();   // block row
  return f.set('fold', bx.multiply(7).add(by.multiply(13)).mod(FOLDS).abs().int());
});
// aucValue(): the same ROC/AUC calculation as in 4b, returning just the AUC number.
function aucValue(scored) {   // scored needs 'pa' and 'score'
  var pos = scored.filter(ee.Filter.eq('pa', 1)), neg = scored.filter(ee.Filter.eq('pa', 0));
  var roc = ee.FeatureCollection(ee.List.sequence(0, 1, 0.02).map(function(t) {
    return ee.Feature(null, {TPR: pos.filter(ee.Filter.gte('score', t)).size().divide(pos.size()),
                             FPR: neg.filter(ee.Filter.gte('score', t)).size().divide(neg.size())});
  })).sort('FPR');
  var x = ee.Array(roc.aggregate_array('FPR')), y = ee.Array(roc.aggregate_array('TPR'));
  var n = x.length().get([0]);
  return x.slice(0, 1).subtract(x.slice(0, 0, n.subtract(1)))
    .multiply(y.slice(0, 1).add(y.slice(0, 0, n.subtract(1))).divide(2)).reduce('sum', [0]).get([0]);
}
// For each fold k: train RF on all other folds, test on fold k. 200 trees (fewer than in 4) to keep it faster.
// n_test_presences shows how many presences each fold holds — a fold with very few gives an unstable AUC.
var cv = ee.FeatureCollection(ee.List.sequence(0, FOLDS - 1).map(function(k) {
  var tr = blocked.filter(ee.Filter.neq('fold', k)), te = blocked.filter(ee.Filter.eq('fold', k));
  var m = ee.Classifier.smileRandomForest({numberOfTrees: 200, minLeafPopulation: 5, seed: 1})
    .setOutputMode('PROBABILITY').train(tr, 'pa', bands);
  return ee.Feature(null, {fold: k, n_test_presences: te.filter(ee.Filter.eq('pa', 1)).size(),
    AUC_spatial: aucValue(te.classify(m, 'score'))});
}));
print('4c: Spatial-block CV (RF) per fold', cv);
print('4c: Mean spatial-block AUC (compare with the random-split AUC above)', cv.aggregate_mean('AUC_spatial'));
Map.addLayer(blocked.filter(ee.Filter.eq('pa', 1)).style({color: 'black', pointSize: 3}), {}, '4c: Presences (inspect fold property)', false);

// Variable importance from the main RF model: how much each predictor contributed to its splits (larger = more).
// explain() returns a dictionary; its 'importance' entry maps band name → importance score.
var imp = ee.Dictionary(rf.explain().get('importance'));
print(ui.Chart.array.values(imp.values(), 0, imp.keys()).setChartType('BarChart')
  .setOptions({title: 'RF variable importance', legend: {position: 'none'}}));

// ---------- 5 Visualise ----------
// Suitability 0 (pale) to 1 (dark green). Compare the two models by switching layers on and off.
var vis = {min: 0, max: 1, palette: ['#f7fcf5', '#c7e9c0', '#74c476', '#238b45', '#00441b']};
Map.addLayer(suitMX, vis, 'Suitability — Maxent', false);
Map.addLayer(suitRF, vis, 'Suitability — Random Forest');
Map.addLayer(presence, {color: 'red'}, 'Presences (thinned)');

// ---------- 5b Suitability in AREA: the Daly catchment (teaching example) or your tile ----------
// Mean suitability (0–1) and the share of AREA's 1 km pixels with suitability > 0.5, for both models.
// gt(0.5) gives 1 where suitability > 0.5 and 0 elsewhere, so the mean of that 0/1 image is the share (0–1).
// Only pixels with a suitability value count: if part of AREA lies outside the modelling region it is left out.
Map.addLayer(ee.FeatureCollection(AREA).style({color: 'black', fillColor: '00000000', width: 2}), {}, '5b: AREA outline');
var suitBoth = suitRF.addBands(suitMX);   // bands suitability_RF, suitability_Maxent
function meanInArea(img) {
  return img.reduceRegion({reducer: ee.Reducer.mean(), geometry: AREA, scale: SCALE, crs: 'EPSG:3577',
    maxPixels: 1e10, tileScale: 4});
}
print('5b: Mean suitability in AREA (0–1)', meanInArea(suitBoth));
print('5b: Share of AREA with suitability > 0.5 (0–1; × 100 = %)', meanInArea(suitBoth.gt(0.5)));
// Self-check: number of 1 km pixels used. A 20 km tile is 400 km², so about 400 pixels if it lies fully inside the
// modelling region; fewer means part of AREA has no suitability value (outside the region or a masked predictor).
print('5b: Number of 1 km pixels with a suitability value in AREA', suitRF.reduceRegion({reducer: ee.Reducer.count(),
  geometry: AREA, scale: SCALE, crs: 'EPSG:3577', maxPixels: 1e10, tileScale: 4}).get('suitability_RF'));

// ---------- 6 Export ----------
// Save both suitability maps as one 2-band GeoTIFF to Google Drive (start it in the Tasks tab).
// region.bounds() = the bounding rectangle of the modelling region; scale: 1 km; crs: Australian Albers (equal-area).
// The task name says which species (finch or myspecies) and which run (example or mytile).
Export.image.toDrive({image: suitBoth.float(),
  description: 'Prac09_suitability_' + (USE_MY_SPECIES ? 'myspecies' : 'finch') + '_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: region.bounds(), scale: SCALE, crs: 'EPSG:3577', maxPixels: 1e11});

// Q: Which predictors matter most? Does this fit what is known about Gouldian finch ecology (fire, seeding grasses, water, hollows)
//    (or the ecology of your assigned species)?
// Q: Where do RF and Maxent disagree? Why might presence-background models over-predict near roads and towns?
// Q: How could land managers use the map (fire management, grazing, clearing approvals)? What must they be told about its limits?
// Q: How much lower is the spatial-block AUC than the random-split AUC? What does the gap tell you about spatial autocorrelation?
// EXT: Vary BLOCK (25, 50, 100 km), relate it to the range of a variogram of the residuals, and add Maxent to the block CV.
// EXT: Correct sampling bias with a target-group background (BACKGROUND = 'targetGroup'; other ALA bird records) and compare maps.
// EXT: Project the model under a +1.5 °C temperature shift (edit temp layers) and discuss assumptions of SDM transferability.
/* */
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 08](prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md) · [Extension E1 →](pracE1-crocodile-biomass-modelling-with-sar-floodplain-inundation.md)
