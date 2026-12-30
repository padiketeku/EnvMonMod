[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 04](prac04-land-cover-mapping-and-landscape-metrics.md) · [Prac 06 →](prac06-monitoring-land-clearing.md)

# Prac 05: Change detection: bi-temporal transitions, LandTrendr and CCDC

**When:** [Week 6](../weeks/week06.md) lab (Wed 1 Sep; transition matrix, Activity 5.1, for group topic C and AT4) and [Week 7](../weeks/week07.md) lab (Wed 8 Sep; LandTrendr and CCDC, Activity 5.2) · **Scripts:** [`prac05a_transition_matrix.js`](../scripts/prac05a_transition_matrix.js), [`prac05b_landtrendr_ccdc.js`](../scripts/prac05b_landtrendr_ccdc.js) · **ULOs:** 1, 2, 3 

**Also available in:** Python and R versions of LandTrendr in [`prac02_05_trends_seasonality_change.py`](../alternatives/python/prac02_05_trends_seasonality_change.py) and [`prac02_05_trends_seasonality_change.R`](../alternatives/r/prac02_05_trends_seasonality_change.R); QGIS [recipe](../alternatives/qgis/README.md). The transition matrix (`prac05a`) and the area-adjusted change (`prac04c`, step 8) are Code Editor only.

**Purpose.** Detect change between two dates in your own tile (your transition matrix), then over decades with LandTrendr and CCDC.

> **Before you start.**
>
> 1. Open the scripts in the Code Editor: paste them from the [Full scripts](#full-scripts) section at the end of this page, or from [`scripts/`](../scripts/).
> 2. **Save as** a copy in your Owner repository (one copy per script).
> 3. In each script, set `STUDENT_NUMBER` at the top of the MY ALLOCATION block: the same number you used in `prac00`.

## 1. Concept notes

Landscapes change abruptly (clearing, fire, flood) and gradually (woody thickening, drying). Change detection has two families:

| Family | Methods | Strengths | Weaknesses |
| --- | --- | --- | --- |
| **Bi-temporal** | Image differencing (dNDVI, dNBR), ratioing, change-vector analysis, **post-classification comparison** (a transition matrix) | Simple; easy to explain; "from–to" classes | Sensitive to the two dates chosen, phenology, registration and classification error |
| **Multi-temporal** | **LandTrendr** (annual segments), **CCDC** (harmonic model breaks) | Uses the whole record; dates and magnitudes of change; separates noise from persistent change | Parameter tuning; computationally heavy |

**The transition matrix** cross-tabulates the class of each pixel at time A (rows) against its class at time B (columns). The diagonal shows persistence and the off-diagonal cells show change, such as Tree cover → Cropland (woodland → agriculture). With classification accuracy p at each date, a rough guide is that the chance a pixel is correct at *both* dates is about p², which is why apparent change is often inflated.

| Algorithm | Question | Input | Output | Main assumption |
| --- | --- | --- | --- | --- |
| LandTrendr | When did abrupt change occur, and how large was it? | One composite per year | Segments, year of disturbance, magnitude | Change is piecewise linear between vertices |
| CCDC | When did the land surface model break? | All clear observations, multiple bands | Harmonic segments (Prac 02) and break dates | A break is a persistent departure from the model |

**NT caveats.**

- Annual fire lowers NBR every dry season. LandTrendr therefore uses a spike filter and a fixed dry-season window.
- Wet/dry contrasts mean the two dates of a bi-temporal comparison must come from the same season.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| From–to change | Post-classification comparison and a transition matrix | Says which class became which, not just that something changed | Image differencing of one index | Singh (1989); Pontius et al. (2004) |
| One model for both years | Random Forest trained on 2021 and applied to YEAR_A and YEAR_B | Same class definitions in both years; errors still compound, so report them | A separate model per year | Olofsson et al. (2014) |
| Area of change (5.1 step 8) | Stratified random sample of the change map (`prac04c`), labelled from the Landsat composites; area-weighted estimators with 95 % confidence intervals | Change maps over-state change where either year is misclassified; a sample estimates the real change area and its uncertainty | Mapped (pixel-count) change only | Olofsson et al. (2014) |
| Two-date change | dNBR (NBR before − after) | Simple, widely used measure of vegetation loss | dNDVI | Key & Benson (2006) |
| Disturbance and regrowth history | LandTrendr temporal segmentation of annual NBR | Fits straight-line segments, so each drop (disturbance) and rise (recovery) gets a year, size and duration | CCDC; BFAST | Kennedy et al. (2010, 2018); White et al. (2017) |
| Breaks in all observations | CCDC (harmonic models with breaks) | Uses every clear image, so it can date change within a year | LandTrendr (annual only) | Zhu & Woodcock (2014); Arévalo et al. (2020) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

**Activity 5.1 – Bi-temporal change and the transition matrix (`prac05a`, Week 6 lab).**

`prac05a` always runs on **your tile** with **your change-detection years** (`MY_CHANGE_YEAR_A`, `MY_CHANGE_YEAR_B` from the MY ALLOCATION block): there is no teaching-example switch.

The 7 classes are those of Prac 04a: 0 Tree cover, 1 Shrub/grass, 2 Cropland, 3 Built-up, 4 Bare, 5 Water, 6 Mangrove. In the wording of the concept notes, Tree cover ≈ woodland and Cropland ≈ agriculture; Shrub/grass also includes grassland and herbaceous wetland.

**Training data: choose one before you start** (setting `USE_MY_TRAINING` in section 0 of the script):

- `USE_MY_TRAINING = false` (default, nothing to prepare): the script samples its own training points from ESA WorldCover 2021 as in Prac 04a (up to 300 points per class, seed 42), keeping only points whose 3 × 3 WorldCover neighbourhood (about one 30 m Landsat pixel) is a single class.
- `USE_MY_TRAINING = true`: your own polygons, the table asset `prac04_my_polygons` from Prac 04, Activity 4.1 step 12. Paste its Table ID (starting `projects/`) into `MY_TRAINING_ASSET`. Choose this only if a tutor has seen it run before the Week 6 lab: a missing asset or mistyped ID stops the script with an error that the asset was not found, and there is no time to fix that in the lab. If `MY_TRAINING_ASSET` still contains `YOUR_PROJECT`, the script prints a ⚠ warning and uses WorldCover instead.

Either choice is acceptable. Say which one you used (in AT2 and AT3 if your group topic is C, and in your AT4 oral), because it changes what your accuracy means (see "Known error sources" below).

1. Open `prac05a` (only if you chose your own polygons: set `USE_MY_TRAINING` and `MY_TRAINING_ASSET`) and click **Run**.
   **Check:** `Running on` shows your tile ID (`DALY-…`) and `Change-detection years: YEAR_A, YEAR_B` shows your two change-detection years, both the same as `prac00` printed for you. `Tile area (ha)` is about 40,000 (a 20 km tile is 400 km²). `Training data from` names the training source you chose. Record all four in your results log.
2. Read the table **Training points per class** and record it.
   **Check (WorldCover):** no class has more than 300 points; a class that does not occur in your tile has 0 points and cannot appear in your maps. **Check (your polygons):** the line `Your Prac 04a polygons inside your tile, per class (class number: count)` matches `Your polygons per class` in Prac 04a; a class with polygons but 0 points has polygons too small for 30 m Landsat pixels (redraw them larger in Prac 04a and export again, Activity 4.1 step 12).
3. Record `Hold-out accuracy (2021): overall, kappa`, `Producer's and user's accuracy` and the matrix printed as `Hold-out error matrix (2021): rows = reference 0–6, columns = predicted 0–6`.
   **Check:** the error matrix is 7 × 7, and its cells add up to less than the total in the training-points table (only the test part is in it: about 30 % with WorldCover; with your polygons the share depends on which polygons fell in the test part).
4. Read the table **Transition matrix (ha): rows = YEAR_A, columns = YEAR_B** (with your years in the title) and copy it into your results log. Rows are classes in YEAR_A, columns (`to_…`) are classes in YEAR_B, `row_total` is the area of each class in YEAR_A and the `Column total` row is the area of each class in YEAR_B.
   **Check:** each `row_total` equals the sum of its row, and the `row_total` of the `Column total` row equals `Classified area, both years (ha)`, apart from a few hectares of rounding. `Classified area, both years (ha)` is close to `Tile area (ha)`; it is smaller only where a year had no clear Landsat image.
5. Record `Persistence (% of classified area)` and `Gross change (% of classified area)`.
   **Check:** the two add up to 100, and persistence equals the sum of the seven diagonal cells (Tree cover → Tree cover, …, Mangrove → Mangrove) ÷ `Classified area, both years (ha)` × 100.
6. In the Layers list turn on `Land cover <YEAR_A>` and `Land cover <YEAR_B>` (your years; colours as in the legend), `Tree cover → Cropland` (red) and `Any change` (yellow). Use `Composite <YEAR_A>` and `Composite <YEAR_B>` (true colour) to judge whether a mapped change is real. Note in your results log where the largest changes are.
7. In the **Tasks** tab run `Prac05a_transition_matrix_<YEAR_A>_<YEAR_B>`. The CSV goes to the GEE_NT folder of your Google Drive. Keep it, and the Console table from step 4, with your results log.
   **Check:** the CSV has the columns `from_class`, `to_Tree_cover`, `to_Shrub_grass`, `to_Cropland`, `to_Built_up`, `to_Bare`, `to_Water`, `to_Mangrove`, `row_total`, and 8 rows (7 classes and `Column total`).
8. **Area-adjusted change** (required if your group topic is C; otherwise optional; about 40 minutes, after class, before the AT2 presentations). The `Any change` area in your matrix is a pixel count, and change maps over-state change wherever either year is misclassified (see "Compounding errors" below). In the **Tasks** tab also run `Prac05a_change_asset_mytile` (the asset `prac05a_change_mytile`: 1 = any change, 0 = no change). Then use `prac04c` exactly as in Prac 04, Activity 4.3 steps 1–5, with `MAP_SOURCE = 'change'` and this asset in `MAP_ASSET`. The sample has 25 points in the changed class and 50 in the unchanged class; the changed class is below the 50–100 points that Olofsson et al. (2014) recommend for a rare class such as change, so say so when you report it (see the sample-size note in Prac 04, Activity 4.3). For each point decide whether the land cover inside the square changed between `YEAR_A` and `YEAR_B`, by comparing `Ref: Landsat May–Oct <YEAR_A>` with `Ref: Landsat May–Oct <YEAR_B>` (the basemap shows only one recent date). Record `5: Change area (ha): mapped …; estimated … ± …` and the user's and producer's accuracy of the `Change` class.
   **Check:** the mapped change area equals `Gross change (% of classified area)` × `Classified area, both years (ha)` ÷ 100, to within about 1 % (the asset is resampled to the Australian Albers grid).
   - A few changed points in the large unchanged class can double the estimated change and widen its confidence interval: that is the omission error a pixel count cannot show. Landsat at 30 m also makes small changes hard to see, so say how confident you were.

**Known error sources in your matrix** (use them when you interpret it):

- **Labels from another map, or from your own reading of the imagery.** With WorldCover (default) the training labels are another map, not field data, so the hold-out accuracy measures agreement with WorldCover, not true accuracy. With your own polygons the accuracy measures agreement with your own labels; pixels inside one polygon are very similar, so even with the split by polygon the accuracy is usually optimistic.
- **Label date.** The labels describe 2021, so the Random Forest is trained on the 2021 composite and then applied unchanged to YEAR_A and YEAR_B. This assumes each class looks the same in every year; rainfall, fire, green-up and the sensor mix (Landsat 9 data begin in late 2021, so earlier composites are Landsat 8 only) can break that assumption. The hold-out accuracy is for 2021 only.
- **Mixed pixels.** A 30 m Landsat pixel can contain several 10 m WorldCover classes. Keeping only points in single-class 3 × 3 windows reduces this label error but does not remove it, and it leaves out the mixed edges where much real change happens. Your own polygons have the same problem at their edges.
- **Compounding errors.** Each map has its own errors; a pixel is correct in both years only if both maps are right there (about p² for accuracy p), so apparent change is often inflated. Step 8 measures how much, for your own map.

**Activity 5.2 – Multi-temporal change (`prac05b`, Week 7 lab).**

The RUN ON block has `USE_MY_TILE` (false = a Douglas–Daly teaching rectangle with years 2017 and 2024 and change period 2019–2023; true = your tile with your change-detection years and your clearing period as the change period). Optional settings: `MY_PROBE` (the point charted; default is the centre of your tile) and `CCDC_ASSET` (reuse a saved CCDC result, step 8).

*In class (teaching example):*

1. Open `prac05b`, set `STUDENT_NUMBER`, keep `USE_MY_TILE = false` and click **Run**. LandTrendr and CCDC are heavy: map tiles can take a minute or more to draw.
   **Check:** `Running on` shows `teaching example: Douglas–Daly box` and `Bi-temporal years: YEAR_A, YEAR_B` shows 2017 and 2024.
2. Bi-temporal change (script section **4 Warm-up: bi-temporal change (dNBR, two dates only)**): turn on `Bi-temporal dNBR 2017−2024`. Red = NBR went down (loss), green = NBR went up. Record what two dates cannot tell you.
3. LandTrendr (section **5 LandTrendr**): look at `LandTrendr: year of greatest disturbance` and turn on `LandTrendr: magnitude`. Open the chart **LandTrendr NBR at probe (raw vs fitted)** in the Console; the pixel charted is the `Probe point (chart in Console)` layer. Record the year and size of the largest drop at the probe.
   **Check:** the fitted line in the chart changes direction only at a few years (at most `maxSegments` = 6 segments).
4. Regrowth (section **5b LandTrendr regrowth (recovery) in the change period**): a falling fitted line is disturbance; a rising one (NBR up by more than `REC_T` = 0.10) is counted as regrowth. Turn on `LandTrendr: regrowth onset year (change period)` and `LandTrendr: regrowth magnitude (NBR rise)`. In the Console read `Change period (disturbance and regrowth tables)`, the table **LandTrendr disturbance and regrowth by year (ha), change period**, `Regrowth total in the change period (ha)` and `Disturbance total in the change period (ha)`, and record them. At the probe chart, find one rise and say whether it looks like regrowth after clearing or a fire scar fading (a rise within one or two years after a short drop).
   **Check:** the table has one row per year of the change period; each total equals the sum of its column; neither total is larger than `Study area (ha)`. A pixel can appear in both columns (disturbed, then regrowing).
5. CCDC (section **6 CCDC**): **zoom in** to a small part of the study area first (CCDC is computed for every pixel on screen), then turn on `CCDC: most recent break (year)` and `CCDC: number of breaks`. Use the **Inspector** tab to click pixels and read their values.
6. Compare (section **7 Compare LandTrendr and CCDC**): turn on `Both detect change after 2005` and note where the two algorithms agree and disagree.

*Your tile (assessment work: can be finished after class):*

7. Set `USE_MY_TILE = true` and click **Run**. Repeat steps 2–6 for your tile.
   **Check:** `Running on` shows your tile ID, `Bi-temporal years: YEAR_A, YEAR_B` shows the same two years as `Change-detection years: YEAR_A, YEAR_B` in `prac05a`, and `Change period (disturbance and regrowth tables)` shows your clearing period from `prac00`. Compare `Bi-temporal dNBR <YEAR_A>−<YEAR_B>` with `Tree cover → Cropland` and `Any change` from Activity 5.1. Optionally set `MY_PROBE` to a `[lon, lat]` inside your tile (read it with the Inspector) to chart a pixel you are interested in.
8. Exports, in the **Tasks** tab: `Prac05b_LT_CCDC_mytile` (6-band GeoTIFF to Drive: yod, mag, regrowth_onset, regrowth_mag, last_break, n_breaks), `Prac05b_disturbance_regrowth_mytile` (the step 4 table as a CSV, for group topic C (AT2, AT3) and AT4) and, to save time later, `Prac05b_CCDC_asset_mytile` (the full CCDC result as an Earth Engine asset named `Prac05b_CCDC_mytile`; the teaching example gives the same tasks ending in `_example`). When the asset task has finished, open the **Assets** tab, click the asset, copy its ID, paste it between the quotes of `CCDC_ASSET` and Run again: CCDC is then loaded instead of recomputed.
   **Check:** with `CCDC_ASSET` set, the Tasks tab no longer offers `Prac05b_CCDC_asset_…`, and the CCDC layers draw from the saved asset.

> **Reading link (notes 2.3 and 2.4, Edwards et al. 2018 and Thomas et al. 2024).** dNBR (step 2 of Activity 5.2) and LandTrendr respond to any disturbance, fire as well as clearing. Thomas et al. needed clearing only, so permanent clearing must be separated from fire scars that recover within a year or two. Use the recovery after each break in LandTrendr and CCDC (steps 3–5) to make that distinction in your tile.

**Key code** (excerpts copied from [`prac05a_transition_matrix.js`](../scripts/prac05a_transition_matrix.js); run the full script for the complete workflow):

```javascript
var code = lcA.multiply(10).add(lcB).rename('code');   // e.g. 2 = Tree cover (0) → Cropland (2); 66 = Mangrove → Mangrove
// pixelArea() is m² per pixel; ÷ 1e4 = ha. group({groupField: 1}) sums band 0 (area) for each value of band 1 (code).
var grouped = ee.Image.pixelArea().divide(1e4).addBands(code).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'code'}),
  geometry: AREA, scale: 30, maxPixels: 1e10, tileScale: 4});   // scale 30 m = Landsat; maxPixels raised for big tiles
```

```javascript
var t2c = lcA.eq(0).and(lcB.eq(2)).selfMask();   // Tree cover (0) in YEAR_A and Cropland (2) in YEAR_B
Map.addLayer(t2c, {palette: 'red'}, 'Tree cover → Cropland');
```

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT2, AT3 and AT4.

**Core**

1. Give two reasons a bi-temporal comparison can show "change" where none occurred.
2. If each date's classification is 85 % accurate, roughly how reliable is a "from–to" change pixel? What does this mean for your matrix? If you did Activity 5.1 step 8, compare the estimated change area with the mapped change area.
3. Why is NBR inverted for LandTrendr? How do the spike filter and dry-season window reduce false fire "disturbances"?
4. Do LandTrendr and CCDC agree on when clearing happened? Why might they differ?
5. In your regrowth table (Activity 5.2 step 4), which rises are likely to be woody regrowth and which are fire scars fading or a wet year? What evidence would separate them?

**Extension (ENV506)**

1. Run a sensitivity analysis of LandTrendr parameters (`maxSegments`, magnitude threshold), and validate the results against 100 points you interpret yourself.
2. Activity 5.1 step 8 estimates any change. Stratify by the Tree cover → Cropland transition instead (export it as a 0/1 asset and use `prac04c` with `MAP_SOURCE = 'change'`), and compare the estimated woodland-to-cropland area with the mapped area in your matrix.
3. Explain when a regulator should prefer a bi-temporal product over a multi-temporal one, and the reverse.

## 4. Link to summative assessment

- **AT2 and AT3, topic C (land cover change and regrowth):** your transition matrix (Activity 5.1), with the area-adjusted change area and its 95 % confidence interval (Activity 5.1 step 8), and LandTrendr or CCDC disturbance and regrowth (Activity 5.2); the transition matrix against LandTrendr or CCDC, or LandTrendr against CCDC, is the comparison for AT3.
- **AT4 (oral), part 1 — land cover and change:** how your tile changed between your two years (Activity 5.1), with the disturbance and regrowth history (Activity 5.2) where it helps; if your group topic was C, show how you improved this work with your AT2/AT3 feedback.

## 5. Reading

- Arévalo, P., Bullock, E. L., Woodcock, C. E., & Olofsson, P. (2020). A suite of tools for continuous land change monitoring in Google Earth Engine. *Frontiers in Climate, 2*, 576740. https://doi.org/10.3389/fclim.2020.576740
- Edwards, A. C., Russell-Smith, J., & Maier, S. W. (2018). A comparison and validation of satellite-derived fire severity mapping techniques in fire prone north Australian savannas: Extreme fires and tree stem mortality. *Remote Sensing of Environment, 206*, 287–299. https://doi.org/10.1016/j.rse.2017.12.038 (article review notes)
- Kennedy, R. E., et al. (2018). Implementation of the LandTrendr algorithm on Google Earth Engine. *Remote Sensing, 10*(5), 691. https://doi.org/10.3390/rs10050691
- Kennedy, R. E., Yang, Z., & Cohen, W. B. (2010). Detecting trends in forest disturbance and recovery using yearly Landsat time series: 1. LandTrendr. *Remote Sensing of Environment, 114*, 2897–2910. https://doi.org/10.1016/j.rse.2010.07.008
- Key, C. H., & Benson, N. C. (2006). Landscape assessment: Ground measure of severity, the Composite Burn Index; and remote sensing of severity, the Normalized Burn Ratio. In D. C. Lutes et al., *FIREMON: Fire effects monitoring and inventory system* (Gen. Tech. Rep. RMRS-GTR-164-CD, pp. LA 1–51). USDA Forest Service, Rocky Mountain Research Station. https://research.fs.usda.gov/treesearch/24066
- Olofsson, P., et al. (2014). Good practices for estimating area and assessing accuracy of land change. *Remote Sensing of Environment, 148*, 42–57. https://doi.org/10.1016/j.rse.2014.02.015
- Pontius, R. G., & Millones, M. (2011). Death to Kappa: Birth of quantity disagreement and allocation disagreement for accuracy assessment. *International Journal of Remote Sensing, 32*(15), 4407–4429. https://doi.org/10.1080/01431161.2011.552923
- Pontius, R. G., Shusas, E., & McEachern, M. (2004). Detecting important categorical land changes while accounting for persistence. *Agriculture, Ecosystems & Environment, 101*(2–3), 251–268. https://doi.org/10.1016/j.agee.2003.09.008
- Singh, A. (1989). Digital change detection techniques using remotely-sensed data. *International Journal of Remote Sensing, 10*(6), 989–1003. https://doi.org/10.1080/01431168908903939
- Thomas, H., Ward, M., Simmonds, J., Taylor, M., & Maron, M. (2024). Poor compliance and exemptions facilitate ongoing deforestation. *Conservation Biology*, e14354. https://doi.org/10.1111/cobi.14354 (article review notes)
- White, J. C., Wulder, M. A., Hermosilla, T., Coops, N. C., & Hobart, G. W. (2017). A nationwide annual characterization of 25 years of forest disturbance and recovery for Canada using Landsat time series. *Remote Sensing of Environment, 194*, 303–321. https://doi.org/10.1016/j.rse.2017.03.035
- Zhu, Z., & Woodcock, C. E. (2014). Continuous change detection and classification of land cover using all available Landsat data. *Remote Sensing of Environment, 144*, 152–171. https://doi.org/10.1016/j.rse.2014.01.011

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac05a_transition_matrix.js</strong> (310 lines)</summary>

```javascript
/**** Prac 05a — Bi-temporal change: post-classification comparison and YOUR transition matrix (topic C and AT4)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Inputs: STUDENT_NUMBER only. The script uses your tile (MY_TILE) and your change-detection years (MY_CHANGE_YEAR_A,
 *         MY_CHANGE_YEAR_B) from the MY ALLOCATION block, and builds its own training points from WorldCover.
 *         Optional: USE_MY_TRAINING = true trains on your own Prac 04a polygons instead (section 0).
 * Method: WorldCover 2021 training points or your Prac 04a polygons (7 classes) → Landsat 8/9 dry-season composites →
 *         Random Forest trained on the 2021 composite → classify YEAR_A and YEAR_B with that one model
 *         → cross-tabulate (from-class × to-class) areas → transition matrix and change map.
 * Your matrix is part of group topic C (AT2, AT3) if that is your topic, and of your AT4 oral (part 1).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how much of your tile changed from one land-cover class to another between YEAR_A and YEAR_B?
 *   It samples training points from ESA WorldCover 2021 in the same way as Prac 04a (same 7 classes, up to 300 points
 *   per class, seed 42), keeping only points inside a patch of a single class (or, with USE_MY_TRAINING = true, uses
 *   your own Prac 04a polygons). It trains a Random Forest on a 2021
 *   dry-season Landsat composite (the year of the labels), classifies the YEAR_A and YEAR_B composites with that one
 *   model, and counts the hectares in every from-class → to-class combination.
 *   The result is YOUR transition matrix (7 × 7) — record it in your results log.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in the MY ALLOCATION block (the same number as in prac00). There is no teaching-example
 *       switch: the script always runs on your tile and your change-detection years. Optional: in section 0 set
 *       USE_MY_TRAINING = true and paste your Prac 04a polygon asset ID into MY_TRAINING_ASSET.
 *   (3) Click Run.
 *   (4) Read the training points, accuracy and the transition matrix in the Console (right panel), turn layers on/off
 *       in the Map's Layers list, and start the export in the Tasks tab. Keep the exported CSV with your results log.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: composites for 2021, YEAR_A and YEAR_B; land cover for YEAR_A and YEAR_B; Tree cover → Cropland (red);
 *   any change (yellow); your tile outline; a legend. Tasks: the matrix (CSV) and the change map (asset, for prac04c).
 *   Console: your tile and years; tile area; training points per class; hold-out error matrix, overall accuracy and
 *   kappa; producer's and user's accuracy; the transition matrix (ha) as a table; classified area; persistence and
 *   gross change (% of classified area).
 *
 * DATA:
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 Level 2 surface reflectance, 30 m,
 *     dry season (May–Oct) of 2021, YEAR_A and YEAR_B. Landsat 9 data begin in late 2021.
 *   ESA/WorldCover/v200 — ESA WorldCover 2021, 10 m (training labels, remapped to 7 classes as in Prac 04a).
 *
 * LINKS:
 *   Prac page: pracs/prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md
 *   Assessment: Prac 05; AT2 and AT3, group topic C, and AT4 (your transition matrix).
 *
 * KEY GEE IDEAS:
 *   - Post-classification comparison: classify each date, then compare the maps pixel by pixel.
 *   - Encoding two maps as one image (from × 10 + to) so a grouped reducer can sum area per transition.
 *   - Server-side vs client-side: IDX/NAMES are JavaScript lists (client); groups and matrix are ee objects (server).
 *   - Exports run only when you start them in the Tasks tab.
 *
 * Q = core (ENV306 and ENV506).  EXT = ENV506 extension.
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
// ---------- 0 Your tile, your change-detection years and the classes ----------
// This prac is about YOUR matrix, so this script always runs on your tile and your change-detection years from MY ALLOCATION.
// The only thing you may edit here is the optional TRAINING DATA setting below.
var AREA = MY_TILE;
var YEAR_A = MY_CHANGE_YEAR_A;   // the earlier year
var YEAR_B = MY_CHANGE_YEAR_B;   // the later year
var TRAIN_YEAR = 2021;        // the year of the training labels: the classifier is trained on this year's composite
// TRAINING DATA (the only optional setting in this script):
//   false = training points sampled from ESA WorldCover 2021 (default; nothing to prepare).
//   true  = YOUR OWN polygons drawn for your tile in Prac 04a and exported there as the asset prac04_my_polygons
//           (Prac 04, Activity 4.1 step 12). A tutor should check that the asset loads BEFORE the Week 6 lab.
var USE_MY_TRAINING = false;   // <-- EDIT (optional): true to train on your own Prac 04a polygons
var MY_TRAINING_ASSET = 'projects/YOUR_PROJECT/assets/prac04_my_polygons';   // <-- EDIT if true: paste your asset ID
// If the ID still contains YOUR_PROJECT the script warns you and uses WorldCover instead, so it never stops here.
var TRAINING_IS_MINE = USE_MY_TRAINING && MY_TRAINING_ASSET.indexOf('YOUR_PROJECT') === -1;
if (USE_MY_TRAINING && !TRAINING_IS_MINE) {
  print('⚠ USE_MY_TRAINING is true but MY_TRAINING_ASSET still contains YOUR_PROJECT. ' +
        'Paste your asset ID (Assets tab → click the asset → copy the Table ID). Using WorldCover training points instead.');
}
print('Running on', MY_TILE_ID);
print('Change-detection years: YEAR_A, YEAR_B', YEAR_A, YEAR_B);
// Size of your tile, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Tile area (ha)', AREA.area(10).divide(1e4).round());

// The 7 classes, as in Prac 04a. NAMES[i], IDX[i] and PAL[i] all describe class i.
var NAMES = ['Tree cover', 'Shrub/grass', 'Cropland', 'Built-up', 'Bare', 'Water', 'Mangrove'];
var IDX = [0, 1, 2, 3, 4, 5, 6];   // class numbers
var PAL = ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75'];   // map colours for classes 0–6
Map.centerObject(AREA, 12);

// ---------- 1 Composites (Landsat 8/9, dry season May–Oct) ----------
// One cloud-masked median composite per year. The dry season is used because it is mostly cloud-free in the NT
// and vegetation differences (woodland vs cleared land) are clearest.
function prep(img) {
  var qa = img.select('QA_PIXEL');
  // Bit 1 = dilated cloud, bit 3 = cloud, bit 4 = cloud shadow (as in every prac). Keep pixels where all three are off.
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  // Select six reflectance bands and give them readable names (blue, green, ...).
  var sr = img.select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'], ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
    .multiply(0.0000275).add(-0.2);   // Collection 2 scale factor and offset → surface reflectance (0–1)
  return sr.updateMask(mask);
}
function composite(year) {
  var med = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
    // median: robust to leftover cloud and shadow
    .filterBounds(AREA).filterDate(year + '-05-01', year + '-11-01').map(prep).median();
  // Note: Landsat 9 starts in late 2021; for years before 2021 the composite is Landsat 8 only.
  // Add three indices as extra predictors: NDVI (greenness), MNDWI (water), NDBI (built-up/bare).
  return med.addBands(med.normalizedDifference(['nir', 'red']).rename('NDVI'))
    .addBands(med.normalizedDifference(['green', 'swir1']).rename('MNDWI'))
    .addBands(med.normalizedDifference(['swir1', 'nir']).rename('NDBI'))
    .clip(AREA);
}
// The same recipe for all three years, so the model trained on 2021 sees the same kind of inputs in YEAR_A and YEAR_B.
var imgTrain = composite(TRAIN_YEAR), imgA = composite(YEAR_A), imgB = composite(YEAR_B);
var bands = imgA.bandNames();   // the 9 predictor bands (6 reflectance + 3 indices)
Map.addLayer(imgTrain, {bands: ['red', 'green', 'blue'], min: 0, max: 0.2}, 'Composite ' + TRAIN_YEAR + ' (training year)', false);
Map.addLayer(imgA, {bands: ['red', 'green', 'blue'], min: 0, max: 0.2}, 'Composite ' + YEAR_A, false);   // true colour
Map.addLayer(imgB, {bands: ['red', 'green', 'blue'], min: 0, max: 0.2}, 'Composite ' + YEAR_B, false);

// ---------- 2 Training points (WorldCover 2021 as in Prac 04a, or your own Prac 04a polygons) ----------
// Default labels: ESA WorldCover 2021 remapped to the 7 classes, exactly as in Prac 04a (section 2a there).
// WorldCover codes: 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water, 90 herbaceous wetland, 95 mangrove.
var wc = ee.ImageCollection('ESA/WorldCover/v200').first();   // v200 = the 2021 map (one image)
var fromCodes = [10, 20, 30, 40, 50, 60, 80, 90, 95];
var toCodes   = [0,  1,  1,  2,  3,  4,  5,  1,  6];   // each position pairs with fromCodes above
var labels = wc.remap(fromCodes, toCodes).rename('class');
// Purity filter (reduces mixed-pixel label errors): a 30 m Landsat pixel covers about 3 × 3 WorldCover pixels.
// countDistinct counts how many different classes occur in the 3 × 3 window around each 10 m pixel;
// reproject(wc.projection()) makes that window 3 × 3 WorldCover pixels. Only windows with ONE class are kept.
var nClasses3x3 = labels.reduceNeighborhood({reducer: ee.Reducer.countDistinct(),
  kernel: ee.Kernel.square({radius: 1, units: 'pixels'})}).reproject(wc.projection());
var pureLabels = labels.updateMask(nClasses3x3.eq(1)).clip(AREA);
// Up to 300 points PER class (seed 42, scale 10, as in Prac 04a). A class absent from your tile gets no points.
var points = pureLabels.stratifiedSample({
  numPoints: 300, classBand: 'class', region: AREA, scale: 10, seed: 42, geometries: true, tileScale: 4});
// Read the 2021 composite at each point (scale 30 = Landsat pixel) and add a random number for the 70/30 split.
var samples;
if (TRAINING_IS_MINE) {
  // Your polygons: class 0–6 as set in Prac 04a. The random number is given to each POLYGON (seed 42), so all pixels
  // of one polygon go to either training or testing, as in Prac 04a. Only polygons inside your tile are used.
  var myPolys = ee.FeatureCollection(MY_TRAINING_ASSET).filterBounds(AREA).randomColumn('r', 42);
  print('Your Prac 04a polygons inside your tile, per class (class number: count)', myPolys.aggregate_histogram('class'));
  // Every 30 m Landsat pixel whose centre lies inside a polygon becomes one sample. Very small polygons (under about
  // 60 m across) may contain no pixel centre and give no samples: check the table below.
  samples = imgTrain.sampleRegions({collection: myPolys, properties: ['class', 'r'], scale: 30, tileScale: 4});
} else {
  samples = imgTrain.sampleRegions({collection: points, properties: ['class'], scale: 30, tileScale: 4})
    .randomColumn('r', 42);   // random number 0–1 per point (seed 42 makes the split repeatable)
}
print('Training data from', TRAINING_IS_MINE ? 'your own Prac 04a polygons (' + MY_TRAINING_ASSET + '), split 70/30 by polygon'
                                             : 'ESA WorldCover 2021 (single-class 3 × 3 windows), split 70/30 by point');
// Self-check: how many points per class? Classes with few or no points will be mapped poorly or not at all.
var pointTable = ee.FeatureCollection(IDX.map(function(i) {
  return ee.Feature(null, {class_number: i, class_name: NAMES[i],
                           training_points: samples.filter(ee.Filter.eq('class', i)).size()});
}));
print(ui.Chart.feature.byFeature(pointTable, 'class_name', ['class_number', 'training_points']).setChartType('Table')
  .setOptions({title: 'Training points per class'}));

// ---------- 3 Train on the 2021 composite, 70/30 hold-out ----------
// Split the points 70 % training / 30 % testing, train a Random Forest and check its accuracy on the 30 % it has not seen.
var train = samples.filter(ee.Filter.lt('r', 0.7)), test = samples.filter(ee.Filter.gte('r', 0.7));
// 200 trees: a starting value
var rf = ee.Classifier.smileRandomForest({numberOfTrees: 200, seed: 1}).train(train, 'class', bands);
// errorMatrix(reference, predicted, order): IDX fixes the row/column order to classes 0–6, so the matrix is 7 × 7.
var cm = test.classify(rf).errorMatrix('class', 'classification', IDX);
print('Hold-out error matrix (' + TRAIN_YEAR + '): rows = reference 0–6, columns = predicted 0–6', cm);
print('Hold-out accuracy (' + TRAIN_YEAR + '): overall, kappa', cm.accuracy(), cm.kappa());   // overall accuracy is 0–1
print("Producer's and user's accuracy", cm.producersAccuracy(), cm.consumersAccuracy());   // one value per class, in IDX order
// This accuracy is measured against your training labels in 2021 (WorldCover, or your own polygons).
// It is not measured in YEAR_A or YEAR_B.

// ---------- 4 Classify both years ----------
// The same 2021 model is applied to YEAR_A and YEAR_B. Q: what assumption does this make, and when does it fail?
// Hint: think about whether the same class looks the same in all years (sensor, rainfall, fire, green-up).
var lcA = imgA.classify(rf).rename('lcA');
var lcB = imgB.classify(rf).rename('lcB');
Map.addLayer(lcA, {min: 0, max: 6, palette: PAL}, 'Land cover ' + YEAR_A, false);
Map.addLayer(lcB, {min: 0, max: 6, palette: PAL}, 'Land cover ' + YEAR_B, false);

// ---------- 5 Transition matrix ----------
// Every pixel gets a two-digit code: tens digit = YEAR_A class, units digit = YEAR_B class.
// A grouped reducer then sums the pixel areas (ha) for each code — that is the cross-tabulation.
var code = lcA.multiply(10).add(lcB).rename('code');   // e.g. 2 = Tree cover (0) → Cropland (2); 66 = Mangrove → Mangrove
// pixelArea() is m² per pixel; ÷ 1e4 = ha. group({groupField: 1}) sums band 0 (area) for each value of band 1 (code).
var grouped = ee.Image.pixelArea().divide(1e4).addBands(code).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'code'}),
  geometry: AREA, scale: 30, maxPixels: 1e10, tileScale: 4});   // scale 30 m = Landsat; maxPixels raised for big tiles
// Turn the list of {code, sum} groups into a FeatureCollection so it can be filtered by code.
var groups = ee.FeatureCollection(ee.List(grouped.get('groups')).map(function(d) { return ee.Feature(null, d); }));

// Area (ha) of transition i → j; 0 if that transition never occurs.
function cell(i, j) {
  var match = groups.filter(ee.Filter.eq('code', i * 10 + j));   // the group for transition i → j
  return ee.Number(ee.Algorithms.If(match.size().gt(0), match.first().get('sum'), 0));
}
// Column name, e.g. to_Tree_cover (characters other than letters become _).
function colName(j) { return 'to_' + NAMES[j].replace(/[^A-Za-z]/g, '_'); }
var COLS = IDX.map(colName);
// Build the matrix: one row (feature) per YEAR_A class, one column per YEAR_B class, plus totals.
// IDX.map and IDX.forEach are client-side loops that write the server-side lookups into each row.
var rows = IDX.map(function(i) {
  var props = {from_class: NAMES[i]};
  var rowTotal = ee.Number(0);
  IDX.forEach(function(j) {
    props[colName(j)] = cell(i, j).round();   // whole hectares
    rowTotal = rowTotal.add(cell(i, j));
  });
  props.row_total = rowTotal.round();   // = area of class i in YEAR_A
  return ee.Feature(null, props);
});
var totals = {from_class: 'Column total'};   // last row: area of each class in YEAR_B
var grandTotal = ee.Number(0);
IDX.forEach(function(j) {
  var colTotal = ee.Number(0);
  IDX.forEach(function(i) { colTotal = colTotal.add(cell(i, j)); });
  totals[colName(j)] = colTotal.round();
  grandTotal = grandTotal.add(colTotal);
});
totals.row_total = grandTotal.round();
rows.push(ee.Feature(null, totals));
var matrix = ee.FeatureCollection(rows);
// THIS IS YOUR TRANSITION MATRIX. Diagonal cells (Water → Water, ...) = persistence; off-diagonal cells = change.
// Cells are rounded to whole hectares, so a total can differ from the sum of its rounded cells by a few ha.
print(ui.Chart.feature.byFeature(matrix, 'from_class', COLS.concat(['row_total'])).setChartType('Table')
  .setOptions({title: 'Transition matrix (ha): rows = ' + YEAR_A + ', columns = ' + YEAR_B}));
print('Transition matrix (ha): rows = ' + YEAR_A + ', columns = ' + YEAR_B, matrix);   // the same, as a collection

// Persistence and gross change
// The diagonal codes (same class in both years) are i × 10 + i for every class: 0, 11, 22, 33, 44, 55, 66.
var DIAG = IDX.map(function(i) { return i * 10 + i; });
var stable = ee.Number(groups.filter(ee.Filter.inList('code', DIAG)).aggregate_sum('sum'));
var total = ee.Number(groups.aggregate_sum('sum'));   // area classified in BOTH years (ha)
// Self-check: this should be close to 'Tile area (ha)' above, less pixels with no clear image in either year.
print('Classified area, both years (ha)', total.round());
print('Persistence (% of classified area)', stable.divide(total).multiply(100));
print('Gross change (% of classified area)', ee.Number(100).subtract(stable.divide(total).multiply(100)));

// ---------- 6 Visualise ----------
// Where the changes are: one transition of interest in red, and every changed pixel in yellow (off by default).
var t2c = lcA.eq(0).and(lcB.eq(2)).selfMask();   // Tree cover (0) in YEAR_A and Cropland (2) in YEAR_B
Map.addLayer(t2c, {palette: 'red'}, 'Tree cover → Cropland');
Map.addLayer(lcA.neq(lcB).selfMask(), {palette: 'yellow'}, 'Any change', false);
// outline only
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'red', fillColor: '00000000'}), {}, 'My tile');
// Legend: one coloured box and class number + name per row (bottom-left of the Map).
var legend = ui.Panel({style: {position: 'bottom-left', padding: '6px'}});
NAMES.forEach(function(n, i) {   // client-side loop over the JavaScript list
  legend.add(ui.Panel([ui.Label('', {backgroundColor: PAL[i], padding: '8px', margin: '2px'}),
                       ui.Label(i + ' ' + n, {margin: '4px'})], ui.Panel.Layout.Flow('horizontal')));
});
Map.add(legend);

// ---------- 7 Export (keep with your results log) ----------
// Saves the transition matrix as a CSV (the default format) to the GEE_NT folder in Google Drive.
// selectors fixes the column order: from_class, the 7 'to_' columns, row_total.
// Go to the Tasks tab and click Run. Keep this CSV (and the printed Console table) with your results log.
Export.table.toDrive({collection: matrix, description: 'Prac05a_transition_matrix_' + YEAR_A + '_' + YEAR_B, folder: 'GEE_NT',
  selectors: ['from_class'].concat(COLS).concat(['row_total'])});
// The change map (1 = any change, 0 = no change) as an Earth Engine asset, for the area-adjusted accuracy of your
// change map in prac04c (MAP_SOURCE = 'change', Prac 05 Activity 5.1 step 8). 30 m, Australian Albers.
Export.image.toAsset({image: lcA.neq(lcB).rename('change').toByte(), description: 'Prac05a_change_asset_mytile',
  assetId: 'prac05a_change_mytile', region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10});

// Known error sources (see the prac page): labels come from another map (WorldCover) or from your own reading of the
// imagery (your polygons), not field data; the model is
// trained in 2021 and assumed to work unchanged in YEAR_A and YEAR_B; each map has its own errors, and they compound.
// Q: Which transition is largest after persistence? Is it real change or classification error? How would you tell?
// Q: If each map is 85 % accurate, roughly how accurate can the change map be? Why do errors compound?
// Q: Why is a cross-tabulation more informative than comparing the class totals in the two years?
// EXT: Train a separate model on YEAR_B (with your own YEAR_B points) and compare the matrices.
// EXT: Area-adjust the tree cover → cropland area itself: stratify by that transition (prac04c works on any 0/1 map asset).
```

</details>

<details>
<summary><strong>prac05b_landtrendr_ccdc.js</strong> (343 lines)</summary>

```javascript
/**** Prac 05b — Change detection: LandTrendr and CCDC (Douglas–Daly, NT, or your Daly tile)
 * LandTrendr: annual composites → piecewise-linear segments (Kennedy et al. 2010, 2018).
 * CCDC: all clear observations → harmonic models + breaks (Zhu & Woodcock 2014).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks when, how much and how often the landscape changed between 1988 and 2025, and how much regrew, in a
 *   Douglas–Daly teaching rectangle or (USE_MY_TILE = true) in your own 20 km tile with your change-detection years and your
 *   clearing period.
 *   It builds a cleaned Landsat 5/7/8/9 time series, maps a two-date dNBR (YEAR_A → YEAR_B), then runs two
 *   time-series change algorithms:
 *   LandTrendr (fits straight-line segments to one dry-season NBR value per year; falling segments = disturbance,
 *   rising segments = regrowth) and
 *   CCDC (fits seasonal harmonic curves to every clear image and flags "breaks").
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Settings (RUN ON block): USE_MY_TILE (false = teaching example, true = your tile and change-detection years);
 *       optional MY_PROBE (the point charted) and CCDC_ASSET (reuse a saved CCDC result).
 *       Optional EDIT lines: MAG_T (section 5) and REC_T (section 5b).
 *   (3) Click Run. LandTrendr and CCDC are heavy — tiles can take a minute or more to draw. Zoom in before
 *       turning on the CCDC layers.
 *   (4) Read the Console (right panel) for the probe chart, turn layers on/off in the Map's Layers list,
 *       and start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: study area outline and probe point, bi-temporal dNBR (YEAR_A to YEAR_B), LandTrendr year and magnitude
 *     of greatest disturbance, LandTrendr regrowth onset year and magnitude in the change period, CCDC most recent
 *     break year and number of breaks, and where both algorithms agree after 2005.
 *   - Console: the area and years used, the study-area size, a chart of raw vs LandTrendr-fitted NBR at the probe,
 *     and a table of disturbance and regrowth (ha) per year of the change period, with totals.
 *
 * DATA:
 *   - Landsat 5 TM Collection 2 Level 2 surface reflectance, LANDSAT/LT05/C02/T1_L2, 30 m, 1984–2011.
 *   - Landsat 7 ETM+ C2 L2, LANDSAT/LE07/C02/T1_L2, 30 m, used only 1999 to May 2003 (before the SLC failure).
 *   - Landsat 8 OLI C2 L2, LANDSAT/LC08/C02/T1_L2, 30 m, 2013–present.
 *   - Landsat 9 OLI-2 C2 L2, LANDSAT/LC09/C02/T1_L2, 30 m, 2021–present.
 *
 * LINKS: pracs/prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md (course repository).
 *   Feeds Prac 05, group topic C (AT2, AT3) and AT4 (run with USE_MY_TILE = true).
 *
 * KEY GEE IDEAS:
 *   - map() a function over an ImageCollection to mask clouds, rescale and rename bands for every image.
 *   - Building an annual collection from a list of years (ee.List.sequence + ee.ImageCollection.fromImages).
 *   - Array images: LandTrendr and CCDC return per-pixel arrays that are sliced, masked and sorted.
 *   - reduceRegion at a point to pull values back for a chart; Export.image.toDrive / toAsset for outputs.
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
// Teaching example: a small Douglas–Daly rectangle (keeps LandTrendr/CCDC fast) and a probe pixel to chart in detail.
var TEACHING_AREA = ee.Geometry.Rectangle([131.10, -14.00, 131.40, -13.75]);   // [west, south, east, north] in degrees
var TEACHING_PROBE = ee.Geometry.Point([131.19, -13.83]);                      // [lon, lat]
// Your tile: the probe is the centre of your tile, unless you set MY_PROBE to a point you want to chart,
// e.g. [131.5, -14.2] (longitude, latitude; click the Map with the Inspector tab to read them).
var MY_PROBE = null;   // <-- EDIT (optional): [lon, lat] inside your tile
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
var probe = !USE_MY_TILE ? TEACHING_PROBE : (MY_PROBE ? ee.Geometry.Point(MY_PROBE) : MY_TILE.centroid(1));
// Bi-temporal years (section 4): teaching example 2017 and 2024; your tile = your change-detection years from MY ALLOCATION.
var YEAR_A = USE_MY_TILE ? MY_CHANGE_YEAR_A : 2017;   // "before"
var YEAR_B = USE_MY_TILE ? MY_CHANGE_YEAR_B : 2024;   // "after"
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Douglas–Daly box');
print('Bi-temporal years: YEAR_A, YEAR_B', YEAR_A, YEAR_B);
// Change period for the disturbance and regrowth tables (section 5b): teaching example 2019–2023;
// your tile = your clearing period (MY_CLEARING_START to MY_CLEARING_START + 4) from MY ALLOCATION.
var PERIOD_FIRST = USE_MY_TILE ? MY_CLEARING_START : 2019;
var PERIOD_LAST = PERIOD_FIRST + 4;
print('Change period (disturbance and regrowth tables)', PERIOD_FIRST + '–' + PERIOD_LAST);
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // added to export names
// Optional: once you have exported the CCDC result as an asset (section 8), paste its full ID here
// (Assets tab → click the asset → copy its ID) and CCDC is loaded instead of recomputed. '' = compute it.
// The asset must match USE_MY_TILE: Prac05b_CCDC_mytile for your tile, Prac05b_CCDC_example for the teaching example.
var CCDC_ASSET = '';   // <-- EDIT (optional)

// ---------- 1 Study area ----------
Map.centerObject(AREA, 11);                                             // 11 = zoom level
// The 'Study area outline' and 'Probe point (chart in Console)' layers are drawn last (section 7), on top of the maps.
// Size of the study area, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// ---------- 2 Data: harmonised Landsat 5/7/8/9 ----------
// Landsat 5/7 and 8/9 number their bands differently. These two functions mask cloud, rename bands to
// common names (blue … swir2) and convert to surface reflectance, so all four sensors can be merged.
function prepL57(img) {
  var qa = img.select('QA_PIXEL');   // quality band: each bit is a yes/no flag
  // Bit 1 = dilated cloud, bit 3 = cloud, bit 4 = cloud shadow. Keep pixels where all three bits are 0 (clear).
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  return img.select(['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B7'], ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
    // Collection 2 scale factor and offset: reflectance = DN × 0.0000275 − 0.2 (unitless, about 0–1).
    // copyProperties keeps the image date, which is lost after maths on an image.
    .multiply(0.0000275).add(-0.2).updateMask(mask).copyProperties(img, ['system:time_start']);
}
function prepL89(img) {
  var qa = img.select('QA_PIXEL');   // same QA bits as Landsat 5/7: bit 1 dilated cloud, bit 3 cloud, bit 4 shadow
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  // Landsat 8/9 band numbers are shifted by one (B2 = blue), so the same names map to different bands.
  return img.select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'], ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
    .multiply(0.0000275).add(-0.2).updateMask(mask).copyProperties(img, ['system:time_start']);
}
// One merged collection of every clear Landsat image over AREA. filterBounds keeps only scenes that touch AREA.
var col = ee.ImageCollection('LANDSAT/LT05/C02/T1_L2').map(prepL57)
  .merge(ee.ImageCollection('LANDSAT/LE07/C02/T1_L2').filterDate('1999-01-01', '2003-05-31').map(prepL57))  // L7 pre-SLC failure
  .merge(ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').map(prepL89))
  .merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2').map(prepL89))
  .filterBounds(AREA);
// Note: L5 ends Nov 2011 and L8 begins Apr 2013, so 2012 has no clean data here (L7 SLC-off could fill it).

// ---------- 3 Annual dry-season NBR composites ----------
// LandTrendr needs ONE value per pixel per year. We build a dry-season (May–Sep) median NBR composite for each year.
// NBR (Normalised Burn Ratio) = (NIR − SWIR2) / (NIR + SWIR2); unitless, −1 to 1; high = green, dense vegetation.
var START = 1988, END = 2025;   // first and last year of the time series (END 2025 so regrowth that starts in 2024 can be fitted)
var annual = ee.ImageCollection.fromImages(ee.List.sequence(START, END).map(function(y) {
  // Images from year y AND months May–Sep (NT dry season: fewer clouds, more stable vegetation signal).
  var c = col.filter(ee.Filter.calendarRange(y, y, 'year')).filter(ee.Filter.calendarRange(5, 9, 'month'));
  var n = c.size(); // number of images used (0 = no data that year)
  var med = c.median();   // median per pixel: robust to leftover cloud, haze and single burnt dates
  var nbr = med.normalizedDifference(['nir', 'swir2']);
  // LandTrendr expects disturbance to INCREASE the index → multiply NBR by −1
  var nbrINV = nbr.multiply(-1).rename('NBR_inv').addBands(nbr.rename('NBR')); // NBR kept as a second band to fit too
  // Empty image to use as a place holder for empty years (the 2012 gap in Landsat)
  var empty = ee.Image.constant(0);
  return ee.Image(ee.Algorithms.If(n.gt(0), nbrINV, empty))
    .set('system:time_start', ee.Date.fromYMD(y, 8, 1).millis())    // stamp each composite as 1 August of year y
    .set('n', n)                                                    // attach number of images used to metadata
    .set('year', y);                                                // attach a year ID to metadata
})).filter(ee.Filter.gt('n', 0));   // drop empty years (e.g. 2012) so LandTrendr does not see blank images

// ---------- 4 Warm-up: bi-temporal change (dNBR, two dates only) ----------
// Before fitting a whole trajectory, compare two years (YEAR_A and YEAR_B, set in the RUN ON block).
// Positive dNBR = vegetation loss (clearing, fire).
var nbrA = annual.filter(ee.Filter.calendarRange(YEAR_A, YEAR_A, 'year')).first().select('NBR');
var nbrB = annual.filter(ee.Filter.calendarRange(YEAR_B, YEAR_B, 'year')).first().select('NBR');
var dNBR_AB = nbrA.subtract(nbrB).rename('dNBR').clip(AREA);   // before − after, so loss is positive
// Green = NBR went up (regrowth), white = little change, red = NBR went down (loss).
Map.addLayer(dNBR_AB, {min: -0.4, max: 0.4, palette: ['#1a9850', '#f7f7f7', '#d73027']}, 'Bi-temporal dNBR ' + YEAR_A + '−' + YEAR_B, false);
// Q: What can two dates NOT tell you about when, how fast and how often change happened? LandTrendr answers this below.

// ---------- 5 LandTrendr ----------
// Run LandTrendr. The FIRST band (NBR_inv) is segmented; the other band (NBR) is fitted to the same vertices.
// These parameter values are common starting values from Kennedy et al. (2018) — test others.
var lt = ee.Algorithms.TemporalSegmentation.LandTrendr({
  timeSeries: annual.select(['NBR_inv', 'NBR']),
  // maxSegments: most straight-line pieces allowed; spikeThreshold: 0.9 damps one-year spikes (e.g. a single fire);
  // vertexCountOvershoot: extra vertices tried then pruned; preventOneYearRecovery: no full recovery in a single year.
  maxSegments: 6, spikeThreshold: 0.9, vertexCountOvershoot: 3, preventOneYearRecovery: true,
  // recoveryThreshold: blocks recovery faster than 1/0.25 = 4 years; pvalThreshold: fit must be significant (p ≤ 0.05);
  // bestModelProportion: accept a simpler model if it is ≥ 75% as good; minObservationsNeeded: at least 6 years of data.
  recoveryThreshold: 0.25, pvalThreshold: 0.05, bestModelProportion: 0.75, minObservationsNeeded: 6
});
// 'LandTrendr' band = 2-D array: rows [year, raw, fitted, isVertex] × columns (years)
// The next lines turn that array into "segments" (start → end vertex) and measure each one.
var ltArr = lt.select('LandTrendr');
var vertexMask = ltArr.arraySlice(0, 3, 4);         // row 3 = isVertex (1 where a segment starts or ends)
var vertices = ltArr.arrayMask(vertexMask);         // keep only the vertex years (columns)
// Each segment runs from one vertex (left) to the next (right).
var left = vertices.arraySlice(1, 0, -1), right = vertices.arraySlice(1, 1, null);
var startYear = left.arraySlice(0, 0, 1), endYear = right.arraySlice(0, 0, 1);   // row 0 = year
var startVal = left.arraySlice(0, 2, 3), endVal = right.arraySlice(0, 2, 3);     // row 2 = fitted value
var mag = endVal.subtract(startVal);              // positive = disturbance (in inverted NBR)
var dur = endYear.subtract(startYear);            // segment length in years
var segInfo = ee.Image.cat([startYear, endYear, mag, dur]).toArray(0).arraySlice(0, 0, 4);   // rows: yod, end, mag, dur

// Greatest disturbance segment
// Sort segments by magnitude (×−1 so the largest comes first), then keep the first column.
var sortByMag = segInfo.arraySlice(0, 2, 3).multiply(-1);
var greatest = segInfo.arraySort(sortByMag).arraySlice(1, 0, 1);
var gd = greatest.arrayProject([0]).arrayFlatten([['yod', 'end', 'mag', 'dur']]);   // array → 4 ordinary bands
var MAG_T = 0.15;   // NBR units
// MAG_T is a starting value — test others. Smaller picks up more subtle change (and more noise, e.g. fire).
var dist = gd.updateMask(gd.select('mag').gt(MAG_T));   // keep only pixels whose biggest drop exceeds MAG_T
var yod = dist.select('yod').add(1).clip(AREA);   // year of detection = first year after the start vertex
// Rainbow palette: purple = early (1990), red = recent (2025).
Map.addLayer(yod, {min: 1990, max: 2025, palette: ['#9400D3', '#4B0082', '#0000FF', '#00FF00', '#FFFF00', '#FF7F00', '#FF0000']}, 'LandTrendr: year of greatest disturbance');
Map.addLayer(dist.select('mag').clip(AREA), {min: MAG_T, max: 0.6, palette: ['#fee5d9', '#a50f15']}, 'LandTrendr: magnitude', false);

// ---------- 5b LandTrendr regrowth (recovery) in the change period ----------
// A RECOVERY segment is one where NBR rises (in the inverted NBR used for fitting, mag is NEGATIVE).
// For each pixel we keep the largest recovery segment whose first year (onset = start vertex + 1, as for yod)
// falls inside the change period, then map its onset year and size.
var REC_T = 0.10;   // NBR units: minimum rise to count as regrowth. A starting value — test others.
var segStart = segInfo.arraySlice(0, 0, 1), segMag = segInfo.arraySlice(0, 2, 3);
// 1 for segments that rise by more than REC_T AND start inside the period, 0 otherwise (one value per segment).
// (multiply = logical AND for 0/1 arrays: it works element by element on array images.)
var isRec = segMag.lt(-REC_T).multiply(segStart.add(1).gte(PERIOD_FIRST)).multiply(segStart.add(1).lte(PERIOD_LAST));
// Sort key: qualifying segments keep their (negative) mag, others get +99, so the largest qualifying rise sorts first.
var recKey = segMag.multiply(isRec).add(isRec.multiply(-1).add(1).multiply(99));
var gr = segInfo.arraySort(recKey).arraySlice(1, 0, 1).arrayProject([0]).arrayFlatten([['rstart', 'rend', 'rmag', 'rdur']]);
// Keep only pixels whose selected segment really qualifies (a pixel with no qualifying segment gets the +99 one).
var grOk = gr.select('rmag').lt(-REC_T).and(gr.select('rstart').add(1).gte(PERIOD_FIRST))
  .and(gr.select('rstart').add(1).lte(PERIOD_LAST));
var regrowth = gr.updateMask(grOk);
var regrowthOnset = regrowth.select('rstart').add(1).rename('regrowth_onset').clip(AREA);   // first year of the rise
var regrowthMag = regrowth.select('rmag').multiply(-1).rename('regrowth_mag').clip(AREA);   // NBR rise (positive)
Map.addLayer(regrowthOnset, {min: PERIOD_FIRST, max: PERIOD_LAST, palette: ['#c7e9c0', '#41ab5d', '#00441b']},
  'LandTrendr: regrowth onset year (change period)', false);
Map.addLayer(regrowthMag, {min: REC_T, max: 0.4, palette: ['#e5f5e0', '#006d2c']}, 'LandTrendr: regrowth magnitude (NBR rise)', false);
// Disturbance with its year of detection inside the same period, for the side-by-side table.
var distInPeriod = yod.updateMask(yod.gte(PERIOD_FIRST).and(yod.lte(PERIOD_LAST)));
// Area (ha) per year: grouped reducer, then one row per year of the period (0 where nothing was found).
function haByYear(yearImg) {
  var g = ee.Image.pixelArea().divide(1e4).updateMask(yearImg.mask()).addBands(yearImg.toInt()).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}), geometry: AREA, scale: 30,
    maxPixels: 1e10, tileScale: 4});
  return ee.FeatureCollection(ee.List(g.get('groups')).map(function(d) { return ee.Feature(null, d); }));
}
var recByYear = haByYear(regrowthOnset), distByYear = haByYear(distInPeriod);
var periodYears = [];
for (var py = PERIOD_FIRST; py <= PERIOD_LAST; py++) periodYears.push(py);   // plain JavaScript list of years
var changeTable = ee.FeatureCollection(periodYears.map(function(y) {
  return ee.Feature(null, {year: y,
    disturbance_ha: ee.Number(distByYear.filter(ee.Filter.eq('year', y)).aggregate_sum('sum')).round(),
    regrowth_ha: ee.Number(recByYear.filter(ee.Filter.eq('year', y)).aggregate_sum('sum')).round()});
}));
print(ui.Chart.feature.byFeature(changeTable, 'year', ['disturbance_ha', 'regrowth_ha']).setChartType('Table')
  .setOptions({title: 'LandTrendr disturbance and regrowth by year (ha), change period'}));
print('Regrowth total in the change period (ha)', changeTable.aggregate_sum('regrowth_ha'));
print('Disturbance total in the change period (ha)', changeTable.aggregate_sum('disturbance_ha'));
// Limits: NBR also rises after a fire scar fades and in a wet year, so "regrowth" here means a multi-year NBR rise,
// not proof of woody regrowth; check suspect areas against the probe chart and the Satellite basemap.
// A pixel counts in BOTH columns if it was disturbed and then regrew in the same period.

// Raw vs fitted at the probe
// reduceRegion with Reducer.first() at 30 m (Landsat pixel size) pulls the array for one pixel to the client.
var ltProbe = ltArr.reduceRegion(ee.Reducer.first(), probe, 30).get('LandTrendr');
// Turn each array column (one year) into a Feature so it can be charted. Values are ×−1 to return to normal NBR.
var probeFc = ee.FeatureCollection(ee.List.sequence(0, ee.Array(ltProbe).length().get([1]).subtract(1)).map(function(i) {
  var a = ee.Array(ltProbe);
  return ee.Feature(null, {year: a.get([0, i]), raw: ee.Number(a.get([1, i])).multiply(-1), fitted: ee.Number(a.get([2, i])).multiply(-1)});
}));
// Points = raw annual NBR; line = LandTrendr fit. Look for sharp drops (disturbance) and slow rises (recovery).
print(ui.Chart.feature.byFeature(probeFc, 'year', ['raw', 'fitted'])
  .setOptions({title: 'LandTrendr NBR at probe (raw vs fitted)', series: {0: {pointSize: 3, lineWidth: 0}, 1: {lineWidth: 2}}}));

// ---------- 6 CCDC ----------
// CCDC uses EVERY clear image (not annual composites). It fits a seasonal harmonic curve per band and
// starts a new curve when several observations in a row depart from the prediction (a "break").
// CCDC is slow: ZOOM IN to a small part of AREA before you tick the CCDC layers, or export it once as an asset
// (section 8) and set CCDC_ASSET.
// CCDC uses 2000–2024 (end date exclusive); the LandTrendr series above runs to 2025.
var ccdcInput = col.filterDate('2000-01-01', '2025-01-01').map(function(img) {
  var ndvi = img.normalizedDifference(['nir', 'red']).rename('ndvi');   // NDVI added as an extra band to model (unitless)
  return img.select(['green', 'red', 'nir', 'swir1', 'swir2']).addBands(ndvi);
});
// Parameters are typical defaults (Zhu & Woodcock 2014; Arévalo et al. 2020) — test others.
var ccdcComputed = ee.Algorithms.TemporalSegmentation.Ccdc({
  // breakpointBands: bands tested for a break; minObservations: consecutive outliers needed to confirm a break;
  // chiSquareProbability: how unusual the outliers must be; minNumOfYearsScaler: minimum years before fitting a model;
  // dateFormat 1 = fractional years (e.g. 2015.5); lambda: LASSO regularisation for the harmonic fit.
  collection: ccdcInput, breakpointBands: ['green', 'red', 'nir', 'swir1', 'swir2'],
  minObservations: 6, chiSquareProbability: 0.99, minNumOfYearsScaler: 1.33, dateFormat: 1, lambda: 0.002,
  maxIterations: 25000
});
var ccdc = CCDC_ASSET ? ee.Image(CCDC_ASSET) : ccdcComputed;   // the saved asset if you set one, otherwise computed now
// tBreak = array of break dates (fractional years); 0 = no break
var breaks = ccdc.select('tBreak');
var lastBreak = breaks.arrayReduce(ee.Reducer.max(), [0]).arrayGet([0]).rename('last_break');   // latest break date per pixel
var nBreaks = breaks.arrayMask(breaks.gt(0)).arrayLength(0).rename('n_breaks');                 // count of real (non-zero) breaks
// selfMask hides pixels with value 0 (no break) so only real break years are coloured.
Map.addLayer(lastBreak.selfMask().clip(AREA), {min: 2001, max: 2024, palette: ['#9400D3', '#0000FF', '#00FF00', '#FFFF00', '#FF0000']}, 'CCDC: most recent break (year)', false);
Map.addLayer(nBreaks.clip(AREA), {min: 0, max: 5, palette: ['white', 'black']}, 'CCDC: number of breaks', false);

// ---------- 7 Compare LandTrendr and CCDC ----------
// Where do the two algorithms agree on a disturbance after 2005?
var agree = yod.gte(2005).and(lastBreak.gte(2005)).selfMask();   // 1 where both say "change after 2005"; others hidden
Map.addLayer(agree, {palette: 'cyan'}, 'Both detect change after 2005', false);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)
Map.addLayer(probe, {color: 'blue'}, 'Probe point (chart in Console)');

// ---------- 8 Export ----------
// (a) A 6-band GeoTIFF to Google Drive: yod, mag, regrowth_onset, regrowth_mag, last_break, n_breaks.
// Start it in the Tasks tab. The table of disturbance and regrowth by year is exported as a CSV (b).
// toFloat() makes all bands the same data type (required for one multi-band file).
// scale 30 = Landsat pixel size (m); crs EPSG:3577 = Australian Albers (metres, equal-area, valid for the whole NT);
// maxPixels raises the default pixel limit so the export does not fail.
Export.image.toDrive({image: yod.addBands(dist.select('mag')).addBands(regrowthOnset).addBands(regrowthMag)
    .addBands(lastBreak).addBands(nBreaks).toFloat(),
  description: 'Prac05b_LT_CCDC_' + RUN_TAG, folder: 'GEE_NT', region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10});
// (b) The disturbance and regrowth table (section 5b) as a CSV, for group topic C (AT2, AT3) and AT4.
Export.table.toDrive({collection: changeTable, description: 'Prac05b_disturbance_regrowth_' + RUN_TAG, folder: 'GEE_NT',
  selectors: ['year', 'disturbance_ha', 'regrowth_ha']});
// (c) The full CCDC result as an Earth Engine asset, because recomputing CCDC is slow. Start it in the Tasks tab,
// wait for it to finish, then paste the asset's ID into CCDC_ASSET (RUN ON block) to reuse it.
// pyramidingPolicy 'sample' keeps the stored break dates unchanged when the asset is viewed zoomed out.
if (!CCDC_ASSET) {
  Export.image.toAsset({image: ccdcComputed, description: 'Prac05b_CCDC_asset_' + RUN_TAG,
    assetId: 'Prac05b_CCDC_' + RUN_TAG, region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10,
    pyramidingPolicy: {'.default': 'sample'}});
}

// Q: Which years show the most clearing according to LandTrendr? Do they match the Hansen loss years (Prac 06)?
// Q: Where does regrowth (section 5b) follow disturbance? Is it woody regrowth, pasture, or a fire scar fading?
// Q: Why do we invert NBR for LandTrendr?
// Q: Annual fires lower NBR every dry season. How do spikeThreshold and the May–Sep window limit false "disturbance"?
// EXT: Run a sensitivity analysis on maxSegments (4, 6, 8) and MAG_T (0.1, 0.15, 0.25) and report the area detected.
// EXT: Compare LandTrendr and CCDC conceptually (annual vs all observations, segments vs harmonic models) and empirically (agreement matrix against 100 visually interpreted points).
// EXT: Explore the GEE community LandTrendr UI and CCDC API (Arévalo et al. 2020) for richer outputs.
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 04](prac04-land-cover-mapping-and-landscape-metrics.md) · [Prac 06 →](prac06-monitoring-land-clearing.md)
