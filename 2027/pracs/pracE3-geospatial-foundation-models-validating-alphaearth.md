[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Extension E2](pracE2-urban-sprawl-detection-with-sentinel-1.md)

# Extension E3: Geospatial foundation models: validating AlphaEarth

**When:** Optional extension (not timetabled in 2027; materials stay here for you to work through on your own). · **Script:** [`pracE3_alphaearth_foundation_model.js`](../scripts/pracE3_alphaearth_foundation_model.js) · **ULOs:** 1, 2, 3 

**Also available in:** Python [`pracE3_alphaearth_foundation_model.py`](../alternatives/python/pracE3_alphaearth_foundation_model.py) · R [`pracE3_alphaearth_foundation_model.R`](../alternatives/r/pracE3_alphaearth_foundation_model.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Judge a geospatial foundation model against the methods you now know: spectral classification (Prac 04), change detection (Pracs 05–06), urban SAR mapping (Extension E2) and habitat modelling (Prac 09).

> **Before you start.** Open [`pracE3_alphaearth_foundation_model.js`](../scripts/pracE3_alphaearth_foundation_model.js) in the Code Editor: paste it from this page's [Full scripts](#full-scripts) section (or from `scripts/`) into a new script, then **Save as** in your Owner repository. Set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top (the same number as in `prac00`). Keep a results log (a document or spreadsheet) open for every number you record.

> **Read first (about 15 min).** Before you start, read these summary notes in the *Article review reading list and summary notes* (Learnline, and [reference/article-review-notes.md](../reference/article-review-notes.md)):
>
> - **3.2 Randin et al. (2020)**, remote sensing in species distribution models (process-based predictors)
> - **1.1 Foody (2023)**, *Remote sensing in landscape ecology* (artificial intelligence and specialist knowledge)
>
> **Carry these ideas into the prac:**
>
> - Foody lists artificial intelligence as a future direction, but warns that specialist knowledge does not disappear: someone still has to validate the output.
> - Hand-picked predictors have a clear ecological meaning (Randin et al.); embeddings are efficient but hard to interpret. Judge AlphaEarth on both accuracy and meaning.

## 1. Concept notes

**What is a geospatial foundation model (GeoFM)?** A foundation model is a large model pre-trained on broad data with self-supervision, and adaptable to many downstream tasks (Bommasani et al., 2021). GeoFMs are pre-trained on large volumes of satellite data and learn general-purpose representations of the land surface.

| Model | Inputs | What users get | Access |
| --- | --- | --- | --- |
| AlphaEarth Foundations (Google DeepMind, 2025) | Optical (Sentinel-2, Landsat), SAR (Sentinel-1), lidar (GEDI), climate, elevation and more | Annual 64-dimensional embeddings at 10 m (2017–2024 used here; check the catalogue for newer years) | GEE: `GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL` |
| Prithvi-EO-2.0 (NASA & IBM, 2024) | Multi-temporal Harmonized Landsat Sentinel-2 | Model weights to fine-tune | Hugging Face; conceptual only in this unit |

**Embeddings.** Each 10 m pixel and year has a 64-number, **unit-length** vector (bands A00–A63) that summarises its surface and its seasonal pattern. The axes have no physical meaning, but similar places have similar vectors. Because the vectors are unit length, the dot product is the cosine similarity:

```math
\cos\theta=\mathbf{e}_a\cdot\mathbf{e}_b=\sum_{i=0}^{63}e_{a,i}\,e_{b,i}\qquad (1=\text{identical},\ 0=\text{unrelated})
```

Typical uses are clustering, few-shot classification, similarity search, change detection (low similarity between years) and regression.

**Why validate?** A land manager needs evidence for *their* landscape. NT savannas, floodplains and fire dynamics may be under-represented in training data. Embeddings are also opaque, which raises questions of transparency, reproducibility and accountability when they inform regulatory decisions. Validation means testing against independent references, comparing with a conventional baseline, and checking for failure modes.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Representation | AlphaEarth annual embeddings (64 dimensions, 10 m) | One learned summary of many sensors per pixel and year | Raw Sentinel-2 bands and indices | Brown et al. (2025) |
| Unsupervised structure | k-means clustering | Shows what the embedding separates without any labels | Other clusterers (e.g. cascade k-means) | Lloyd (1982) |
| Few labels | k-nearest-neighbour classifier on embeddings vs Random Forest on Sentinel-2 | Tests the claim that embeddings work with very few labels, against a standard baseline | Many-label supervised classification | Cover & Hart (1967); Breiman (2001) |
| Similarity and change | Dot product of unit-length embeddings (cosine similarity) | Similar places point the same way; a low value between years flags change | Spectral distance | Brown et al. (2025) |
| Validation | Accuracy against WorldCover, Dynamic World and your own points | An embedding map is only useful if checked against independent references | Visual inspection only | Olofsson et al. (2014); Zanaga et al. (2022); Brown et al. (2022) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

**Settings.** In the `RUN ON` section, `USE_MY_TILE = false` runs the teaching example (a rectangle over Darwin–Palmerston–Howard Springs) with `TEACH_YEAR_A = 2018` and `TEACH_YEAR_B = 2024`; `true` runs on your 20 km Daly tile with your AlphaEarth years (`MY_ALPHA_PAIR`). `YEAR_A` is the earlier year and `YEAR_B` the later one; the embeddings, the Sentinel-2 baseline (section 4, `YEAR_B`, which must be 2019–2024; all AlphaEarth year pairs satisfy this) and the change map follow these years.

**Known limitation.** The labels and the cluster check use ESA WorldCover v200, which is a single 2021 map. It is used whatever `YEAR_A` and `YEAR_B` are, so where land cover changed between 2021 and `YEAR_B` the reference itself is out of date. Say so when you report accuracies.

**Activity E3.1 – Validate AlphaEarth in the teaching example.**

Map and Console labels start with the step number below (`1:` … `5:`), and each script section names its step.

1. **Run and explore.** Leave `USE_MY_TILE = false` and click **Run** (the learning curve trains 10 classifiers: allow a minute or two). Read `Running on` (`teaching example: Darwin–Palmerston–Howard Springs`) and `Years: YEAR_A (baseline), YEAR_B (later)` (2018, 2024). Turn on `1: Embedding 2024 (3 axes as RGB)`. With the **Inspector**, click a mangrove, the Darwin CBD and savanna, and compare a few of the 64 values. Record what you see.
   - Check: `Embedding bands` lists 64 names, `A00` to `A63`.
2. **Cluster.** Turn on `2: k-means clusters (K=8)`. Open `2: Cluster × WorldCover class counts` and read it with `2: WorldCover class key (code: name)` beside it (each cluster shows how many sample pixels fell in each WorldCover code). Record which WorldCover classes each cluster mostly matches, and which classes split or merge.
   - Check: the clusters are numbered 0–7 (K = 8), and the WorldCover codes in the table all appear in the key.
3. **Few-shot classification** (training with only a few labels per class). Read `3: Sentinel-2 scenes in the May–Sep 2024 composite (must be > 0)` (record it), then the chart `3: Overall accuracy vs number of training labels per class`. Record the accuracies of `embeddings_kNN` (embeddings + k-nearest-neighbour) and `s2_RF` (Sentinel-2 + Random Forest) at 5, 10, 25, 50 and 100 labels per class. Turn on `3: Few-shot map (25 labels/class, embeddings)`.
   - Check: the scene count is above 0 (if it is 0 the Sentinel-2 baseline is empty and `s2_RF` is not valid); every accuracy is between 0 and 1.
4. **Similarity search.** Edit `refPoint` (section `5 Similarity search (activity step 4)`) to a feature of interest, e.g. a mango orchard, a solar farm or a mangrove stand: find it on the satellite basemap, click it with the Inspector, and copy its longitude and latitude into `ee.Geometry.Point([longitude, latitude])`. Click **Run** and turn on `4: Similarity to reference point`, `4: Pixels with similarity > 0.9` and `4: Reference point`. Record what it finds and what it misses; try a threshold other than 0.9.
   - Check: pixels at the reference point itself are bright (close to 1) in `4: Similarity to reference point`, because the reference vector is the average of those pixels (rescaled to unit length, so the value is a true cosine similarity).
5. **Change detection.** Turn on `5: Embedding similarity 2018 vs 2024` and `5: Changed (dot < 0.7)`. Read `5: New built-up 2018→2024 (DW), ha, split by embedding change flag (1 = detected)` and `5: AREA (ha)`. Open `groups`: record the `sum` (ha) of the group with `embedding_changed` = 1 (new built-up land the embedding detected) and of the group with `embedding_changed` = 0 (missed), and the fraction detected = detected ÷ (detected + missed). The comparison is with Dynamic World new built-up land only.
   - Check: detected + missed is smaller than `5: AREA (ha)`.
6. Start `PracE3_learning_curve_example` and `PracE3_embedding_change_example` in the **Tasks** tab if you want the files.

**Activity E3.2 – Validate against your own points (the group poster is an optional group exercise, not scheduled in 2027).** The accuracies in Activity E3.1 step 3 are measured against WorldCover, the same map the training labels came from. Your group checks the few-shot map against points you digitise yourselves.

1. On the satellite basemap, hover over **Geometry Imports** (top left of the map) and click **+ new layer**. Choose the point tool (the placemark icon) and click about 20 points of one class inside the red `AREA outline`, on places where you are confident of the land cover.
2. Click the settings (gear) icon next to the layer. Import it as a **FeatureCollection** (properties can only be added to a Feature or FeatureCollection import), add a property in the same dialog named `class` and give it the class number as a number: 0 trees/mangrove, 1 grass/shrub/wetland, 2 cropland, 3 built, 4 bare, 5 water. Rename the layer, e.g. `pts_trees`, and click **OK**.
3. Repeat steps 1–2 for each class present (`pts_grass`, `pts_crop`, `pts_built`, `pts_bare`, `pts_water`). Skip a class that does not occur in the area.
4. In section `4b Validation against YOUR OWN points (group poster / EXT; optional)` set `USE_MY_POINTS = true` and list your layers, e.g. `var MY_POINT_LAYERS = [pts_trees, pts_grass, pts_crop, pts_built, pts_bare, pts_water];`. Click **Run**.
5. Record `4b: Your validation points per class`, `4b: Error matrix vs your points (rows = your class, columns = map class, 0–5)`, `4b: Overall accuracy vs your points (0–1)` and `4b: For comparison, overall accuracy vs WorldCover test set, 25 labels/class (0–1)`. Explain any difference between the two accuracies in your results log (or on the optional group poster), and report both accuracy and interpretability.
   - Check: `4b: Your validation points per class` shows about 20 per class; `4b: Points with a map value (points outside AREA or on masked pixels are dropped)` equals the total number of points you drew, unless some are outside `AREA outline`; the error matrix entries add up to that number.
   - If you see `USE_MY_POINTS is true but MY_POINT_LAYERS is empty`, add your layer names to `MY_POINT_LAYERS`. The script runs normally with `USE_MY_POINTS = false`.

**Activity E3.3 – Your tile.**

1. Set `USE_MY_TILE = true` and click **Run**. Check that `Running on` shows your tile ID (the same as in prac00) and that `Years: YEAR_A (baseline), YEAR_B (later)` shows your AlphaEarth years (the same as in prac00).
2. Repeat step 2 (clusters, with the class key) and step 5 (change detection) of Activity E3.1 for your tile, and record every number. The layer and Console names now contain your years.
   - Check: `5: AREA (ha)` is about 40,000 ha (a 20 km tile is 400 km²), and `3: Sentinel-2 scenes in the May–Sep … composite (must be > 0)` is above 0.
   - In a 20 km tile some classes may be rare or absent, so the learning curve can be based on few test points per class.
3. Compare the change map with your Prac 05 transition matrix or Prac 06 clearing patches, and note where they agree and disagree. The exports are now `PracE3_learning_curve_mytile` and `PracE3_embedding_change_mytile`.

> **Reading link (notes 3.2 and 1.1).** The few-shot and similarity steps (Activity E3.1, steps 3–4) test what Foody calls the promise of artificial intelligence. The learning curves show how accurate the embeddings are; Randin et al.'s process-based predictors remind you to ask what an embedding axis means.

**Key code** (copied from [`pracE3_alphaearth_foundation_model.js`](../scripts/pracE3_alphaearth_foundation_model.js), sections `RUN ON`, `2 Data (activity step 1: explore)` and `6 Change detection: dot product between years (activity step 5)`; run the full script for the complete workflow):

```javascript
var YEAR_A = USE_MY_TILE ? MY_ALPHA_PAIR[0] : TEACH_YEAR_A;
var YEAR_B = USE_MY_TILE ? MY_ALPHA_PAIR[1] : TEACH_YEAR_B;
// ...
var e = embYear(YEAR_B);    // section 2: the later year's embeddings
// ...
var eA = embYear(YEAR_A);
var change = eA.multiply(e).reduce('sum').rename('dot_' + YEAR_A + '_' + YEAR_B);   // 1 = unchanged, low = changed
```

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for optional extra evidence in your AT4 oral.

**Core**

1. What is an embedding? Why can't you interpret band A12 the way you interpret NIR?
2. At 5–10 labels per class, which approach wins? At 100? Why?
3. What fraction of new built-up land does the embedding change map detect? What else does it flag (fire, clearing, a wet or dry year)?
4. Name two risks of using a GeoFM trained mostly outside Australia for NT decisions.
5. Discussion (a use case raised by a 2026 student): invasive grasses such as olive hymenachne and para grass spread across NT floodplains, and managers most want to find small outlying patches early. How could AlphaEarth embeddings and k-means clustering (step 2) help find candidate patches without labels, and what field or image evidence would you need before a ranger acted on them?

**Extension (ENV506)**

1. Re-validate the few-shot map with independent points (Activity E3.2), and explain the difference from the WorldCover-based estimate.
2. In your Daly tile, compute omission and commission errors of embedding change against your Prac 06 clearing patches.
3. Write a 300-word position statement on when an NT regulator should accept embedding-based evidence.

## 4. Link to summative assessment

- **Optional extension:** not required for any task. You may use AlphaEarth embeddings as extra evidence in your AT4 oral, tested against your land cover map.

## 5. Reading

- Bommasani, R., et al. (2021). On the opportunities and risks of foundation models. *arXiv:2108.07258*. https://arxiv.org/abs/2108.07258
- Breiman, L. (2001). Random forests. *Machine Learning, 45*(1), 5–32. https://doi.org/10.1023/A:1010933404324
- Brown, C. F., Brumby, S. P., Guzder-Williams, B., et al. (2022). Dynamic World, near real-time global 10 m land use land cover mapping. *Scientific Data, 9*, 251. https://doi.org/10.1038/s41597-022-01307-4
- Brown, C. F., Kazmierski, M. R., Pasquarella, V. J., et al. (2025). AlphaEarth Foundations: An embedding field model for accurate and efficient global mapping from sparse label data. *arXiv:2507.22291*. https://doi.org/10.48550/arXiv.2507.22291
- Cover, T., & Hart, P. (1967). Nearest neighbor pattern classification. *IEEE Transactions on Information Theory, 13*(1), 21–27. https://doi.org/10.1109/TIT.1967.1053964
- Foody, G. M. (2023). Remote sensing in landscape ecology. *Landscape Ecology, 38*(11), 2711–2716. https://doi.org/10.1007/s10980-023-01753-4 (article review notes)
- Google Earth Engine (2025). *Introduction to the Satellite Embedding dataset* (tutorial). https://developers.google.com/earth-engine/tutorials/community/satellite-embedding-01-introduction
- Jakubik, J., et al. (2023). Foundation models for generalist geospatial artificial intelligence. *arXiv:2310.18660*. https://arxiv.org/abs/2310.18660
- Lloyd, S. (1982). Least squares quantization in PCM. *IEEE Transactions on Information Theory, 28*(2), 129–137. https://doi.org/10.1109/TIT.1982.1056489
- Olofsson, P., Foody, G. M., Herold, M., Stehman, S. V., Woodcock, C. E., & Wulder, M. A. (2014). Good practices for estimating area and assessing accuracy of land change. *Remote Sensing of Environment, 148*, 42–57. https://doi.org/10.1016/j.rse.2014.02.015
- Randin, C. F., et al. (2020). Monitoring biodiversity in the Anthropocene using remote sensing in species distribution models. *Remote Sensing of Environment, 239*, 111626. https://doi.org/10.1016/j.rse.2019.111626 (article review notes)
- Szwarcman, D., et al. (2024). Prithvi-EO-2.0: A versatile multi-temporal foundation model for Earth observation applications. *arXiv:2412.02732*. https://arxiv.org/abs/2412.02732
- Zanaga, D., Van De Kerchove, R., Daems, D., et al. (2022). *ESA WorldCover 10 m 2021 v200*. Zenodo. https://doi.org/10.5281/zenodo.7254221

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>pracE3_alphaearth_foundation_model.js</strong> (311 lines)</summary>

```javascript
/**** Extension E3 — Validating a geospatial foundation model: AlphaEarth satellite embeddings (NT)
 * Dataset: GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL — 64-band (A00–A63) unit-length embeddings, 10 m, annual 2017–2024,
 * produced by the AlphaEarth Foundations model from optical, SAR, lidar, climate and other inputs
 * (Brown et al. 2025, arXiv:2507.22291).
 * Steps of Activity E3.1: (1) explore, (2) unsupervised clustering, (3) few-shot classification vs spectral baseline,
 * (4) similarity search, (5) change detection — each VALIDATED against independent references.
 * Run entirely in the GEE Code Editor.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: are AlphaEarth embeddings useful and trustworthy for mapping the Darwin–Palmerston–Howard Springs area?
 *   Each pixel has a 64-number "summary" (embedding) of what the model learned about it in a year. The script clusters
 *   them, classifies land cover from very few labels (vs a Sentinel-2 baseline), finds pixels similar to a reference
 *   point, and detects change YEAR_A→YEAR_B — checking each result against WorldCover or Dynamic World, and
 *   (optionally) against points you digitise yourself.
 *   Map layer and Console labels start with the activity step they belong to (1–5); each section banner names its step.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) EDIT lines: USE_MY_TILE (RUN ON section: false = teaching example, true = your tile and your AlphaEarth years),
 *       TEACH_YEAR_A / TEACH_YEAR_B (teaching years, optional), refPoint (section 5, optional), and USE_MY_POINTS +
 *       MY_POINT_LAYERS (section 4b, your own validation points, optional).
 *   (3) Click Run. The learning curve trains 10 classifiers, so allow a minute or two.
 *   (4) Read the Console (band names, cluster × WorldCover table and its class key, Sentinel-2 scene count,
 *       learning-curve chart, change table), turn layers on/off in the Map's Layers list, and start the two exports
 *       in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map: AREA outline; embedding as RGB (1); k-means clusters (2, off); few-shot land-cover map (3, off); similarity
 *   to the reference point, pixels > 0.9 and the point itself (4, off); embedding similarity YEAR_A vs YEAR_B and
 *   changed pixels (5).
 *   Console: run settings and years; the 64 band names; cluster × WorldCover counts and the WorldCover class key;
 *   the Sentinel-2 scene count; a chart of overall accuracy vs labels per class for embeddings + kNN and
 *   Sentinel-2 + RF; (with USE_MY_POINTS) error matrix and accuracy against your own points; new built-up area (ha)
 *   split by whether the embedding flagged change.
 *
 * DATA:
 *   - GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL — AlphaEarth embeddings, 64 bands, 10 m, annual 2017–2024 (YEAR_A and YEAR_B used).
 *   - ESA/WorldCover/v200 — ESA WorldCover land cover, 10 m, 2021 only (labels and cluster check, whatever the years).
 *   - COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m, May–Sep of YEAR_B (spectral baseline).
 *   - GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ clear-sky score (cs_cdf) for Sentinel-2.
 *   - GOOGLE/DYNAMICWORLD/V1 — Dynamic World 'built' probability, 10 m, May–Oct of YEAR_A and YEAR_B (change check).
 *
 * LINKS: pracs/pracE3-geospatial-foundation-models-validating-alphaearth.md
 *   Feeds Extension E3 (optional extension; extra evidence for AT4).
 *
 * KEY GEE IDEAS:
 *   - Image band maths across all 64 bands (multiply then reduce('sum') = dot product per pixel).
 *   - Unsupervised (ee.Clusterer) vs supervised (ee.Classifier) learning; stratifiedSample for balanced labels.
 *   - errorMatrix and accuracy for validation; grouped reducers for cross-tabulation.
 *   - Server-side lists and map() to build a learning curve as a FeatureCollection.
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
// Teaching example: a rectangle around Darwin's urban area and rural fringe (Darwin–Palmerston–Howard Springs).
var TEACHING_AREA = ee.Geometry.Rectangle([130.80, -12.75, 131.30, -12.35]);
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Darwin–Palmerston–Howard Springs');
// Years. YEAR_A = the earlier (baseline) year, YEAR_B = the later year (embeddings, Sentinel-2 baseline, change).
// Teaching example: 2018 and 2024 (EDIT if you like). Your tile: your AlphaEarth years MY_ALPHA_PAIR (MY ALLOCATION).
// Allowed ranges: embeddings exist for 2017–2024. YEAR_B must be 2019–2024, because the Sentinel-2 composite
// (section 4) uses YEAR_B and Earth Engine's Sentinel-2 surface reflectance is not yet global for 2017–2018.
// YEAR_A must be earlier than YEAR_B.
var TEACH_YEAR_A = 2018;   // EDIT if you like: 2017–2023
var TEACH_YEAR_B = 2024;   // EDIT if you like: 2019–2024
var YEAR_A = USE_MY_TILE ? MY_ALPHA_PAIR[0] : TEACH_YEAR_A;
var YEAR_B = USE_MY_TILE ? MY_ALPHA_PAIR[1] : TEACH_YEAR_B;
print('Years: YEAR_A (baseline), YEAR_B (later)', YEAR_A, YEAR_B);
if (YEAR_A >= YEAR_B) {
  print('⚠ YEAR_A must be earlier than YEAR_B, or the change in section 6 runs backwards. Fix TEACH_YEAR_A / TEACH_YEAR_B.');
}
if (YEAR_B < 2019 || YEAR_B > 2024 || YEAR_A < 2017) {
  print('⚠ Years outside the allowed ranges: YEAR_A 2017–2023, YEAR_B 2019–2024. Results may be empty.');
}

// ---------- 1 Study area ----------
Map.centerObject(AREA, USE_MY_TILE ? 12 : 11);
Map.addLayer(ee.FeatureCollection(AREA).style({color: 'red', fillColor: '00000000', width: 2}), {}, 'AREA outline');

// ---------- 2 Data (activity step 1: explore) ----------
// Step 1 (explore): load one year of embeddings. The collection is stored as tiles, one per area per year.
var emb = ee.ImageCollection('GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL');
// embYear(): all tiles for year y (1 Jan to 1 Jan next year; end date exclusive) over AREA, joined by mosaic().
function embYear(y) {
  return emb.filterDate(ee.Date.fromYMD(y, 1, 1), ee.Date.fromYMD(y + 1, 1, 1)).filterBounds(AREA).mosaic().clip(AREA);
}
var e = embYear(YEAR_B);    // section 2: the later year's embeddings
var bands = e.bandNames();   // A00 … A63
print('Embedding bands', bands);
// Three of the 64 axes shown as red, green, blue. Values range about −1 to 1; ±0.3 is a display stretch.
Map.addLayer(e, {bands: ['A01', 'A16', 'A09'], min: -0.3, max: 0.3}, '1: Embedding ' + YEAR_B + ' (3 axes as RGB)');
// Q: The axes have no physical meaning (unlike bands). What does colour similarity mean here?

// ---------- 3 Unsupervised clustering (activity step 2) ----------
// Step 2: group pixels with similar embeddings into K clusters WITHOUT any labels (k-means), then check
// what the clusters correspond to in an independent land-cover map.
var K = 8;   // number of clusters — a starting value, test others
// sample(): 5,000 random pixels at 10 m (seed 1 = repeatable) to train the clusterer.
var training = e.sample({region: AREA, scale: 10, numPixels: 5000, seed: 1});
var clusterer = ee.Clusterer.wekaKMeans(K).train(training);
var clusters = e.cluster(clusterer);   // band 'cluster' with values 0 … K−1 (cluster numbers are labels, not ranks)
Map.addLayer(clusters.randomVisualizer(), {}, '2: k-means clusters (K=' + K + ')', false);   // random colour per cluster

// Validate clusters against ESA WorldCover: cross-tabulation
// For 5,000 new random pixels, count WorldCover classes (band 'Map') within each cluster.
// frequencyHistogram counts each value; group(groupField: 0) does this separately for each value of column 0 (cluster).
// KNOWN LIMITATION: ESA WorldCover v200 is a single 2021 map. It is used as the reference whatever YEAR_A and
// YEAR_B are, so where land cover changed between 2021 and YEAR_B the "reference" itself is out of date.
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().clip(AREA);
var xtab = clusters.addBands(wc).sample({region: AREA, scale: 10, numPixels: 5000, seed: 2})
  .reduceColumns(ee.Reducer.frequencyHistogram().group({groupField: 0, groupName: 'cluster'}), ['cluster', 'Map']);
print('2: Cluster × WorldCover class counts', xtab);
// The table above shows WorldCover class CODES; this key gives their names.
print('2: WorldCover class key (code: name)', ee.Dictionary({
  '10': 'Tree cover', '20': 'Shrubland', '30': 'Grassland', '40': 'Cropland', '50': 'Built-up',
  '60': 'Bare / sparse vegetation', '70': 'Snow and ice', '80': 'Permanent water bodies',
  '90': 'Herbaceous wetland', '95': 'Mangroves', '100': 'Moss and lichen'}));

// ---------- 4 Few-shot classification: embeddings vs Sentinel-2 spectral baseline (activity step 3) ----------
// Step 3: how many labels does each approach need? Train with 5 to 100 labels per class and compare
// embeddings + k-nearest-neighbour (kNN) against Sentinel-2 bands + Random Forest on the same test set.
// Labels: WorldCover 2021 merged to 6 classes (teaching labels — section 4b tests against your own points)
// remap(from, to): WorldCover codes 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water,
// 90 herbaceous wetland, 95 mangrove → our 6 classes. Codes not listed become masked.
var labels = wc.remap([10, 20, 30, 40, 50, 60, 80, 90, 95], [0, 1, 1, 2, 3, 4, 5, 1, 0]).rename('class');
// classes: 0 trees/mangrove, 1 grass/shrub/wetland, 2 cropland, 3 built, 4 bare, 5 water
// Sentinel-2 dry-season median of YEAR_B for the baseline. cs_cdf is Cloud Score+'s clear-sky score (0 = cloud,
// 1 = clear); ≥ 0.6 is a starting value — test others. ÷ 10000 converts stored integers to reflectance (0–1).
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var s2Col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA)
  .filterDate(YEAR_B + '-05-01', YEAR_B + '-10-01');
print('3: Sentinel-2 scenes in the May–Sep ' + YEAR_B + ' composite (must be > 0)', s2Col.size());
var s2 = s2Col
  .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each Sentinel-2 image
  .map(function(img) { return img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000); }).median()
  .select(['B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B11', 'B12']).clip(AREA);   // visible, red-edge, NIR, SWIR
var s2Bands = s2.bandNames();

// stratifiedSample: up to 400 points PER CLASS (balanced), with embedding, S2 and class values (seed 7 = repeatable).
// randomColumn adds 'r' (0–1, seed 9): r ≥ 0.6 → fixed test set (40 %); r < 0.6 → pool to draw training labels from.
// In a small area (your tile) some classes may have fewer than 400 points, or none at all.
// Two steps keep this quick (and stop the maps timing out): choose the points from the one-band label map, then
// read the embedding and S2 values only at those points (points with a masked value are dropped).
var poolPoints = labels.stratifiedSample({numPoints: 400, classBand: 'class', region: AREA,
  scale: 10, seed: 7, geometries: true, tileScale: 4});
var pool = e.addBands(s2).sampleRegions({collection: poolPoints, properties: ['class'], scale: 10,
  geometries: true, tileScale: 4}).randomColumn('r', 9);
var testSet = pool.filter(ee.Filter.gte('r', 0.6));
var trainPool = pool.filter(ee.Filter.lt('r', 0.6));

// Learning curve: n labels per class
var NS = [5, 10, 25, 50, 100];   // client-side list of training sizes per class
var curve = ee.FeatureCollection(NS.map(function(n) {
  // For each class 0–5 take n points (limit(n, 'r') = the n with the smallest 'r', i.e. a random n), then
  // flatten() joins the six per-class collections into one training set.
  var train = ee.FeatureCollection(ee.List.sequence(0, 5).map(function(c) {
    return trainPool.filter(ee.Filter.eq('class', c)).limit(n, 'r');
  })).flatten();
  var accE = test(ee.Classifier.smileKNN(3).train(train, 'class', bands));   // kNN, k = 3 nearest neighbours in embedding space
  var accS = test(ee.Classifier.smileRandomForest(100).train(train, 'class', s2Bands));   // RF with 100 trees on S2 bands
  return ee.Feature(null, {labels_per_class: n, embeddings_kNN: accE, s2_RF: accS});
}));
// test(): classify the test set, build a confusion (error) matrix of true 'class' vs predicted 'classification',
// and return overall accuracy (share of test points correct, 0–1). Declared here but usable above (JS hoisting).
function test(classifier) { return testSet.classify(classifier).errorMatrix('class', 'classification').accuracy(); }
print(ui.Chart.feature.byFeature(curve, 'labels_per_class', ['embeddings_kNN', 's2_RF'])
  .setOptions({title: '3: Overall accuracy vs number of training labels per class', hAxis: {title: 'labels per class', scaleType: 'log'},
               vAxis: {title: 'overall accuracy'}, pointSize: 4}));

// Map the embedding classifier trained with 25 labels per class across the whole AREA.
var train25 = ee.FeatureCollection(ee.List.sequence(0, 5).map(function(c) {
  return trainPool.filter(ee.Filter.eq('class', c)).limit(25, 'r'); })).flatten();
var fewShot = e.classify(ee.Classifier.smileKNN(3).train(train25, 'class', bands));
// Colours follow classes 0–5: trees, grass/shrub, cropland, built, bare, water.
Map.addLayer(fewShot, {min: 0, max: 5, palette: ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8']},
  '3: Few-shot map (25 labels/class, embeddings)', false);

// ---------- 4b Validation against YOUR OWN points (group poster / EXT; optional) ----------
// The accuracies above are measured against WorldCover, which is also where the training labels came from. Here you
// test the few-shot map ('3: Few-shot map (25 labels/class, embeddings)') against points your group digitised.
// How to make the points (see the prac page, Activity E3.2): with the Map's point tool draw about 20 points per
// class in AREA, one geometry layer per class. For each layer: settings (gear) → import as FeatureCollection →
// add a property named class with the class number (0 trees/mangrove, 1 grass/shrub/wetland, 2 cropland,
// 3 built, 4 bare, 5 water) → rename the layer (e.g. pts_trees). Then list the layer names in MY_POINT_LAYERS.
var USE_MY_POINTS = false;   // <-- EDIT: true once your point layers exist and are listed below
var MY_POINT_LAYERS = [];    // <-- EDIT: e.g. [pts_trees, pts_grass, pts_crop, pts_built, pts_bare, pts_water]
if (USE_MY_POINTS && MY_POINT_LAYERS.length > 0) {
  // merge() joins the layers into one collection; class is made an integer (errorMatrix needs whole numbers).
  var myPoints = ee.FeatureCollection(MY_POINT_LAYERS[0]);
  for (var i = 1; i < MY_POINT_LAYERS.length; i++) { myPoints = myPoints.merge(ee.FeatureCollection(MY_POINT_LAYERS[i])); }
  myPoints = myPoints.map(function(f) { return f.set('class', ee.Number(f.get('class')).int()); });
  print('4b: Your validation points per class', myPoints.aggregate_histogram('class'));
  // Read the few-shot map's class (band 'classification') under each point.
  var checked = fewShot.sampleRegions({collection: myPoints, properties: ['class'], scale: 10});
  var myMatrix = checked.errorMatrix('class', 'classification');
  print('4b: Points with a map value (points outside AREA or on masked pixels are dropped)', checked.size());
  print('4b: Error matrix vs your points (rows = your class, columns = map class, 0–5)', myMatrix);
  print('4b: Overall accuracy vs your points (0–1)', myMatrix.accuracy());
  print('4b: For comparison, overall accuracy vs WorldCover test set, 25 labels/class (0–1)',
    test(ee.Classifier.smileKNN(3).train(train25, 'class', bands)));
} else if (USE_MY_POINTS) {
  print('⚠ USE_MY_POINTS is true but MY_POINT_LAYERS is empty: list your imported point layers (section 4b).');
}

// ---------- 5 Similarity search (activity step 4) ----------
// Step 4: find all pixels whose embedding points in nearly the same direction as a reference location's.
// Click-free version: a reference pixel (edit the point — e.g. a mango orchard, a solar farm, a mangrove stand).
// With USE_MY_TILE = true the default reference is the centre of your tile; replace it with
// ee.Geometry.Point([longitude, latitude]) inside your tile to search for a feature of your choice.
var refPoint = USE_MY_TILE ? MY_TILE.centroid(10) : ee.Geometry.Point([131.05, -12.55]);   // EDIT: [longitude, latitude]
// Mean embedding within 30 m of the point (a few 10 m pixels), returned as a dictionary band name → value.
var refVec = e.reduceRegion({reducer: ee.Reducer.mean(), geometry: refPoint.buffer(30), scale: 10});
// Turn the 64 numbers into a constant 64-band image so it can be multiplied pixel by pixel.
var refImg = ee.Image.constant(bands.map(function(b) { return refVec.get(b); })).rename(bands);
// An average of unit vectors is slightly shorter than unit length, so rescale it to length 1 first.
refImg = refImg.divide(refImg.pow(2).reduce('sum').sqrt());
// Multiply band by band and sum = dot product of two unit vectors = cosine similarity (1 = same direction, 0 = unrelated).
var similarity = e.multiply(refImg).reduce('sum').rename('cosine');
Map.addLayer(similarity, {min: 0.5, max: 1, palette: ['black', 'yellow', 'white']}, '4: Similarity to reference point', false);
// 0.9 is a starting value — test others.
Map.addLayer(similarity.gt(0.9).selfMask(), {palette: 'magenta'}, '4: Pixels with similarity > 0.9', false);
Map.addLayer(refPoint, {color: 'cyan'}, '4: Reference point', false);

// ---------- 6 Change detection: dot product between years (activity step 5) ----------
// Step 5: the same pixel in two years. A dot product near 1 = the embedding barely changed; low = something changed.
var eA = embYear(YEAR_A);
var change = eA.multiply(e).reduce('sum').rename('dot_' + YEAR_A + '_' + YEAR_B);   // 1 = unchanged, low = changed
Map.addLayer(change, {min: 0.3, max: 1, palette: ['red', 'orange', 'white']}, '5: Embedding similarity ' + YEAR_A + ' vs ' + YEAR_B);
var changed = change.lt(0.7).selfMask();   // 0.7 is a starting value — test others
Map.addLayer(changed, {palette: 'red'}, '5: Changed (dot < 0.7)', false);
// Validate against Dynamic World 'built' change (an independent 10 m product).
// dwBuilt(y): mean Dynamic World 'built' probability over the May–Oct dry season of year y; > 0.5 = built (starting value).
var dwBuilt = function(y) { return ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(AREA)
  .filterDate(y + '-05-01', y + '-11-01').select('built').mean().gt(0.5); };
var newBuilt = dwBuilt(YEAR_B).and(dwBuilt(YEAR_A).not()).clip(AREA);   // built in YEAR_B but not in YEAR_A
// Area (ha) of new built-up land, grouped by the embedding change flag (band 1: 0 = not flagged, 1 = flagged).
// unmask(0) makes unflagged pixels 0 instead of masked so they are counted too. scale: 10 m; tileScale: 4 saves memory.
var hit = ee.Image.pixelArea().divide(1e4).updateMask(newBuilt).addBands(changed.unmask(0))
  .reduceRegion({reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'embedding_changed'}),
    geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 4});
print('5: New built-up ' + YEAR_A + '→' + YEAR_B + ' (DW), ha, split by embedding change flag (1 = detected)', hit);
// Self-check: total area of AREA in ha (a 20 km tile is 400 km² = about 40,000 ha). The new built-up total above
// (the two sums added) must be smaller than this.
print('5: AREA (ha)', AREA.area(10).divide(1e4));

// ---------- 7 Export ----------
// Learning-curve table as CSV, and the change image as a GeoTIFF, to Google Drive (start both in the Tasks tab).
// crs 'EPSG:3577' = GDA94 / Australian Albers (metres, valid for the whole NT); scale: 10 m = embedding resolution.
// Task names end in _example (teaching area) or _mytile (your tile).
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';
Export.table.toDrive({collection: curve, description: 'PracE3_learning_curve_' + RUN_TAG, folder: 'GEE_NT'});
Export.image.toDrive({image: change.float(), description: 'PracE3_embedding_change_' + RUN_TAG, folder: 'GEE_NT', region: AREA,
  scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});

// Q: Compare the embedding classifier with your Prac 04 Random Forest map and your Prac 09 habitat predictors: what is gained and lost?
// Q: How do the k-means clusters correspond to WorldCover classes? Which classes split or merge?
// Q: At 5–10 labels per class, which approach wins: embeddings + kNN or Sentinel-2 + RF? At 100? Why?
// Q: What fraction of new built-up land (DW) is flagged by the embedding change map? What else does it flag (fire, clearing, wet/dry year)?
// Q: Foundation models are trained on huge, mostly non-Australian datasets. What could go wrong in NT savanna and floodplains?
// EXT: Our labels come from WorldCover. Digitise 20 independent points per class in the Code Editor and re-validate (section 4b).
// EXT: Repeat the change analysis for your Daly tile (USE_MY_TILE = true) and compare with your Prac 06 clearing patches and Prac 05 LandTrendr loss year (omission/commission).
// EXT: Discuss transparency, reproducibility and accountability when an opaque embedding informs a regulatory decision.
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Extension E2](pracE2-urban-sprawl-detection-with-sentinel-1.md)
