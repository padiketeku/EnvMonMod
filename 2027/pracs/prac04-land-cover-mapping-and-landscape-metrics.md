[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 03](prac03-climate-and-hydrology-drivers-rainfall-anomalies-drought-indices-lst-and-et.md) · [Prac 05 →](prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md)

# Prac 04: Land cover mapping and landscape metrics

**When:** [Week 5](../weeks/week05.md) lab (Wed 18 Aug; land cover mapping, Activity 4.1 steps 1–8; your own polygons, accuracy assessment and landscape metrics, Activity 4.1 steps 9–12 and Activity 4.2; after class, before the Week 6 lab: area-adjusted accuracy, Activity 4.3) · **Scripts:** [`prac04a_landcover_classification.js`](../scripts/prac04a_landcover_classification.js), [`prac04b_landscape_metrics.js`](../scripts/prac04b_landscape_metrics.js), [`prac04c_area_adjusted_accuracy.js`](../scripts/prac04c_area_adjusted_accuracy.js) · **ULOs:** 1, 2, 3 

**Also available in:** Python [`prac04_landcover_landscape_metrics.py`](../alternatives/python/prac04_landcover_landscape_metrics.py) · R [`prac04_landcover_landscape_metrics.R`](../alternatives/r/prac04_landcover_landscape_metrics.R) · QGIS [recipe](../alternatives/qgis/README.md). The area-adjusted accuracy (`prac04c`, Activity 4.3) is Code Editor only. The Code Editor remains the main environment.

**Purpose.** Classify land cover with Random Forest and SVM, assess accuracy (and estimate area-adjusted accuracy and class areas from a random sample, Activity 4.3), and quantify landscape pattern with metrics, first for a teaching area and then for your own Daly tile.

> **Before you start.**
>
> 1. Open the scripts in the Code Editor: paste them from the [Full scripts](#full-scripts) section at the end of this page, or from [`scripts/`](../scripts/).
> 2. **Save as** a copy in your Owner repository (one copy per script).
> 3. In each script, set `STUDENT_NUMBER` at the top of the MY ALLOCATION block: the same number you used in `prac00`.

> **Read first (about 20 min).** Before you start, read these summary notes in the *Article review reading list and summary notes* (Learnline, and [reference/article-review-notes.md](../reference/article-review-notes.md)):
>
> - **1.1 Foody (2023)**, *Remote sensing in landscape ecology* (grain, extent and scale)
> - **1.2 Ma et al. (2023)**, *Global forest fragmentation change from 2000 to 2020*
>
> **Carry these ideas into the prac:**
>
> - Landscape metrics such as edge density, patch density and mean patch area turn a land cover map into evidence about **pattern** (Ma et al.).
> - Every metric inherits the errors of the map it comes from, so classification accuracy (Activity 4.1) limits what the metrics (Activity 4.2) can say.
> - Results depend on grain, extent, how a class is defined and which metric is chosen: Ma et al. (2023) and Zou et al. (2025) reached opposite headlines for the same period because they used different metrics.

## 1. Concept notes

### 1.1 Image classification

Supervised classification assigns every pixel to a class, using training samples of known class and predictor features: spectral bands, indices, seasonal composites, SAR backscatter and terrain.

| Classifier | How it works | Strengths | Watch out for |
| --- | --- | --- | --- |
| Random Forest (RF) | Many trees on bootstrap samples and random predictor subsets, combined by majority vote | Robust; variable importance; no scaling needed | Inflated accuracy with spatially clustered samples |
| Support vector machine (SVM) | Maximum-margin boundary; the RBF kernel allows curved boundaries | Strong with small training sets | Standardise inputs; tune `gamma` and `cost` |

### 1.2 Accuracy assessment

- **Error (confusion) matrix:** in Earth Engine (and in this prac's Console output) rows = reference, columns = map. Olofsson et al. (2014) put the map classes in the rows, so the formula below uses i for the **map** class and k for the **reference** class.
- **Overall accuracy;** **producer's accuracy** = 1 − omission error; **user's accuracy** = 1 − commission error; F1.
- Kappa is reported by convention but is widely criticised (Pontius & Millones, 2011).
- **Good practice** (Olofsson et al., 2014): use a probability-based sample and report *area-adjusted* accuracy and area estimates with confidence intervals.

```math
\hat{p}_{\cdot k}=\sum_i W_i\frac{n_{ik}}{n_{i\cdot}} \qquad \hat{A}_k=A_{tot}\,\hat{p}_{\cdot k} \qquad W_i=\text{mapped area proportion of class } i
```

Here n<sub>ik</sub> is the number of sample points mapped as class i whose reference class is k, n<sub>i·</sub> is the number of sample points mapped as class i, and Â<sub>k</sub> is the estimated true area of class k.

### 1.3 Spatial pattern analysis: landscape metrics

| Metric | Meaning |
| --- | --- |
| PLAND (%) | Share of the landscape occupied by a class |
| NP; MPS | Number of patches; mean patch size |
| LPI (%) | Largest patch as a share of the landscape |
| ED (m/ha) | Edge density |
| Core area | Habitat beyond an edge-effect distance |
| Isolation | Distance to the nearest habitat |
| Shannon diversity (H) | Local heterogeneity, −Σ p ln p |

*Habitat loss* reduces PLAND. *Fragmentation per se* breaks habitat into more, smaller and more isolated patches: NP and ED rise while MPS, LPI and core area fall. Metrics depend on grain, extent, the classification and the neighbour rule. This is why landscape ecologists report the scale of analysis.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Training labels | Stratified sample of ESA WorldCover 2021 (or your own polygons) | Many labels per class at no field cost; your polygons let you check them | Field or photo-interpreted points only | Zanaga et al. (2022); Zhang & Roy (2017) |
| Classifier | Random Forest (compared with SVM) | Accurate, handles many correlated predictors, little tuning | SVM, deep learning | Breiman (2001); Belgiu & Drăguţ (2016); Maxwell et al. (2018) |
| Train/test split | 70/30 hold-out, split by polygon when you draw your own | Pixels in one polygon are near-identical; splitting them would inflate accuracy | Spatial block cross-validation | Roberts et al. (2017) |
| Accuracy | Error matrix, overall, producer's and user's accuracy | Shows which classes are confused, not just one number | Kappa alone (not recommended) | Foody (2002); Olofsson et al. (2014); Pontius & Millones (2011) |
| Area and accuracy estimates (4.3) | Stratified random sample of points from your map, labelled by you from imagery without seeing the map; area-weighted (stratified) estimators with 95 % confidence intervals | Pixel counts are biased whenever the map has errors; a probability sample gives estimates of area and accuracy, with their uncertainty | Mapped (pixel-count) areas and the hold-out accuracy only | Olofsson et al. (2014) |
| Landscape pattern | Patch counts, core area and Shannon diversity | Standard fragmentation and composition metrics, comparable with other studies | FRAGSTATS full metric set | Hesselbarth et al. (2019); Shannon (1948) |
| Default land cover in 04b | Dynamic World (10 m, from 2015) | Annual maps for any year, so two years can be compared | Your own Prac 04a map | Brown et al. (2022) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

**Activity 4.1 – Classification (`prac04a`), Darwin–Litchfield and then your tile.**

The script has two settings in its RUN ON block, just below MY ALLOCATION: `USE_MY_TILE` (false = the Darwin–Litchfield teaching example, true = your own 20 km Daly tile) and `USE_MY_POLYGONS` (false = training labels sampled from WorldCover, true = your own drawn polygons). Nothing else needs editing. The predictors are always from 2021, the year of the WorldCover labels.

The 7 classes (the same in Prac 04a, Prac 04b's own-map option and Prac 05a):

| Class number | Class name | WorldCover codes merged into it | Layer name for your own polygons (step 9) |
| --- | --- | --- | --- |
| 0 | Tree cover | 10 | `tree` |
| 1 | Shrub/grass | 20, 30, 90 | `shrubgrass` |
| 2 | Cropland | 40 | `cropland` |
| 3 | Built-up | 50 | `built` |
| 4 | Bare | 60 | `bare` |
| 5 | Water | 80 | `water` |
| 6 | Mangrove | 95 | `mangrove` |

*In class (teaching example):*

1. In `prac04a`, keep `USE_MY_TILE = false` and `USE_MY_POLYGONS = false`. Click **Run** (the first run can take a minute or two).
   **Check:** the Console line `Running on` shows `teaching example: Darwin–Litchfield`, and `Predictor bands` lists 26 bands (9 reflectance bands and 3 indices for each of the two seasons, plus elevation and slope).
2. Read `Training / testing points` and `Points per class (class number: count)`, and record them in your results log.
   **Check:** no class has more than 300 points (the sample takes up to 300 per class), and the training and testing counts add up to the sum of the per-class counts.
3. For each classifier (`RF`, `SVM`) record the Console lines `… overall accuracy`, `… kappa`, `… producer's accuracy (1 - omission)` and `… user's accuracy (1 - commission)`, and note which pair of classes is confused most in `… confusion matrix (rows = reference, cols = predicted)`.
   **Check:** each matrix is 7 × 7 (rows and columns 0–6), and the cells of the RF matrix add up to the testing count from step 2.
4. Open the chart **Random Forest variable importance** in the Console and record the five most important predictors. Note whether any wet-season (`_wet`) band is among them.
5. In the Map's Layers list, compare `Reference: WorldCover (remapped)` with `Random Forest` and `SVM` (the legend shows class number and name). Use `S2 dry season 2021` or the Satellite basemap to judge which map looks right where they disagree.
6. Read the table **Mapped area by class (ha), RF** and the line `Total mapped area (ha), RF`, and record them. On your tile the areas are counted at 10 m; the teaching example is counted at 30 m to stay within the Console's time limit, so its areas are close but not exact.
   **Check:** `Total mapped area (ha), RF` is close to `Study area (ha)`; it is smaller where a predictor has no data (for example where no clear Sentinel-2 image was available), because those pixels are not classified.
7. Optional: in the **Tasks** tab start `Prac04a_RF_landcover_2021_example` (GeoTIFF to the GEE_NT folder in Google Drive).

*Your tile (assessment work: can be finished after class):*

8. Set `USE_MY_TILE = true` and click **Run**. Repeat steps 2–6 and record the results for your tile.
   - **Compare with your tile profile** (Week 2, `prac00` section 4b, Prac 01 Activity 1.0 step 4). Turn each class in `Mapped area by class (ha), RF` into a % of `Study area (ha)` and set it beside your WorldCover profile. Add Shrubland, Grassland and Herbaceous wetland together to match class 1 (Shrub/grass). Record any class that differs by more than 5 percentage points, and use the imagery to decide which map is closer. If the dominant surface type of your tile changes, update your tile description in your results log.
   **Check:** `Running on` shows your tile ID (`DALY-…`, the same as in `prac00`) and `Study area (ha)` is about 40,000 (a 20 km tile is 400 km²). A class that does not occur in your tile (for example Mangrove inland) has no points in `Points per class`; its row in the confusion matrix is then all zeros.
9. **Required: your own training polygons** (at least 30 in total). With `USE_MY_TILE = true` and the 'Study area outline' on the Map:
    1. Hover over **Geometry Imports** at the top left of the Map and click **+ new layer**. (No Geometry Imports box yet? Draw your first polygon as in 3; a layer named `geometry` appears.)
    2. Click the **gear icon** next to the new layer. Set the name to exactly one of the layer names in the class table above (for example `tree`) and set **Import as** to **FeatureCollection**. Click **OK**. No `class` property is needed: the script takes the class from the layer name.
    3. With that layer selected, click the **Draw a shape** (polygon) tool and click around an area that is clearly that class, **inside the 'Study area outline'**; click the first point again to close it. Keep each polygon inside one class and at least about 1 ha (100 m × 100 m): smaller polygons may give no 30 m Landsat samples if you use them in Prac 05a.
    4. Repeat 1–3 for each class you can find in your tile, with several polygons per class. Use `S2 dry season 2021` and the Satellite basemap to decide the class.
    5. Set `USE_MY_POLYGONS = true` and click **Run**. The script finds the layers by name and skips class names you have not drawn.

    **Check:** `Training labels from` shows `your drawn polygons (split 70/30 by polygon)`, and `Your polygons per class (class number: count)` matches the number of polygons you drew in each layer. If the Console instead says `⚠ USE_MY_POLYGONS is true but no layer named …`, a layer name is misspelt (names are case-sensitive).
10. Compare the two training sources and record both in your results log: `RF overall accuracy` (trained and tested on your polygons) against `RF-WorldCover (your polygon test points) overall accuracy` (the WorldCover-trained RF tested on the same test points). `RF-WorldCover (WorldCover test points) overall accuracy` repeats the accuracy you had with `USE_MY_POLYGONS = false`.
    **Check:** the testing count in `Training / testing points` counts 10 m pixels inside your test polygons (not polygons), so it changes when you add or resize polygons. The split is by polygon, so a class needs several polygons to appear in both training and testing.
11. In the **Tasks** tab start `Prac04a_RF_landcover_2021_mytile` (GeoTIFF to Drive) and `Prac04a_RF_landcover_asset_mytile` (an Earth Engine asset named `prac04_landcover_mytile`). The asset is an optional input to Prac 04b (step 7 of Activity 4.2). These two tasks map whichever training source was active when you clicked Run.
    **Check:** when the asset task has finished, `prac04_landcover_mytile` appears in the **Assets** tab.
12. **Optional: save your polygons for Prac 05a.** By default Prac 05a trains on WorldCover points and needs nothing from Prac 04; this step is only if you want your Prac 05a matrix trained on your own polygons. With `USE_MY_TILE = true` and `USE_MY_POLYGONS = true`, the **Tasks** tab also lists `Prac04a_my_polygons_asset`. Click **RUN** to save your polygons as the table asset `prac04_my_polygons`. When it has finished, click it in the **Assets** tab and copy its **Table ID** (it starts with `projects/`) into your results log. An existing asset cannot be overwritten: to export again after redrawing, delete it in the Assets tab first.
    **Check:** `prac04_my_polygons` appears in the **Assets** tab, and in Prac 05a (Activity 5.1 step 2) its polygons per class match `Your polygons per class`. If you will use your own polygons in Prac 05a, check that Prac 05a runs with your asset before the Week 6 lab: ask a tutor at the end of the Week 5 lab, or at the start of the Week 6 lab (see the [Week 5](../weeks/week05.md) checklist).

> **Reading link (notes 1.2, Ma et al. 2023).** Ma et al. calculated their metrics from a global forest map. Your metrics in Activity 4.2 will inherit every error in your map, so the accuracy from step 3 (and the effect of your own polygons in steps 9–10) sets how far you can trust them.

**Activity 4.2 – Landscape metrics (`prac04b`), Douglas–Daly and then your tile.**

The RUN ON block has `USE_MY_TILE` (false = a Douglas–Daly box of about 43 × 44 km, true = your tile) and `LC_SOURCE` (`'dynamicworld'` = Dynamic World dry-season maps for `YEAR_BEFORE` = 2017 and `YEAR_AFTER` = 2024; `'my_prac04_map'` = your Prac 04a map). Habitat is Dynamic World trees + shrub.

*In class (teaching example):*

1. In `prac04b`, keep `USE_MY_TILE = false` and `LC_SOURCE = 'dynamicworld'`. Click **Run** (patch vectors can take a minute).
   **Check:** `Running on` shows `teaching example: Douglas–Daly box` and `Land-cover source` shows `Dynamic World 2017 and 2024`.
2. Expand `Landscape metrics 2017` and `Landscape metrics 2024` in the Console and record `PLAND_pct`, `NP_patches`, `MPS_ha`, `LPI_pct`, `ED_m_per_ha`, `CORE_pct_of_habitat`, `mean_isolation_m` and `mean_Shannon_H` for both years.
   **Check:** `MPS_ha` × `NP_patches` ≈ `PLAND_pct` ÷ 100 × `Study area (ha)` (both equal the habitat area); `LPI_pct` is not larger than `PLAND_pct`; `mean_Shannon_H` lies between 0 and ln 7 ≈ 1.95.
3. Turn on `Habitat 2024`, `Habitat lost 2017→2024`, `Core habitat 2024 (> 100 m from edge)`, `Habitat edge 2024`, `Distance to nearest habitat (m)`, `Shannon diversity 2017 (300 m window)` and `Shannon diversity 2024 (300 m window)`. Open the chart **Patch size distribution 2024 (ha)**. Describe in your results log where habitat was lost and whether the lost areas were edges or whole patches.
4. Grain: set `SCALE = 10`, Run and record the metrics; then `SCALE = 90`, Run and record again. Tabulate how each metric responds to 10, 30 and 90 m. Set `SCALE = 30` again afterwards.
5. Optional: in the **Tasks** tab start `Prac04b_landscape_metrics_DW_example` (CSV) and `Prac04b_patches_DW_example` (shapefile).

*Your tile (assessment work: can be finished after class):*

6. Set `USE_MY_TILE = true` and click **Run**. Repeat steps 2–3 for your tile, and start `Prac04b_landscape_metrics_DW_mytile` and `Prac04b_patches_DW_mytile` in the Tasks tab.
   **Check:** `Running on` shows your tile ID and `Study area (ha)` is about 40,000.
7. Metrics from your own classification (optional, but **required for group topic B**): after the Prac 04a asset task has finished (step 11 of Activity 4.1), open the **Assets** tab, click `prac04_landcover_mytile`, copy its ID and paste it between the quotes of `MY_LC_ASSET`. Set `LC_SOURCE = 'my_prac04_map'` (keep `USE_MY_TILE = true`) and click **Run**. Habitat is then Tree cover (class 0) only, because Prac 04a merges shrub with grass; the map is from 2021, so there is one set of metrics, `Landscape metrics 2021 my Prac 04a map`, and no 'habitat lost' layer.
   **Check:** `Land-cover source` shows `my Prac 04a map:` followed by your asset ID. If the Console shows an error that the asset was not found or cannot be accessed, the Prac 04a task has not finished, or the ID in `MY_LC_ASSET` is not exactly the one shown in the Assets tab (keep the quotes).

> **Reading link (notes 1.1 and 1.2, Foody 2023 and Ma et al. 2023).** ED, NP and MPS in step 2 are the same three metrics (edge density, patch density, mean patch area) that Ma et al. combined into their Forest Fragmentation Index. Step 4 is Foody's point about grain: watch which metrics change most between 10, 30 and 90 m. Step 6 is Ma et al.'s two-date comparison at the scale of your tile; decide whether your woodland became more or less fragmented, and whether a different metric would give a different answer (see Zou et al., 2025, in section 5 below and in the Further reading of the [article review notes](../reference/article-review-notes.md)).

**Activity 4.3 – Area-adjusted accuracy and area of your map (`prac04c`; after class, before the Week 6 lab; about 1 hour).**

The accuracy in Activity 4.1 is measured on held-out WorldCover points or your own polygons, so it is agreement with your training labels, not a probability sample of your map, and the areas in `Mapped area by class (ha), RF` are pixel counts, which are biased wherever the map is wrong. Good practice (Olofsson et al., 2014; concept note 1.2) is to label a **stratified random sample** of points drawn from the map, and to estimate accuracy and area from it, with 95 % confidence intervals. The same script, `prac04c`, does this again for your change map (Prac 05, Activity 5.1 step 8) and your clearing (Prac 06, Part D step 2) where those are part of your assessment.

> **Sample size: what this unit uses and what is recommended.** This prac uses **20 points per map class** (and 25 changed + 50 unchanged points when you reuse the script in Pracs 05 and 06), so that labelling takes about an hour. That is **below the recommended minimum**. Olofsson et al. (2014) recommend **50–100 points for each rare class** (such as change), with the rest of the sample shared out in proportion to area, so common classes get more than that; the total sample size is chosen from the precision you need (their eq. 13). In practice, plan for **at least 50 points per class**. With 20 points your confidence intervals will be wide. Report the sample size you used, state that it is below the recommended minimum, and explain what that means for how far your estimates can be trusted.

1. You need the asset `prac04_landcover_mytile` (Activity 4.1 step 11). Open `prac04c`, set `STUDENT_NUMBER`, keep `MAP_SOURCE = 'landcover'`, paste the asset's ID into `MAP_ASSET` and click **Run**.
   **Check:** `Running on` shows your tile ID, and the `sum` values in `1: Mapped area (ha) per map class (stratum: sum)` add up to about 40,000 ha (pixels without a class are not counted).
2. Read `3: Points per map class (stratum: count)` and record it: 20 points in each class on your map (fewer only if a class has fewer pixels than that). In the **Tasks** tab run `Prac04c_sample_landcover_mytile`. When it has finished, copy the ID of the asset `prac04c_sample_landcover` from the Assets tab into `SAMPLE_ASSET` and click **Run**. Your sample is now fixed: do not export it again unless you re-export your map, and then delete the old sample and label the new one.
3. **Label the points.** A panel opens at the top left of the map, and the map zooms to the first point, shown as a cyan square of one 10 m pixel. Leave `Map being checked (keep OFF while labelling)` switched off: labelling without seeing the map keeps your labels independent of it. Click the class (from the class table in Activity 4.1) that covers most of the square in 2021. Use `Ref: Sentinel-2 May–Sep 2021` in true and false colour and the satellite basemap; the basemap's date is unknown, so where it disagrees with the 2021 composite, go by the composite. Click `Can't tell (excluded)` only when you really cannot decide: excluded points are left out of the estimates, which biases them if there are many. Use `← Back` to correct a label.
   **Check:** `Labelled: … of …` counts up after each click.
4. **Save your labels often.** Click `Print my labels`, copy the printed line into the script in place of the `MY_REF_LABELS` line in section 0, and click **Save**. You can stop and come back: on the next **Run** the panel starts at the first point without a label.
5. When every point has a label, paste the final line and click **Run**. Record the table `5: Error matrix of sample points …`, the table `5: Area-adjusted accuracy and area (Olofsson et al. 2014), landcover` and the line `5: Overall accuracy (area-weighted) and ± 95 % CI`.
   **Check:** each row of the error matrix adds up to that class's `Points`; every accuracy lies between 0 and 1; the `Estimated area (ha)` column adds up to the `Mapped area (ha)` column, within rounding (the sample moves area between classes, it does not create any).
6. Compare the overall accuracy with the Random Forest accuracy from Activity 4.1 (step 3 or 10), and each class's estimated area with its mapped area. A class whose estimated area is smaller than its mapped area is over-mapped (commission error); larger is under-mapped (omission error). Note which differences are larger than their 95 % CI.
   - Limits to state when you report: the reference labels are your reading of imagery, not field data; 20 points per class is below the 50–100 points per rare class (and more for common classes) that Olofsson et al. (2014) recommend, so the confidence intervals are wide, especially for rare classes; and the reference date is 2021, the year of the map.

**Key code** (excerpts copied from [`prac04a_landcover_classification.js`](../scripts/prac04a_landcover_classification.js); run the full script for the complete workflow):

```javascript
var wcPoints = labels.stratifiedSample({
  numPoints: 300, classBand: 'class', region: AREA, scale: 10, seed: 42, geometries: true,
  tileScale: 4
});
var wcSamples = predictors.sampleRegions({collection: wcPoints, properties: ['class'], scale: 10,
  geometries: true, tileScale: 4})
  .randomColumn('rand', 7);   // adds a uniform random number 0–1 to each point (seed 7), used for the 70/30 split
```

```javascript
var train = samples.filter(ee.Filter.lt('rand', 0.7));
var test = samples.filter(ee.Filter.gte('rand', 0.7));
```

```javascript
var rf = ee.Classifier.smileRandomForest({numberOfTrees: 200, seed: 1})   // 200 trees: a starting value; test others
  .train({features: train, classProperty: 'class', inputProperties: bands});
```

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT2, AT3 and AT4.

**Core**

1. Which classifier is most accurate here? Which two classes are confused most, and why spectrally?
2. Explain producer's vs user's accuracy using the mangrove class.
3. Why does SVM need standardised inputs but RF does not?
4. Did the Douglas–Daly experience habitat loss, fragmentation, or both? Use three metrics to justify your answer.
5. Which metrics are most sensitive to grain, and why?
6. In Activity 4.3, which class's estimated area differs most from its mapped area? Is the difference larger than its 95 % confidence interval, and is it omission or commission?

**Extension (ENV506)**

1. Activity 4.3 uses 20 points per class. Use Olofsson et al.'s (2014) sample-size guidance (their eq. 13) to choose the total sample size for a target standard error of overall accuracy of 0.02, decide how to allocate it between rare and common classes, and explain how the confidence intervals in your Activity 4.3 table would change.
2. Compare a random train/test split with spatially blocked splits (5 km blocks), and explain the difference using spatial autocorrelation.
3. Tune RF and SVM by grid search, and report the validation curve.
4. The script defines habitat from the most common Dynamic World label. Instead, define it from the dry-season mean of the Dynamic World `trees` probability band, thresholded at 0.4, 0.5 and 0.6, and test how sensitive the metrics are to that choice. Then write a 300-word briefing for an NT clearing-assessment officer on which metrics to report.

## 4. Link to summative assessment

- **AT2 and AT3, topic B (land cover and landscape pattern):** your Random Forest map of your tile from your own training polygons (Activity 4.1 steps 8–11, `USE_MY_TILE = true`, `USE_MY_POLYGONS = true`), its area-adjusted accuracy and area per class with 95 % confidence intervals (Activity 4.3), the Random Forest error matrix, and two landscape metrics calculated from that map (Activity 4.2 step 7, `LC_SOURCE = 'my_prac04_map'`). Random Forest against SVM is the comparison for AT3.
- **AT4 (oral), part 1 — land cover and change:** your land cover map of your tile, with its area-adjusted accuracy and class areas (Activity 4.3); if your group topic was B, show how you improved it with your AT2/AT3 feedback.

## 5. Reading

- Belgiu, M., & Drăguţ, L. (2016). Random forest in remote sensing: A review of applications and future directions. *ISPRS Journal of Photogrammetry and Remote Sensing, 114*, 24–31. https://doi.org/10.1016/j.isprsjprs.2016.01.011
- Maxwell, A. E., Warner, T. A., & Fang, F. (2018). Implementation of machine-learning classification in remote sensing: An applied review. *International Journal of Remote Sensing, 39*(9), 2784–2817. https://doi.org/10.1080/01431161.2018.1433343
- Olofsson, P., et al. (2014). Good practices for estimating area and assessing accuracy of land change. *Remote Sensing of Environment, 148*, 42–57. https://doi.org/10.1016/j.rse.2014.02.015
- Pontius, R. G., & Millones, M. (2011). Death to Kappa: Birth of quantity disagreement and allocation disagreement for accuracy assessment. *International Journal of Remote Sensing, 32*(15), 4407–4429. https://doi.org/10.1080/01431161.2011.552923
- Brown, C. F., et al. (2022). Dynamic World, near real-time global 10 m land use land cover mapping. *Scientific Data, 9*, 251. https://doi.org/10.1038/s41597-022-01307-4
- Zanaga, D., et al. (2022). *ESA WorldCover 10 m 2021 v200*. Zenodo. https://doi.org/10.5281/zenodo.7254221
- Hesselbarth, M. H. K., et al. (2019). landscapemetrics: An open-source R tool to calculate landscape metrics. *Ecography, 42*, 1648–1657. https://doi.org/10.1111/ecog.04617 (concepts and metric definitions)
- Ma, J., Li, J., Wu, W., & Liu, J. (2023). Global forest fragmentation change from 2000 to 2020. *Nature Communications, 14*, 3752. https://doi.org/10.1038/s41467-023-39221-x (article review notes)
- Foody, G. M. (2023). Remote sensing in landscape ecology. *Landscape Ecology, 38*(11), 2711–2716. https://doi.org/10.1007/s10980-023-01753-4 (article review notes)
- Zou, Y., et al. (2025). Fragmentation increased in over half of global forests from 2000 to 2020. *Science*. https://doi.org/10.1126/science.adr6450 (read with Ma et al., 2023: same period, different metrics, opposite headline; listed in the Further reading of the article review notes)
- Zhang, H. K., & Roy, D. P. (2017). Using the 500 m MODIS land cover product to derive a consistent continental scale 30 m Landsat land cover classification. *Remote Sensing of Environment, 197*, 15–34. https://doi.org/10.1016/j.rse.2017.05.024
- Breiman, L. (2001). Random forests. *Machine Learning, 45*(1), 5–32. https://doi.org/10.1023/A:1010933404324
- Roberts, D. R., Bahn, V., Ciuti, S., et al. (2017). Cross-validation strategies for data with temporal, spatial, hierarchical, or phylogenetic structure. *Ecography, 40*(8), 913–929. https://doi.org/10.1111/ecog.02881
- Foody, G. M. (2002). Status of land cover classification accuracy assessment. *Remote Sensing of Environment, 80*(1), 185–201. https://doi.org/10.1016/S0034-4257(01)00295-4
- Shannon, C. E. (1948). A mathematical theory of communication. *Bell System Technical Journal, 27*(3), 379–423. https://doi.org/10.1002/j.1538-7305.1948.tb01338.x

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac04a_landcover_classification.js</strong> (351 lines)</summary>

```javascript
/**** Prac 04a — Land cover classification: Random Forest and SVM (Darwin–Litchfield, NT, or your Daly tile)
 * Predictors: Sentinel-2 dry + late-wet season composites, indices, terrain.
 * Reference labels: by default sampled from ESA WorldCover 2021 (a TEACHING SHORTCUT).
 * Better practice: digitise your own training polygons (section 2b, setting USE_MY_POLYGONS) or use field data.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how well can two machine-learning classifiers map land cover, and which inputs matter most? It builds
 *   Sentinel-2 composites for the 2021 dry and late-wet seasons plus terrain, samples 7-class labels, trains
 *   Random Forest (RF) and SVM, compares their accuracy on held-out points, and maps the classes and their areas.
 *   Teaching example: Darwin–Litchfield. With USE_MY_TILE = true the whole workflow runs on your own 20 km Daly tile.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Settings (RUN ON block, below MY ALLOCATION): USE_MY_TILE (false = teaching example, true = your tile) and
 *       USE_MY_POLYGONS (false = WorldCover sample, true = your own drawn polygons, section 2b). No asset paths to edit.
 *   (3) Click Run (the first run can take a minute or two).
 *   (4) Read accuracy tables and the importance chart in the Console (right panel), turn layers on/off in the Map's
 *       Layers list, and start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: Study area outline; S2 dry-season true colour; Reference (remapped WorldCover); SVM;
 *   Random Forest; plus a legend.
 *   Console: the area the script runs on; predictor band names; training/testing counts and points per class; for each
 *   classifier the confusion matrix, overall accuracy, kappa, producer's and user's accuracy and F1 (with
 *   USE_MY_POLYGONS = true also the WorldCover-trained RF for comparison); an RF variable importance chart;
 *   RF area per class (ha) with the study-area size for a self-check.
 *
 * DATA:
 *   COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m, Mar–Apr and May–Sep 2021.
 *   GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ per-pixel cloud scores for Sentinel-2 (band cs_cdf).
 *   NASA/NASADEM_HGT/001 — NASADEM elevation, 30 m (≈ 1 arc-second); slope derived from it.
 *   ESA/WorldCover/v200 — ESA WorldCover 2021 land cover, 10 m (used as reference labels).
 *
 * LINKS:
 *   Prac page: pracs/prac04-land-cover-mapping-and-landscape-metrics.md
 *   Assessment: Prac 04; AT2 and AT3, group topic B, and AT4 (run with USE_MY_TILE = true). Prac 05a builds its own WorldCover training points,
 *   so nothing from this script is needed for Prac 05a, unless you choose to train Prac 05a on your own polygons
 *   (optional export (c) in section 6).
 *
 * KEY GEE IDEAS:
 *   - Supervised classification: sample predictors at labelled points, train(), then classify() the image.
 *   - Accuracy assessment with errorMatrix() on an independent (held-out) test set.
 *   - Cloud masking with Cloud Score+ via linkCollection(), then a median composite.
 *   - Grouped reducers: area per class in one reduceRegion call.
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
// ---------- RUN ON: the teaching example, or MY TILE ----------
// false = the teaching example used in class. true = your own tile and years (assessment work).
// Nothing else needs editing to switch: every section below uses AREA and the years set here.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile
var TEACHING_AREA = ee.Geometry.Rectangle([130.60, -13.10, 131.20, -12.40]);   // Darwin to Litchfield NP, about 65 × 78 km
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Darwin–Litchfield');
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // added to export names
// Year: the predictors are always from 2021, the year of the WorldCover labels, for the example and for your tile.
// Training labels: false = sampled from WorldCover (section 2a). true = your own polygons drawn on the Map (section 2b).
var USE_MY_POLYGONS = false;   // <-- EDIT: true once you have drawn your polygons (steps on the prac page)

// ---------- 1 Study area ----------
// AREA is either the Darwin–Litchfield rectangle or your 20 km tile (a 20 km tile is 400 km² = 40,000 ha).
// Its outline is drawn on top of the other layers in section 5 ('Study area outline').
Map.centerObject(AREA, USE_MY_TILE ? 12 : 10);
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// ---------- 2 Data: predictors ----------
// Predictors are the layers the classifier learns from: reflectance in two seasons, three indices per season, and terrain.
// Two seasons help separate classes that look alike in one season (e.g. grass is green in the wet, brown in the dry).
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
function s2Composite(start, end) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(AREA).filterDate(start, end)   // only scenes over the study area in the date window
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each Sentinel-2 image
    .map(function(img) {
      // cs_cdf runs 0 (cloudy) to 1 (clear). Keep pixels ≥ 0.6 — a starting value; test others.
      return img.updateMask(img.select('cs_cdf').gte(0.6))
        .select(['B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B11', 'B12']).divide(10000);   // ÷ 10000 → reflectance (0–1)
    }).median();   // per-pixel median of clear observations: removes leftover cloud and shadow outliers
}
var dry = s2Composite('2021-05-01', '2021-10-01');   // May–Sep (end date exclusive)
var wet = s2Composite('2021-03-01', '2021-05-01');   // late wet season: still green, fewer clouds than Jan

// Adds NDVI (greenness), MNDWI (open water) and NDBI (built-up/bare) and tags every band name with the season.
function addIndices(img, suffix) {
  var ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI' + suffix);     // (NIR − red) / (NIR + red)
  var mndwi = img.normalizedDifference(['B3', 'B11']).rename('MNDWI' + suffix);  // (green − SWIR) / (green + SWIR)
  var ndbi = img.normalizedDifference(['B11', 'B8']).rename('NDBI' + suffix);    // (SWIR − NIR) / (SWIR + NIR)
  return img.rename(img.bandNames().map(function(b) { return ee.String(b).cat(suffix); }))   // e.g. B4 → B4_dry
    .addBands([ndvi, mndwi, ndbi]);
}
var dem = ee.Image('NASA/NASADEM_HGT/001').select('elevation');   // metres above sea level
var slope = ee.Terrain.slope(dem);   // degrees
var predictors = addIndices(dry, '_dry').addBands(addIndices(wet, '_wet'))
  .addBands(dem).addBands(slope).clip(AREA);   // 26 bands in total
var bands = predictors.bandNames();
print('Predictor bands', bands);

Map.addLayer(dry.clip(AREA), {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.25}, 'S2 dry season 2021');   // true colour (red, green, blue)

// ---------- 2a Reference labels from ESA WorldCover (teaching shortcut) ----------
// Training needs labelled pixels. Here labels are borrowed from an existing global map, which is quick but means
// we measure agreement with WorldCover, not true accuracy (see the EXT question).
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().clip(AREA);   // v200 = the 2021 map (one image)
// Merge to 7 classes: 0 tree, 1 shrub/grass, 2 cropland, 3 built, 4 bare, 5 water, 6 mangrove (+ wetland herb -> 1)
// WorldCover codes: 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water, 90 herbaceous wetland, 95 mangrove.
// Codes not listed (e.g. 70 snow, 100 moss) become masked by remap().
var fromCodes = [10, 20, 30, 40, 50, 60, 80, 90, 95];
var toCodes   = [0,  1,  1,  2,  3,  4,  5,  1,  6];   // each position pairs with fromCodes above
var labels = wc.remap(fromCodes, toCodes).rename('class');
var classNames = ['Tree cover', 'Shrub/grass', 'Cropland', 'Built-up', 'Bare', 'Water', 'Mangrove'];   // index = class number
var CLASS_IDS = [0, 1, 2, 3, 4, 5, 6];   // fixes the row/column order of every error matrix (always 7 × 7)
var palette = ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75'];

// Stratified sampling takes up to 300 points PER class, so rare classes (built-up, mangrove) are not swamped by trees.
// A class that does not occur in the study area simply gets no points.
// scale 10 = Sentinel-2 pixel size; seed makes the sample repeatable; tileScale 4 splits the work to avoid memory errors.
// Two steps keep this quick (and stop the classified map timing out): (1) choose the points from the one-band
// label map, which is cheap; (2) read the 26 predictor values only at those points. Points where a predictor is
// masked (e.g. no clear image) are dropped by sampleRegions, so a class can end up with slightly fewer than 300.
var wcPoints = labels.stratifiedSample({
  numPoints: 300, classBand: 'class', region: AREA, scale: 10, seed: 42, geometries: true,
  tileScale: 4
});
var wcSamples = predictors.sampleRegions({collection: wcPoints, properties: ['class'], scale: 10,
  geometries: true, tileScale: 4})
  .randomColumn('rand', 7);   // adds a uniform random number 0–1 to each point (seed 7), used for the 70/30 split

// ---------- 2b Alternative: your own digitised polygons (USE_MY_POLYGONS = true) ----------
// Better practice: label polygons yourself from imagery or field visits. Draw them with the Map's geometry tools
// (step-by-step instructions are on the prac page) INSIDE the 'Study area outline': one geometry layer per class,
// imported as a FeatureCollection and named EXACTLY as listed here (you only need the classes present in your area):
//   tree = Tree cover (0)    shrubgrass = Shrub/grass (1)    cropland = Cropland (2)    built = Built-up (3)
//   bare = Bare (4)          water = Water (5)               mangrove = Mangrove (6)
// The script sets each polygon's 'class' from its layer name, so a missing or mistyped 'class' property cannot break it.
// typeof checks whether a layer with that name exists, so layers you have not drawn are skipped without an error.
var myLayers = [];   // pairs of [drawn layer, class number]
if (USE_MY_POLYGONS) {
  if (typeof tree !== 'undefined') myLayers.push([tree, 0]);
  if (typeof shrubgrass !== 'undefined') myLayers.push([shrubgrass, 1]);
  if (typeof cropland !== 'undefined') myLayers.push([cropland, 2]);
  if (typeof built !== 'undefined') myLayers.push([built, 3]);
  if (typeof bare !== 'undefined') myLayers.push([bare, 4]);
  if (typeof water !== 'undefined') myLayers.push([water, 5]);
  if (typeof mangrove !== 'undefined') myLayers.push([mangrove, 6]);
  if (myLayers.length === 0) {
    print('⚠ USE_MY_POLYGONS is true but no layer named tree, shrubgrass, cropland, built, bare, water or mangrove ' +
          'was found. Using the WorldCover sample instead.');
  }
}
var USING_MY_POLYGONS = myLayers.length > 0;   // true only if at least one drawn layer was found

var samples;
if (USING_MY_POLYGONS) {
  // Join all drawn layers into one collection, labelling every polygon with the class number of its layer.
  var myPolygons = ee.FeatureCollection([]);
  myLayers.forEach(function(pair) {   // client-side loop over the layers found above
    myPolygons = myPolygons.merge(ee.FeatureCollection(pair[0]).map(function(f) { return f.set('class', pair[1]); }));
  });
  // The random number is given to each POLYGON, so all pixels of one polygon end up either in training or in testing.
  // (Neighbouring pixels of one polygon are nearly identical; splitting them would make the test far too easy.)
  myPolygons = myPolygons.filterBounds(AREA).randomColumn('rand', 7);
  print('Your polygons per class (class number: count)', myPolygons.aggregate_histogram('class'));
  // Every 10 m pixel inside each polygon becomes a point carrying that polygon's 'class' and 'rand'.
  samples = predictors.sampleRegions({collection: myPolygons, properties: ['class', 'rand'], scale: 10,
    geometries: true, tileScale: 4});
} else {
  samples = wcSamples;
}

// 70/30 split: 70 % of points train the models, 30 % are held back to test them.
var train = samples.filter(ee.Filter.lt('rand', 0.7));
var test = samples.filter(ee.Filter.gte('rand', 0.7));
print('Training labels from', USING_MY_POLYGONS ? 'your drawn polygons (split 70/30 by polygon)'
                                                : 'WorldCover 2021 sample (split 70/30 by point)');
print('Training / testing points', train.size(), test.size());
print('Points per class (class number: count)', samples.aggregate_histogram('class'));

// ---------- 3 Classifiers ----------
// Two classifiers learn the link between predictor values and class labels from the training points.
// RF = many decision trees voting; SVM = finds boundaries between classes in predictor space.
var rf = ee.Classifier.smileRandomForest({numberOfTrees: 200, seed: 1})   // 200 trees: a starting value; test others
  .train({features: train, classProperty: 'class', inputProperties: bands});

// SVM is sensitive to scale: standardise predictors to z-scores (value − mean) / SD.
// Standardising puts every band on the same footing (z-score), so elevation in metres does not outweigh reflectance.
// The means and SDs come from the TRAINING points (standard practice: the test points play no part), which is also
// quick; computing them over the whole study area made the SVM map time out.
var means = ee.Image.constant(bands.map(function(b) { return train.aggregate_mean(b); })).rename(bands);
var sds = ee.Image.constant(bands.map(function(b) { return train.aggregate_total_sd(b); })).rename(bands);
var predictorsZ = predictors.subtract(means).divide(sds);   // z = (value − mean) / SD for every band
// Re-sample the standardised image at the same points, keeping each point's class and its 'rand' value,
// so the SVM uses the same 70/30 split as RF.
var samplesZ = predictorsZ.sampleRegions({
  collection: samples.select(['class', 'rand']), properties: ['class', 'rand'], scale: 10, tileScale: 4});
var trainZ = samplesZ.filter(ee.Filter.lt('rand', 0.7));
var testZ = samplesZ.filter(ee.Filter.gte('rand', 0.7));
// RBF kernel with gamma 0.05 and cost 10: starting values — test others (see the EXT on grid search).
var svm = ee.Classifier.libsvm({kernelType: 'RBF', gamma: 0.05, cost: 10})
  .train({features: trainZ, classProperty: 'class', inputProperties: bands});

// ---------- 4 Accuracy assessment ----------
// Each classifier predicts the class of the held-out test points; the error (confusion) matrix compares predicted
// with reference labels. The function prints the standard accuracy measures to the Console.
// CLASS_IDS fixes the order, so every matrix is 7 × 7 (rows and columns 0–6) even if a class has no test points.
function assess(classifier, testSet, name) {
  var cm = testSet.classify(classifier).errorMatrix('class', 'classification', CLASS_IDS);   // reference, predicted
  print(name + ' confusion matrix (rows = reference, cols = predicted)', cm);
  print(name + ' overall accuracy', cm.accuracy());   // proportion of test points correct (0–1)
  print(name + ' kappa', cm.kappa());   // agreement beyond what chance would give
  // per class: how much of the real class was found
  print(name + " producer's accuracy (1 - omission)", cm.producersAccuracy());
  print(name + " user's accuracy (1 - commission)", cm.consumersAccuracy());     // per class: how reliable the mapped class is
  print(name + ' F1 per class', cm.fscore());   // balance of producer's and user's accuracy
  return cm;
}
var cmRF = assess(rf, test, 'RF');
var cmSVM = assess(svm, testZ, 'SVM');   // the SVM is tested on the standardised test points

// Comparison (only with your own polygons): the same RF trained on the WorldCover sample, tested two ways.
// "WorldCover test points" = the accuracy you got with USE_MY_POLYGONS = false.
// "your polygon test points" = the same test points as 'RF' above, so these two can be compared directly.
if (USING_MY_POLYGONS) {
  var rfWC = ee.Classifier.smileRandomForest({numberOfTrees: 200, seed: 1})
    .train({features: wcSamples.filter(ee.Filter.lt('rand', 0.7)), classProperty: 'class', inputProperties: bands});
  assess(rfWC, wcSamples.filter(ee.Filter.gte('rand', 0.7)), 'RF-WorldCover (WorldCover test points)');
  assess(rfWC, test, 'RF-WorldCover (your polygon test points)');
}

// Variable importance: how much each predictor helped the RF trees split the classes. Turned into a table for charting.
var importance = ee.Dictionary(rf.explain().get('importance'));
var impFc = ee.FeatureCollection(importance.keys().map(function(k) {
  return ee.Feature(null, {band: k, importance: importance.get(k)});   // one row per band
})).sort('importance', false);   // most important first
print(ui.Chart.feature.byFeature(impFc, 'band', 'importance').setChartType('BarChart')
  .setOptions({title: 'Random Forest variable importance', legend: {position: 'none'}}));

// ---------- 5 Visualise ----------
// Show each classified map with the same colours as the reference so they are easy to compare (toggle in Layers).
var vis = {min: 0, max: 6, palette: palette};   // class 0–6 → the 7 colours
var classRF = predictors.classify(rf);   // classify every pixel in the study area
Map.addLayer(labels, vis, 'Reference: WorldCover (remapped)', false);
Map.addLayer(predictorsZ.classify(svm), vis, 'SVM', false);   // SVM must classify the standardised image
Map.addLayer(classRF, vis, 'Random Forest');
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)

// Legend
// A small panel in the bottom-left of the Map: one coloured box and class name per row.
var legend = ui.Panel({style: {position: 'bottom-left', padding: '6px'}});
classNames.forEach(function(n, i) {   // client-side loop over the JavaScript list
  legend.add(ui.Panel([ui.Label('', {backgroundColor: palette[i], padding: '8px', margin: '2px'}),
                       ui.Label(i + ' ' + n, {margin: '4px'})], ui.Panel.Layout.Flow('horizontal')));
});
Map.add(legend);

// Mapped area per class (ha)
// pixelArea() gives m² per pixel; ÷ 1e4 = hectares. The grouped reducer sums band 0 (area) for each value of band 1 (class).
// Your tile is counted at 10 m (the map's pixel size). The teaching example (~50 million 10 m pixels) is too large to
// classify within the Console's time limit, so it is counted at 30 m: the areas are close, not exact. For exact
// 10 m areas of a large area, export the map (section 6) and count its pixels.
var AREA_SCALE = USE_MY_TILE ? 10 : 30;   // metres
var areaByClass = ee.Image.pixelArea().divide(1e4).addBands(classRF).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}),
  geometry: AREA, scale: AREA_SCALE, maxPixels: 1e11, tileScale: 4});
// Turn the list of {class, sum} groups into a table with class names.
var areaTable = ee.FeatureCollection(ee.List(areaByClass.get('groups')).map(function(d) {
  d = ee.Dictionary(d);
  var c = ee.Number(d.get('class')).int();
  return ee.Feature(null, {'class': c, class_name: ee.List(classNames).get(c), area_ha: ee.Number(d.get('sum')).round()});
}));
print(ui.Chart.feature.byFeature(areaTable, 'class_name', ['area_ha']).setChartType('Table')
  .setOptions({title: 'Mapped area by class (ha), RF, counted at ' + AREA_SCALE + ' m'}));
// Self-check: this total should be close to 'Study area (ha)' printed in section 1; it is smaller where a
// predictor has no data (e.g. no clear Sentinel-2 image), because those pixels are not classified.
print('Total mapped area (ha), RF', areaTable.aggregate_sum('area_ha'));

// ---------- 6 Export ----------
// Start these in the Tasks tab.
// (a) The RF map as a GeoTIFF in the GEE_NT folder of your Google Drive.
// toByte() stores classes 0–6 compactly; EPSG:3577 = Australian Albers, an equal-area projection valid for the whole NT.
Export.image.toDrive({image: classRF.toByte(), description: 'Prac04a_RF_landcover_2021_' + RUN_TAG, folder: 'GEE_NT',
  region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});
// (b) Your tile only (USE_MY_TILE = true): the RF map as an Earth Engine asset named prac04_landcover_mytile.
// Optional input to Prac 04b (setting LC_SOURCE = 'my_prac04_map') for your landscape metrics.
// pyramidingPolicy 'mode' keeps class numbers intact when the map is viewed zoomed out.
if (USE_MY_TILE) {
  Export.image.toAsset({image: classRF.toByte(), description: 'Prac04a_RF_landcover_asset_mytile',
    assetId: 'prac04_landcover_mytile', region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11,
    pyramidingPolicy: {'.default': 'mode'}});
}
// (c) Your tile AND your own polygons (USE_MY_TILE = true and USE_MY_POLYGONS = true): your drawn polygons, each with
// its 'class' number 0–6, as an Earth Engine table asset named prac04_my_polygons. Optional input to Prac 05a
// (setting USE_MY_TRAINING = true) if you want your Prac 05a matrix trained on your own labels. Draw them on the
// 'S2 dry season 2021' layer: Prac 05a trains on 2021 imagery too. An existing asset is not overwritten:
// delete the old prac04_my_polygons in the Assets tab before exporting again.
if (USE_MY_TILE && USING_MY_POLYGONS) {
  Export.table.toAsset({collection: myPolygons.select(['class']), description: 'Prac04a_my_polygons_asset',
    assetId: 'prac04_my_polygons'});
}

// Q: Which classifier has the highest overall accuracy? Which classes are confused most, and why (spectrally)?
// Q: Which predictors does RF rank highest? Does the wet-season composite help?
// Q: Why must SVM inputs be standardised but RF inputs need not be?
// EXT: Our labels come from another map (WorldCover), so we are measuring agreement, not accuracy. Critique this.
// EXT: Tune RF (numberOfTrees, variablesPerSplit) and SVM (gamma, cost) by grid search; report the validation curve.
// Q: Activity 4.3 (prac04c) estimates accuracy from an independent random sample of your map. Why can it differ from the hold-out accuracy here?
// EXT: Test spatial autocorrelation: split train/test by spatial blocks (e.g. 5 km grid) and compare accuracy.
```

</details>

<details>
<summary><strong>prac04b_landscape_metrics.js</strong> (279 lines)</summary>

```javascript
/**** Prac 04b — Spatial pattern analysis: landscape metrics for woodland habitat (Douglas–Daly, NT, or your Daly tile)
 * Topics: patch–corridor–matrix, fragmentation, edge, core area, isolation, heterogeneity.
 * Data: Google Dynamic World (10 m, 2015–present) dry-season modal land cover, YEAR_BEFORE (2017) vs YEAR_AFTER (2024).
 * Or (LC_SOURCE = 'my_prac04_map'): your own Prac 04a Random Forest map of your tile (2021, one year only).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: has woodland habitat been lost or broken into smaller, more isolated pieces between 2017 and 2024?
 *   Teaching example: the Douglas–Daly (an NT agricultural frontier). With USE_MY_TILE = true: your own 20 km tile.
 *   It maps habitat (Dynamic World trees + shrub) and turns it into patches, then calculates classic landscape
 *   metrics (PLAND, NP, MPS, LPI, ED, core area, isolation) and the mean moving-window Shannon diversity (H) for
 *   each year, plus Shannon diversity maps.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Settings (RUN ON block): USE_MY_TILE (false = teaching example, true = your tile) and LC_SOURCE
 *       ('dynamicworld' = default; 'my_prac04_map' = your Prac 04a asset, set MY_LC_ASSET to its ID).
 *       Optional EDIT: SCALE (analysis grain) and EDGE_DEPTH in section 1; RADIUS for the Shannon window (section 3).
 *   (3) Click Run (patch vectors can take a minute).
 *   (4) Read the metrics and patch-size chart in the Console (right panel), turn layers on/off in the Map's Layers
 *       list, and start the two exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: land cover for each year; habitat; core habitat; habitat edge; distance to nearest habitat;
 *   Shannon diversity for each year; habitat lost 2017→2024 (red, Dynamic World only); study area outline.
 *   Console: a dictionary of landscape metrics for each year (including mean_Shannon_H), and a histogram of
 *   patch sizes for the later map (ha, log scale).
 *
 * DATA:
 *   GOOGLE/DYNAMICWORLD/V1 — Dynamic World near-real-time land cover from Sentinel-2, 10 m, 2015–present;
 *     the most common ('mode') label over May–Sep 2017 and May–Sep 2024 is used. Analysed at SCALE (default 30 m).
 *   Optional: your asset prac04_landcover_mytile, exported by Prac 04a (section 6) with USE_MY_TILE = true.
 *
 * LINKS:
 *   Prac page: pracs/prac04-land-cover-mapping-and-landscape-metrics.md
 *   Assessment: Prac 04; AT2 and AT3, group topic B, and AT4 (landscape metrics of your tile: run with USE_MY_TILE = true).
 *
 * KEY GEE IDEAS:
 *   - Projections and scale: reproject() fixes the analysis grain, so metrics change when SCALE changes.
 *   - Raster to vector: reduceToVectors() turns connected habitat pixels into patch polygons.
 *   - Neighbourhood operations: focalMin, fastDistanceTransform and reduceNeighborhood look at surrounding pixels.
 *   - Server-side dictionaries (ee.Dictionary) and aggregate_* functions summarise a FeatureCollection.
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
// ---------- RUN ON: the teaching example, or MY TILE ----------
// false = the teaching example used in class. true = your own tile and years (assessment work).
// Nothing else needs editing to switch: every section below uses AREA and the years set here.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile
var TEACHING_AREA = ee.Geometry.Rectangle([131.05, -14.05, 131.45, -13.65]);   // Douglas–Daly box, about 43 × 44 km
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Douglas–Daly box');
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // added to export names
// Years compared with Dynamic World (the same for the teaching example and your tile).
var YEAR_BEFORE = 2017, YEAR_AFTER = 2024;
// Land-cover source:
//   'dynamicworld'  = Dynamic World dry-season maps for YEAR_BEFORE and YEAR_AFTER (default).
//   'my_prac04_map' = your own Prac 04a Random Forest map of your tile (2021, one map, so no before/after).
//                     Export it first: Prac 04a with USE_MY_TILE = true, Tasks tab → Prac04a_RF_landcover_asset_mytile.
var LC_SOURCE = 'dynamicworld';   // <-- EDIT: 'dynamicworld' or 'my_prac04_map'
// Only used when LC_SOURCE = 'my_prac04_map': the full ID of that asset (Assets tab → click the asset → copy its ID).
var MY_LC_ASSET = 'projects/YOUR_PROJECT/assets/prac04_landcover_mytile';   // <-- EDIT only for 'my_prac04_map'
var USE_DW = (LC_SOURCE !== 'my_prac04_map');   // anything other than 'my_prac04_map' means Dynamic World
print('Land-cover source', USE_DW ? 'Dynamic World ' + YEAR_BEFORE + ' and ' + YEAR_AFTER : 'my Prac 04a map: ' + MY_LC_ASSET);
if (!USE_DW && !USE_MY_TILE) {
  print('⚠ LC_SOURCE = my_prac04_map covers only your tile: set USE_MY_TILE = true as well.');
}

// ---------- 1 Study area & parameters ----------
// AREA (above) and the two settings that control the metrics.
// EDIT (optional): analysis grain and edge depth.
var SCALE = 30;              // analysis grain (m). Re-run at 10, 30, 90 — metrics are scale-dependent.
var EDGE_DEPTH = 100;        // m; edge-effect distance used for core area
Map.centerObject(AREA, USE_MY_TILE ? 12 : 11);
// Size of the study area, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// ---------- 2 Data ----------
// Dynamic World gives a land-cover label for every clear Sentinel-2 image. The dry-season mode (most frequent label
// May–Sep) gives one stable map per year and avoids wet-season cloud and flooding.
function dryMode(year) {
  return ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(AREA)
    .filterDate(year + '-05-01', year + '-10-01').select('label').mode().clip(AREA);   // mode = most common class per pixel
}
// DW classes: 0 water 1 trees 2 grass 3 flooded veg 4 crops 5 shrub 6 built 7 bare 8 snow
// official DW colours, classes 0–8
var dwPal = ['#419bdf', '#397d49', '#88b053', '#7a87c6', '#e49635', '#dfc35a', '#c4281b', '#a59b8f', '#b39fe1'];
// Prac 04a classes: 0 Tree cover 1 Shrub/grass 2 Cropland 3 Built-up 4 Bare 5 Water 6 Mangrove (same colours as Prac 04a)
var p04Pal = ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75'];
var lcBefore, lcAfter, labelBefore, labelAfter, HAB_CLASSES, SHANNON_CLASSES;
if (USE_DW) {
  lcBefore = dryMode(YEAR_BEFORE);
  lcAfter = dryMode(YEAR_AFTER);
  labelBefore = String(YEAR_BEFORE);
  labelAfter = String(YEAR_AFTER);
  HAB_CLASSES = [1, 5];                       // habitat = trees (1) + shrub (5)
  SHANNON_CLASSES = [0, 1, 2, 4, 5, 6, 7];    // DW classes used for Shannon H (flooded veg 3 and snow 8 left out)
  Map.addLayer(lcBefore, {min: 0, max: 8, palette: dwPal}, 'Land cover ' + labelBefore + ' (DW dry-season mode)', false);
  Map.addLayer(lcAfter, {min: 0, max: 8, palette: dwPal}, 'Land cover ' + labelAfter + ' (DW dry-season mode)');
} else {
  lcAfter = ee.Image(MY_LC_ASSET).select(0).clip(AREA);   // band 0 = the class number 0–6
  labelAfter = '2021 my Prac 04a map';
  HAB_CLASSES = [0];                          // habitat = Tree cover (0); Prac 04a merges shrub with grass, so it is left out
  SHANNON_CLASSES = [0, 1, 2, 3, 4, 5, 6];    // all 7 Prac 04a classes
  Map.addLayer(lcAfter, {min: 0, max: 6, palette: p04Pal}, 'Land cover 2021 (my Prac 04a map)');
}

// Returns a 1/0 image: 1 = habitat, 0 = matrix (the non-habitat surroundings in the patch–corridor–matrix model).
function habitat(lc) {
  var hab = lc.eq(HAB_CLASSES[0]);
  for (var i = 1; i < HAB_CLASSES.length; i++) { hab = hab.or(lc.eq(HAB_CLASSES[i])); }   // client-side loop
  return hab.rename('habitat');
}

// ---------- 3 Landscape heterogeneity: moving-window Shannon diversity ----------
// For each pixel, the share of each class within a RADIUS circle, then H = −Σ p·ln(p).
// H = 0 where one class fills the window; higher H = a more mixed landscape (maximum ln 7 ≈ 1.95 for 7 classes).
// EDIT (optional): window radius.
var RADIUS = 300;   // m
function shannon(lc) {
  var H = ee.Image(0);
  SHANNON_CLASSES.forEach(function(c) {   // client-side loop: adds one term per class to H
    var p = lc.eq(c).reduceNeighborhood({reducer: ee.Reducer.mean(),   // mean of a 1/0 image = proportion of class c
      kernel: ee.Kernel.circle({radius: RADIUS, units: 'meters'})});
    H = H.subtract(p.multiply(p.max(1e-6).log()));   // max(1e-6) avoids log(0); where p = 0 the term is still 0
  });
  return H.rename('shannon');
}

// ---------- 4 Metrics ----------
// metrics() computes all landscape metrics for one land-cover map and returns them with the layers used to make them.
// EPSG:3577 = Australian Albers, an equal-area projection in metres valid for the whole NT;
// atScale(SCALE) sets the pixel size in metres.
var proj = ee.Projection('EPSG:3577').atScale(SCALE);
function metrics(lc, label) {
  var hab = habitat(lc).reproject(proj);   // force the analysis onto the SCALE grid (nearest-neighbour resampling)
  var pixA = ee.Image.pixelArea();   // area of each pixel in m²

  // Patches as vectors (8-neighbour rule)
  // selfMask() hides matrix (0) pixels so only habitat becomes polygons. eightConnected: true joins pixels that touch
  // diagonally into one patch. maxPixels and tileScale give GEE enough room for a large job.
  var patches = hab.selfMask().reduceToVectors({geometry: AREA, crs: proj, geometryType: 'polygon',
    eightConnected: true, maxPixels: 1e10, tileScale: 4});
  // Add patch area (ha) and perimeter (m) to every patch. The 1 is the allowed error in metres for the calculation.
  patches = patches.map(function(f) {
    return f.set({area_ha: f.area(1).divide(1e4), perim_m: f.perimeter(1)});   // m² ÷ 1e4 = ha
  });
  var totalHa = ee.Number(AREA.area(1)).divide(1e4);   // whole landscape (ha)
  var habHa = ee.Number(patches.aggregate_sum('area_ha'));   // total habitat (ha)

  // Edge = habitat pixels with a matrix neighbour; core = habitat further than EDGE_DEPTH from matrix
  // focalMin over a 1-pixel radius is 0 if any neighbour is matrix; .not() flips that to 1 = "touches matrix".
  var edge = hab.and(hab.focalMin({radius: 1, units: 'pixels'}).not());
  // fastDistanceTransform returns SQUARED distance in pixels to the nearest non-zero pixel (here: matrix),
  // searching up to 256 pixels; sqrt() then × SCALE converts it to metres.
  var dist = hab.not().fastDistanceTransform(256).sqrt().multiply(SCALE);   // m to nearest matrix pixel
  var core = hab.and(dist.gt(EDGE_DEPTH));
  // Sum pixel areas inside core habitat. Positional arguments: reducer, geometry, scale, crs, crsTransform (null),
  // bestEffort (false), maxPixels (1e10). 'area' is the band name from pixelArea(); ÷ 1e4 = ha.
  var coreHa = pixA.updateMask(core).reduceRegion(ee.Reducer.sum(), AREA, SCALE, proj, null, false, 1e10).getNumber('area').divide(1e4);
  // Isolation: distance from each matrix pixel to nearest habitat
  // Search radius 512 pixels (about 15 km at 30 m); masked to matrix pixels only.
  var isolation = hab.fastDistanceTransform(512).sqrt().multiply(SCALE).updateMask(hab.not());
  // Shannon diversity map on the SCALE grid, and its mean over the study area.
  var H = shannon(lc.reproject(proj));
  var meanH = H.reduceRegion({reducer: ee.Reducer.mean(), geometry: AREA, crs: proj, scale: SCALE,
    maxPixels: 1e10, tileScale: 4}).get('shannon');

  // The metrics. Units are in each key name: _pct = %, _ha = hectares, _m = metres.
  var stats = ee.Dictionary({
    label: label,
    PLAND_pct: habHa.divide(totalHa).multiply(100),   // percentage of landscape that is habitat
    NP_patches: patches.size(),   // number of patches
    MPS_ha: habHa.divide(patches.size()),   // mean patch size
    // largest patch index: biggest patch as % of landscape
    LPI_pct: ee.Number(patches.aggregate_max('area_ha')).divide(totalHa).multiply(100),
    // Edge density: total patch perimeter per hectare of landscape (includes patch edges cut by the study-area boundary)
    ED_m_per_ha: ee.Number(patches.aggregate_sum('perim_m')).divide(totalHa),
    CORE_pct_of_habitat: coreHa.divide(habHa).multiply(100),   // share of habitat more than EDGE_DEPTH from the matrix
    // mean distance from matrix to habitat
    mean_isolation_m: isolation.reduceRegion(ee.Reducer.mean(), AREA, SCALE, proj, null, false, 1e10).values().get(0),
    mean_Shannon_H: meanH   // mean moving-window Shannon diversity (RADIUS window)
  });
  // a client-side object holding server-side results
  return {stats: stats, patches: patches, edge: edge, core: core, isolation: isolation, hab: hab, H: H};
}

// The same function for both years (Dynamic World) or for your single Prac 04a map.
var mBefore = USE_DW ? metrics(lcBefore, labelBefore) : null;
var mAfter = metrics(lcAfter, labelAfter);
if (USE_DW) print('Landscape metrics ' + labelBefore, mBefore.stats);   // compare the two dictionaries key by key
print('Landscape metrics ' + labelAfter, mAfter.stats);

// Patch size distribution
// Histogram of patch areas for the later map in up to 30 bins. The log vertical axis lets the few large patches
// show next to many tiny ones.
print(ui.Chart.feature.histogram(mAfter.patches, 'area_ha', 30)
  .setOptions({title: 'Patch size distribution ' + labelAfter + ' (ha)', hAxis: {title: 'Patch area (ha)'}, vAxis: {scaleType: 'log'}}));

// ---------- 5 Visualise ----------
// Layers for the later map (and habitat lost since YEAR_BEFORE). Layers with 'false' start off — tick them in Layers.
// selfMask() hides 0 pixels so only the feature of interest is coloured.
var shannonVis = {min: 0, max: 1.5, palette: ['#f7fcfd', '#8c96c6', '#4d004b']};
if (USE_DW) {
  Map.addLayer(mBefore.H, shannonVis, 'Shannon diversity ' + labelBefore + ' (' + RADIUS + ' m window)', false);
}
Map.addLayer(mAfter.H, shannonVis, 'Shannon diversity ' + labelAfter + ' (' + RADIUS + ' m window)', false);
Map.addLayer(mAfter.hab.selfMask(), {palette: '#1b7837'}, 'Habitat ' + labelAfter);
Map.addLayer(mAfter.core.selfMask(), {palette: '#00441b'}, 'Core habitat ' + labelAfter + ' (> ' + EDGE_DEPTH + ' m from edge)', false);
Map.addLayer(mAfter.edge.selfMask(), {palette: '#ff7f00'}, 'Habitat edge ' + labelAfter, false);
Map.addLayer(mAfter.isolation, {min: 0, max: 2000, palette: ['#ffffcc', '#fd8d3c', '#800026']}, 'Distance to nearest habitat (m)', false);
if (USE_DW) {
  var lost = mBefore.hab.and(mAfter.hab.not()).selfMask();   // habitat in YEAR_BEFORE but not in YEAR_AFTER
  Map.addLayer(lost, {palette: 'red'}, 'Habitat lost ' + labelBefore + '→' + labelAfter);
}
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)

// ---------- 6 Export ----------
// Two tasks to start in the Tasks tab, both to the GEE_NT folder in Google Drive:
// a CSV (the default format) with one row of metrics per map, and a shapefile of the later map's patches
// with area and perimeter.
var SOURCE_TAG = USE_DW ? 'DW' : 'myPrac04map';
var statRows = USE_DW ? [ee.Feature(null, mBefore.stats), ee.Feature(null, mAfter.stats)] : [ee.Feature(null, mAfter.stats)];
Export.table.toDrive({collection: ee.FeatureCollection(statRows),
  description: 'Prac04b_landscape_metrics_' + SOURCE_TAG + '_' + RUN_TAG, folder: 'GEE_NT'});
Export.table.toDrive({collection: mAfter.patches, description: 'Prac04b_patches_' + SOURCE_TAG + '_' + RUN_TAG,
  folder: 'GEE_NT', fileFormat: 'SHP'});

// Q: How did PLAND, NP, MPS, LPI, ED and core area change from 2017 to 2024? Is this fragmentation, habitat loss, or both?
// Q: Re-run with SCALE = 10 and 90. Which metrics are most scale-sensitive? Relate this to grain and extent.
// Q: Why does EDGE_DEPTH matter for a species such as a hollow-dependent woodland bird?
// EXT: Add two more metrics in the Code Editor — perimeter–area ratio per patch and an area-weighted shape index
//      (perimeter / (2·√(π·area))) — and interpret them for habitat edge effects.
// EXT: Dynamic World is probabilistic. Use the 'trees' probability band with thresholds 0.4/0.5/0.6 and quantify how much the metrics depend on classification choices.
// EXT: Write a 300-word briefing for an NT land-clearing assessment officer explaining which metrics they should report, and why.
```

</details>

<details>
<summary><strong>prac04c_area_adjusted_accuracy.js</strong> (326 lines)</summary>

```javascript
/**** Prac 04c — Area-adjusted accuracy and area estimates from a stratified random sample (Olofsson et al. 2014)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Inputs: STUDENT_NUMBER, MAP_SOURCE and MAP_ASSET (a map you exported earlier), then SAMPLE_ASSET and MY_REF_LABELS.
 * Method: your map → strata (one per map class) → stratified random sample of points → you label each point from
 *         imagery, without seeing the map → error matrix → area-weighted accuracy and area estimates with 95 % CIs.
 * Used three times, always on your tile:
 *   MAP_SOURCE = 'landcover'  Prac 04, Activity 4.3: your Prac 04a Random Forest map (asset prac04_landcover_mytile).
 *   MAP_SOURCE = 'change'     Prac 05, Activity 5.1 step 8: your Prac 05a change map (asset prac05a_change_mytile).
 *   MAP_SOURCE = 'clearing'   Prac 06, Part D step 2: your Prac 06 clearing patches (asset Prac06_clearing_patches_mytile).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how accurate is my map, and how much area does each class REALLY cover, with what uncertainty?
 *   Counting pixels of a map gives its MAPPED area, which is biased whenever the map has errors. Good practice
 *   (Olofsson et al. 2014) is to check a probability sample of points against better reference information, and to
 *   estimate areas and accuracies from that sample, weighting each map class by its share of the area.
 *   Here the reference information is YOUR reading of the imagery at each point (Sentinel-2 or Landsat composites and
 *   the high-resolution basemap). That is better than the map, but it is not field data: say so when you report.
 *
 * HOW TO USE IT (three runs; the prac page has the full steps):
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER. Set MAP_SOURCE and paste the ID of that map's
 *       asset into MAP_ASSET (Assets tab → click the asset → copy its ID). Click Run.
 *       The script draws your sample. In the Tasks tab, run Prac04c_sample_<MAP_SOURCE>_mytile (an Earth Engine asset).
 *   (2) When the task has finished, paste the sample's asset ID into SAMPLE_ASSET and click Run. A labelling panel
 *       opens on the map. For each point choose the class you see INSIDE the small square (one map pixel). Keep the
 *       layer 'Map being checked' OFF while you label, so the map does not influence you.
 *   (3) Click 'Print my labels' (you can stop and resume: the panel starts at the first point without a label).
 *       Copy the printed line into the script in place of the MY_REF_LABELS line in section 0, and click Run.
 *       When every point has a label, the Console prints the results.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: reference imagery for the source; 'Map being checked' (off); the current point's square.
 *   Console: mapped area per class; points per class; then (after labelling) the error matrix of point counts,
 *   the area-weighted overall accuracy, user's and producer's accuracy and the estimated area of each class,
 *   each with a 95 % confidence interval.
 *
 * DATA:
 *   Your own exported map assets (Prac 04a, Prac 05a or Prac 06), on your tile.
 *   COPERNICUS/S2_SR_HARMONIZED + GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Sentinel-2 dry-season composites for
 *     reference (landcover: May–Sep 2021; clearing: Jun–Sep of the years before and after your clearing period).
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 dry-season composites for reference (change:
 *     May–Oct of YEAR_A and YEAR_B, as in Prac 05a).
 *
 * LINKS:
 *   Prac pages: pracs/prac04-land-cover-mapping-and-landscape-metrics.md (Activity 4.3), Prac 05 (Activity 5.1 step 8),
 *   Prac 06 (Part D step 2). Assessment: the accuracy and areas of your land cover map (topic B, AT4 part 1), your
 *   change map (topic C) and your clearing (AT4 part 2, clearing).
 *
 * KEY GEE IDEAS:
 *   - stratifiedSample with classValues/classPoints sets the number of points per map class (the strata).
 *   - evaluate() brings a small result to your browser, where plain JavaScript does the arithmetic.
 *   - ui.Panel, ui.Button and ui.Map.Layer.setEeObject build a simple labelling tool.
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

// ---------- 0 Settings ----------
// Which map you are checking (always on your tile, MY_TILE):
//   'landcover' = Prac 04 Activity 4.3; 'change' = Prac 05 Activity 5.1 step 8; 'clearing' = Prac 06 Part D step 2.
var MAP_SOURCE = 'landcover';   // <-- EDIT: 'landcover', 'change' or 'clearing'
// The asset of that map (Assets tab → click it → copy the ID). Asset names: prac04_landcover_mytile (Prac 04a),
// prac05a_change_mytile (Prac 05a), Prac06_clearing_patches_mytile (Prac 06).
var MAP_ASSET = 'projects/YOUR_PROJECT/assets/prac04_landcover_mytile';   // <-- EDIT
// Step 2: the ID of the sample asset made in step 1 (leave '' for step 1).
var SAMPLE_ASSET = '';   // <-- EDIT in step 2
// Step 3: your reference labels, copied from the line the labelling panel prints. Leave [] until then.
var MY_REF_LABELS = [];   // <-- EDIT in step 3 (paste the whole printed line in place of this one)
// Points per map class (stratum). These defaults keep the labelling to about an hour (land cover) or 40 minutes
// (change, clearing), but they are BELOW the recommended minimum: Olofsson et al. (2014) recommend 50–100 points for
// each rare class (such as change) and more, in proportion to area, for common classes. Report the numbers you used.
var N_PER_CLASS = 20;    // 'landcover': points in each mapped class
var N_CHANGED = 25;      // 'change' and 'clearing': points in the changed / cleared class
var N_UNCHANGED = 50;    // ... and in the unchanged / not cleared class (most of the tile, so it needs more points)

var AREA = MY_TILE;
var SOURCES = {
  landcover: {names: ['Tree cover', 'Shrub/grass', 'Cropland', 'Built-up', 'Bare', 'Water', 'Mangrove'], scale: 10,
              question: 'What covered the ground inside the square in 2021?'},
  change:    {names: ['No change', 'Change'], scale: 30,
              question: 'Did the land cover inside the square change between ' + MY_CHANGE_YEAR_A + ' and ' + MY_CHANGE_YEAR_B + '?'},
  clearing:  {names: ['Not cleared', 'Cleared'], scale: 10,
              question: 'Was woody vegetation inside the square cleared between ' + MY_CLEARING_START + ' and ' + (MY_CLEARING_START + 4) + '?'}
};
var SRC = SOURCES[MAP_SOURCE];
var READY = SRC !== undefined && MAP_ASSET.indexOf('YOUR_PROJECT') === -1;
if (SRC === undefined) print("⚠ MAP_SOURCE must be 'landcover', 'change' or 'clearing'.");
else if (!READY) print('⚠ Paste the ID of your ' + MAP_SOURCE + ' map asset into MAP_ASSET (it still contains YOUR_PROJECT).');
if (READY) runCheck();

function runCheck() {
  var K = SRC.names.length;
  var IDX = []; for (var c = 0; c < K; c++) IDX.push(c);
  print('Running on', MY_TILE_ID);
  print('Map being checked (MAP_SOURCE, MAP_ASSET)', MAP_SOURCE, MAP_ASSET);
  Map.centerObject(AREA, 12);
  Map.setOptions('SATELLITE');   // high-resolution basemap for interpretation (its date is unknown: compare with the composites)

  // ---------- 1 The map and its strata ----------
  // Strata = map classes. For clearing, the patches are painted 1 (cleared) on a 0 (not cleared) background.
  var map = MAP_SOURCE === 'clearing'
    ? ee.Image(0).paint(ee.FeatureCollection(MAP_ASSET), 1).rename('stratum').toByte()
    : ee.Image(MAP_ASSET).select(0).rename('stratum').toByte();
  map = map.clip(AREA);
  // Mapped area (ha) of each class, at the map's own pixel size.
  var areaGroups = ee.Image.pixelArea().divide(1e4).addBands(map).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'stratum'}),
    geometry: AREA, scale: SRC.scale, crs: 'EPSG:3577', maxPixels: 1e10, tileScale: 4}).get('groups');
  print('1: Mapped area (ha) per map class (stratum: sum)', areaGroups);

  // ---------- 2 Reference imagery (what you label from) ----------
  var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
  function s2(start, end) {   // as in Prac 04a: Cloud Score+ cs_cdf ≥ 0.6, median, reflectance 0–1
    return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA).filterDate(start, end)
      .linkCollection(csPlus, ['cs_cdf'])
      .map(function(img) { return img.updateMask(img.select('cs_cdf').gte(0.6)).select(['B2', 'B3', 'B4', 'B8']).divide(10000); })
      .median().clip(AREA);
  }
  function landsat(year) {   // as in Prac 05a: QA_PIXEL bits 1, 3, 4 masked, May–Oct median
    return ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
      .filterBounds(AREA).filterDate(year + '-05-01', year + '-11-01')
      .map(function(img) {
        var qa = img.select('QA_PIXEL');
        var m = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
        return img.select(['SR_B4', 'SR_B3', 'SR_B2', 'SR_B5'], ['red', 'green', 'blue', 'nir']).multiply(0.0000275).add(-0.2).updateMask(m);
      }).median().clip(AREA);
  }
  var TC = {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.2}, FC = {bands: ['B8', 'B4', 'B3'], min: 0, max: 0.4};
  if (MAP_SOURCE === 'landcover') {
    var d21 = s2('2021-05-01', '2021-10-01');
    Map.addLayer(d21, FC, 'Ref: Sentinel-2 May–Sep 2021, false colour (NIR-R-G)', false);
    Map.addLayer(d21, TC, 'Ref: Sentinel-2 May–Sep 2021, true colour');
  } else if (MAP_SOURCE === 'change') {
    var LTC = {bands: ['red', 'green', 'blue'], min: 0, max: 0.2};
    Map.addLayer(landsat(MY_CHANGE_YEAR_A), LTC, 'Ref: Landsat May–Oct ' + MY_CHANGE_YEAR_A + ' (YEAR_A)');
    Map.addLayer(landsat(MY_CHANGE_YEAR_B), LTC, 'Ref: Landsat May–Oct ' + MY_CHANGE_YEAR_B + ' (YEAR_B)', false);
  } else {
    var y0 = MY_CLEARING_START - 1, y1 = MY_CLEARING_START + 5;   // the years before and after your clearing period
    Map.addLayer(s2(y0 + '-06-01', y0 + '-10-01'), TC, 'Ref: Sentinel-2 Jun–Sep ' + y0 + ' (before)');
    Map.addLayer(s2(y1 + '-06-01', y1 + '-10-01'), TC, 'Ref: Sentinel-2 Jun–Sep ' + y1 + ' (after)', false);
  }
  Map.addLayer(map, {min: 0, max: K - 1, palette: K === 2 ? ['#cccccc', '#d7191c']
    : ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75']},
    'Map being checked (keep OFF while labelling)', false);
  Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'red', fillColor: '00000000'}), {}, 'My tile');

  // ---------- 3 Step 1: draw the stratified random sample ----------
  if (SAMPLE_ASSET === '') {
    var pts = K === 2 ? [N_UNCHANGED, N_CHANGED] : IDX.map(function() { return N_PER_CLASS; });
    // seed = your student number, so your sample is your own and repeatable.
    var sample = map.stratifiedSample({numPoints: pts[0], classBand: 'stratum', classValues: IDX, classPoints: pts,
      region: AREA, scale: SRC.scale, projection: 'EPSG:3577', seed: STUDENT_NUMBER, geometries: true, tileScale: 4})
      .randomColumn('order', 7).sort('order');   // shuffled, so the labelling order does not follow the map classes
    var list = sample.toList(1000);
    sample = ee.FeatureCollection(ee.List.sequence(0, list.size().subtract(1)).map(function(i) {
      return ee.Feature(list.get(i)).set('pid', i).select(['stratum', 'pid']);
    }));
    print('3: Points per map class (stratum: count). A class with fewer points than asked is smaller than that many pixels',
          sample.aggregate_histogram('stratum'));
    Map.addLayer(sample, {color: 'yellow'}, '3: Sample points (off while labelling)', false);
    Export.table.toAsset({collection: sample, description: 'Prac04c_sample_' + MAP_SOURCE + '_mytile',
      assetId: 'prac04c_sample_' + MAP_SOURCE});
    print('3: Next: Tasks tab → RUN Prac04c_sample_' + MAP_SOURCE + '_mytile. When it has finished, paste its ID into SAMPLE_ASSET and Run.');
    return;
  }

  // ---------- 4 Step 2: label the points (labelling panel) ----------
  var sampleFC = ee.FeatureCollection(SAMPLE_ASSET).sort('pid');
  var square = Map.addLayer(ee.FeatureCollection([]), {color: 'cyan'}, 'Current point (label what is inside the square)');
  sampleFC.evaluate(function(fc) {
    var feats = fc.features, N = feats.length;
    var labels = MY_REF_LABELS.slice(0, N);
    while (labels.length < N) labels.push(null);
    var k = labels.indexOf(null); if (k < 0) k = 0;
    var panel = ui.Panel({style: {position: 'top-left', width: '290px', padding: '6px'}});
    var head = ui.Label('', {fontWeight: 'bold'}), status = ui.Label('');
    function done() { return labels.filter(function(x) { return x !== null; }).length; }
    function show() {
      var c = feats[k].geometry.coordinates;
      Map.setCenter(c[0], c[1], SRC.scale > 10 ? 16 : 17);
      // a square the size of one map pixel, centred on the point
      square.setEeObject(ee.FeatureCollection([ee.Feature(ee.Geometry.Point(c).buffer(SRC.scale / 2, 1, 'EPSG:3577').bounds(1, 'EPSG:3577'))]));
      var cur = labels[k] === null ? 'not labelled' : (labels[k] < 0 ? "can't tell" : SRC.names[labels[k]]);
      head.setValue('Point ' + (k + 1) + ' of ' + N + ' (pid ' + feats[k].properties.pid + '): ' + cur);
      status.setValue('Labelled: ' + done() + ' of ' + N);
    }
    function setLabel(v) { labels[k] = v; if (k < N - 1) k += 1; show(); }
    panel.add(ui.Label(SRC.question, {whiteSpace: 'pre-wrap'}));
    panel.add(head);
    SRC.names.forEach(function(nm, i) { panel.add(ui.Button(i + ' ' + nm, function() { setLabel(i); })); });
    panel.add(ui.Button("Can't tell (excluded)", function() { setLabel(-1); }));
    panel.add(ui.Panel([ui.Button('← Back', function() { if (k > 0) k -= 1; show(); }),
                        ui.Button('Next →', function() { if (k < N - 1) k += 1; show(); })], ui.Panel.Layout.flow('horizontal')));
    panel.add(ui.Button('Print my labels', function() {
      print('var MY_REF_LABELS = [' + labels.map(function(x) { return x === null ? 'null' : x; }).join(', ') + '];');
      print('Copy the line above into the script in place of the MY_REF_LABELS line (' + done() + ' of ' + N + ' labelled).');
    }));
    panel.add(status);
    Map.add(panel);
    show();
  });

  // ---------- 5 Step 3: estimates (only when every point has a label) ----------
  var complete = MY_REF_LABELS.length > 0 && MY_REF_LABELS.indexOf(null) === -1;
  if (!complete) { print('5: Results appear when MY_REF_LABELS holds a label for every point.'); return; }
  ee.Dictionary({groups: areaGroups, strata: sampleFC.aggregate_array('stratum')}).evaluate(function(d) {
    if (d.strata.length !== MY_REF_LABELS.length) {
      print('⚠ MY_REF_LABELS has ' + MY_REF_LABELS.length + ' labels but the sample has ' + d.strata.length +
            ' points. Did you paste labels made for another sample?');
      return;
    }
    var areas = IDX.map(function() { return 0; });
    d.groups.forEach(function(g) { if (g.stratum >= 0 && g.stratum < K) areas[g.stratum] = g.sum; });
    var mapCls = [], refCls = [], skipped = 0;
    d.strata.forEach(function(s, i) {
      if (MY_REF_LABELS[i] < 0) skipped += 1; else { mapCls.push(s); refCls.push(MY_REF_LABELS[i]); }
    });
    if (skipped > 0) print("5: Points labelled 'can't tell' and left out: " + skipped + ' (say so; if many, label them again)');
    var R = olofsson(K, areas, mapCls, refCls);
    var r2 = function(x) { return x === null ? '—' : Math.round(x * 100) / 100; };
    var em = [['Map class \\ reference'].concat(SRC.names).concat(['Points'])];
    IDX.forEach(function(i) { em.push([SRC.names[i]].concat(R.nij[i]).concat([R.n[i]])); });
    print(ui.Chart(em, 'Table', {title: '5: Error matrix of sample points: rows = map class, columns = your reference label'}));
    var tab = [['Class', 'Mapped area (ha)', 'Points', "User's acc.", '± 95 % CI', "Producer's acc.", '± 95 % CI',
                'Estimated area (ha)', '± 95 % CI (ha)']];
    R.cls.forEach(function(c) {
      tab.push([SRC.names[c.cls], Math.round(c.mapArea), c.n, r2(c.U), r2(c.U_ci), r2(c.P), r2(c.P_ci),
                Math.round(c.area), Math.round(c.area_ci)]);
    });
    print(ui.Chart(tab, 'Table', {title: '5: Area-adjusted accuracy and area (Olofsson et al. 2014), ' + MAP_SOURCE}));
    print('5: Overall accuracy (area-weighted) and ± 95 % CI', r2(R.OA), r2(R.OA_ci));
    print('5: Sample size note: points per class here are below the 50–100 points per rare class (more for common classes) recommended by Olofsson et al. (2014); report this with your results.');
    R.cls.forEach(function(c) {
      if (c.n < 2) print('⚠ ' + SRC.names[c.cls] + ': fewer than 2 points, so its user\'s accuracy has no confidence interval.');
    });
    if (K === 2) {
      var ch = R.cls[1];
      print('5: ' + SRC.names[1] + ' area (ha): mapped ' + Math.round(ch.mapArea) + '; estimated ' + Math.round(ch.area) +
            ' ± ' + Math.round(ch.area_ci) + ' (95 % CI)');
    }
  });
}

// Olofsson et al. (2014), equations 1–10, in plain JavaScript (it runs in your browser).
// K classes; areas[i] = mapped area of class i; mapCls[k] and refCls[k] = map class and your label of point k.
// p_ij = W_i n_ij / n_i is the estimated share of the tile that is map class i and reference class j.
function olofsson(K, areas, mapCls, refCls) {
  var A = areas.reduce(function(s, a) { return s + a; }, 0);
  var n = [], nij = [], i, j, k;
  for (i = 0; i < K; i++) { n.push(0); nij.push([]); for (j = 0; j < K; j++) nij[i].push(0); }
  for (k = 0; k < mapCls.length; k++) { n[mapCls[k]] += 1; nij[mapCls[k]][refCls[k]] += 1; }
  var W = areas.map(function(a) { return a / A; });   // W_i = share of the tile mapped as class i
  var p = [];
  for (i = 0; i < K; i++) { p.push([]); for (j = 0; j < K; j++) p[i].push(n[i] > 0 ? W[i] * nij[i][j] / n[i] : 0); }
  var pCol = [], OA = 0, vOA = 0, res = [];
  for (j = 0; j < K; j++) { var s = 0; for (i = 0; i < K; i++) s += p[i][j]; pCol.push(s); }
  for (i = 0; i < K; i++) {
    if (n[i] > 1) { var U = nij[i][i] / n[i]; vOA += W[i] * W[i] * U * (1 - U) / (n[i] - 1); }
    OA += p[i][i];
  }
  for (j = 0; j < K; j++) {
    var v = 0;   // variance of the estimated area share of reference class j (eq. 10)
    for (i = 0; i < K; i++) if (n[i] > 1) { var q = nij[i][j] / n[i]; v += W[i] * W[i] * q * (1 - q) / (n[i] - 1); }
    var Uj = n[j] > 0 ? nij[j][j] / n[j] : null;   // user's accuracy (eq. 2)
    var vU = n[j] > 1 ? Uj * (1 - Uj) / (n[j] - 1) : null;
    var Ncol = 0; for (i = 0; i < K; i++) if (n[i] > 0) Ncol += areas[i] * nij[i][j] / n[i];
    var P = pCol[j] > 0 ? p[j][j] / pCol[j] : null, vP = null;   // producer's accuracy (eq. 3) and its variance (eq. 7)
    if (P !== null && n[j] > 1) {
      var t2 = 0;
      for (i = 0; i < K; i++) if (i !== j && n[i] > 1) { var r = nij[i][j] / n[i]; t2 += areas[i] * areas[i] * r * (1 - r) / (n[i] - 1); }
      vP = (areas[j] * areas[j] * (1 - P) * (1 - P) * vU + P * P * t2) / (Ncol * Ncol);
    }
    res.push({cls: j, n: n[j], mapArea: areas[j], U: Uj, U_ci: vU === null ? null : 1.96 * Math.sqrt(vU),
              P: P, P_ci: vP === null ? null : 1.96 * Math.sqrt(vP), area: A * pCol[j], area_ci: 1.96 * A * Math.sqrt(v)});
  }
  return {OA: OA, OA_ci: 1.96 * Math.sqrt(vOA), cls: res, nij: nij, n: n, W: W};
}

// Q: Compare each class's estimated area with its mapped area. Which classes does your map over- or under-estimate,
//    and what does the error matrix say about why (omission or commission)?
// Q: Why is the confidence interval of a rare class so wide, and how would more points change it?
// Q: Your reference labels come from imagery, not the field. Name two ways that could bias the estimates.
// EXT: Choose the points per class with Olofsson et al.'s (2014) sample-size guidance (eq. 13) for a target SE of overall accuracy, and compare the CIs.
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 03](prac03-climate-and-hydrology-drivers-rainfall-anomalies-drought-indices-lst-and-et.md) · [Prac 05 →](prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md)
