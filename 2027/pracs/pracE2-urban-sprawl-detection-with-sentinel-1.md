[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Extension E1](pracE1-crocodile-biomass-modelling-with-sar-floodplain-inundation.md) · [Extension E3 →](pracE3-geospatial-foundation-models-validating-alphaearth.md)

# Extension E2: Urban sprawl detection with Sentinel-1

**When:** Optional extension (not timetabled in 2027; materials stay here for you to work through on your own). · **Script:** [`pracE2_urban_sprawl_sentinel1.js`](../scripts/pracE2_urban_sprawl_sentinel1.js) · **ULOs:** 1, 2, 3, 4

> **Before you start.**
>
> 1. Open the script in the Code Editor: paste it from this page's [Full scripts](#full-scripts) section (or from [`scripts/`](../scripts)) into a new script (set-up help: [Getting the scripts into the Code Editor](../README.md#getting-the-scripts-into-the-code-editor)).
> 2. Click **Save** (or **Save as**) and save it in your **Owner** repository (under **Scripts → Owner**; only you can edit it, and its version history helps show that the work is yours).
> 3. Set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top of the script (the line marked `<-- EDIT HERE`) to the same number you used in `prac00`. The Console then prints `MY ALLOCATION — student` with your number.
> 4. The script has a `USE_MY_TILE` switch (block `RUN ON: the teaching example, or MY TILE`). In this prac "my tile" means your **urban site and years** (`MY_URBAN_SITE` and `MY_URBAN_PAIR`). Leave it `false` for the class example (Darwin–Palmerston, 2016 → 2024); set it to `true` for your own site and years.

**Also available in:** Python [`pracE2_urban_sprawl_sentinel1.py`](../alternatives/python/pracE2_urban_sprawl_sentinel1.py) · R [`pracE2_urban_sprawl_sentinel1.R`](../alternatives/r/pracE2_urban_sprawl_sentinel1.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Map urban expansion with Sentinel-1: a **log-ratio** change warm-up, then an annual built-up time series, growth rates, expansion types and validation against independent products.

## 1. Concept notes

**Urban landscapes.** Urban expansion converts savanna, woodland and wetland into built surfaces. It fragments habitat (Prac 04), raises land surface temperature (Prac 03) and changes runoff. Greater Darwin has grown outward to Palmerston, the eastern suburbs and the rural Litchfield area. Planners need to know how much land has been converted, where, and in what form.

**Why SAR for urban areas?** Walls and the ground form corner reflectors, so buildings produce strong **double-bounce** returns (Prac 08). Built-up areas are therefore **bright and temporally stable** in SAR, and Sentinel-1 sees through wet-season cloud.

| Surface | Typical VV (dB) | Temporal stability |
| --- | --- | --- |
| Open water | < −18 | Stable (dark) |
| Bare soil, grass | −15 to −10 | Varies with moisture |
| Woodland | −10 to −7 | Moderate |
| Built-up | > −8, often near 0 | High |

**Log ratio.** Speckle is multiplicative, so change between two SAR dates is measured as a ratio. Following the Prac 08 rule, the ratio is computed from linear σ⁰ and shown in dB: LR = 10 log₁₀(σ⁰₂ / σ⁰₁). A +3 dB threshold is a linear ratio of 2.0. Large positive values mark new bright (built) surfaces.

**Error sources.**

- **Commission:** rock outcrops, metal-roofed sheds, slopes facing the sensor, mangrove edges.
- **Omission:** low-density housing under trees, and buildings oriented away from the look direction.

Use one orbit pass and dry-season composites to reduce both.

**Landscape Expansion Index (LEI).** For each new urban patch, the LEI is the share of a buffer around it that was already urban (Liu et al., 2010): infilling (> 50 %), edge-expansion (0–50 %), or outlying/leapfrog (0 %). Leapfrog growth is the signature of sprawl. The script uses a pixel version: the share of old urban land within 100 m of each new urban pixel.

```math
\text{Annual growth rate}=\frac{\ln(A_{t_2}/A_{t_1})}{t_2-t_1}\times 100\%
```

**Years and sites in the script.** `YEAR_A` and `YEAR_B` are the first and last years: 2016 and 2024 in the class example, your `MY_URBAN_PAIR` with `USE_MY_TILE = true`. The study years `YEARS` are every second year from `YEAR_A`, plus `YEAR_B` and 2020 (the validation year: GHSL, the Global Human Settlement Layer, is published for 5-yearly epochs, and the script uses the 2020 epoch). The site rectangles are in `SITES` (section `1 Study area and years`); Katherine, Alice Springs and Nhulunbuy are drawn around **approximate** town centres.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Built-up detection | Sentinel-1 dry-season medians: VV above −8 dB and VH above −15 dB, temporally stable (coefficient of variation of VV below 0.5), then a majority filter | Buildings give strong double-bounce returns; a median and majority filter suppress speckle | Optical indices (NDBI), which confuse bare soil | Ban et al. (2015) |
| Change between years | Log-ratio of VV backscatter, one orbit | Ratios cancel multiplicative speckle and calibration effects | Image difference | Bazi et al. (2005) |
| SAR preparation | Analysis-ready GRD, same orbit and season every year | Keeps geometry and moisture comparable | Mixed orbits | Mullissa et al. (2021) |
| Validation | Agreement with GHSL built-up (2020) on its 100 m grid | Independent global reference; agreement is measured at the coarser grid | Photo-interpreted points | Schiavina et al. (2023); Pontius & Millones (2011) |
| Growth form | Infill, edge-expansion and outlying growth | Standard landscape index of urban expansion type | Area growth only | Liu et al. (2010) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

Keep a **results log** (a document or spreadsheet) open while you work. Every "Record" step says what to copy into it.

**Activity E2.1 – Log-ratio warm-up (15 min).**

1. Leave `USE_MY_TILE = false` and click **Run**. **Check:** `Running on` shows `teaching example: Darwin–Palmerston`, and `Years: YEAR_A, YEAR_B, study years (YEARS)` shows 2016, 2024 and the list 2016, 2018, 2020, 2022, 2024. The map opens on the satellite basemap with the yellow `Study area outline`.
2. Read `E2.1: relative orbit used` and `E2.1: dry-season scenes in that orbit, YEAR_A and YEAR_B (both must be above 0)`. **Record** the orbit and both counts. **Check:** both counts are above 0 (the ratio needs a median for each year). If a count is 0 (orbit `-1` means no `YEAR_B` scene at all), the E2.1 layers are empty: record this, continue with Activity E2.2, and tell your tutor.
3. In the Layers list tick `E2.1: VV log ratio YEAR_B / YEAR_A (shown in dB)` (off by default). Red = brighter in `YEAR_B`, blue = darker (ratio of dry-season medians from one relative orbit).
4. Tick `E2.1: Brightening > RATIO_T_DB (candidate new build)` (off by default; `RATIO_T_DB = 3` dB, a linear ratio of 2.0). Zoom in on red patches and compare them with the satellite basemap. **Record** two places where brightening is new housing and one where it is not.

**Activity E2.2 – Annual built-up mapping.**

1. Read `Descending S1 scenes per year` (one number per year in `YEARS`, in the same order). **Record** them and note the drop after Sentinel-1B failed in December 2021 (Sentinel-1C, launched in December 2024, adds scenes again from 2025). **Check:** there are as many numbers as years in `YEARS`.
2. The script builds, for each year, dry-season (May–Oct) VV/VH medians (linear σ⁰) and the temporal coefficient of variation of linear VV (`annualS1()`), then classifies built-up land with the thresholds `VV_T_DB`, `VH_T_DB` and `CV_T`, a water and slope mask, a majority filter and a minimum patch size (`builtUp()`). Once built, a pixel stays built in later years.
3. Look at the chart `Built-up area from Sentinel-1 (km²)` and **record** the area for each year. **Check:** the bars never go down from one year to the next (the script enforces this).
4. Read `Annual growth rate (%/yr)` and **record** it. **Check:** ln(last bar ÷ first bar) ÷ (`YEAR_B` − `YEAR_A`) × 100, worked out by hand from the chart, gives the same value.
5. Look at `Built-up YEAR_A` (grey) and `New urban YEAR_A→YEAR_B: infill / edge / outlying` (orange infill, red edge, purple outlying). Read `New urban area by type (1 infill, 2 edge, 3 outlying), km²` and **record** the km² of each type (`type` 1, 2, 3; `sum` = km²). **Check:** the three types add up to about the last bar minus the first bar of the chart (new urban = built in `YEAR_B` but not in `YEAR_A`).
6. Optional layers (off by default): `S1 YEAR_B (VV-VH-VV, dB)`, `Change composite: red = brighter in YEAR_B` and `GHSL built-up 2020 (validation)`.
7. **Validation (2020).** Read the two lines that start `Agreement S1 2020 vs` (GHSL 2020 and Dynamic World 2020). Each lists `code` 0 (both say not built), 1 (reference only), 2 (Sentinel-1 only) and 3 (both say built) with its `sum` in km². **Record** them and the two `Overall agreement (%) S1 2020 vs` lines. **Worked formula:** overall agreement (%) = (km² of code 0 + km² of code 3) ÷ (km² of codes 0 + 1 + 2 + 3) × 100. **Check:** your hand calculation matches the printed percentage (to rounding). **Important:** both agreements (with GHSL and with Dynamic World) are computed on a 100 m grid (EPSG:3577), GHSL's grid, so Earth Engine also computes the Sentinel-1 map (majority filter and patch rule included) at 100 m. This is a defensible comparison with a 100 m product, but **not** a 10 m accuracy of the Sentinel-1 map. Codes 1 and 2 show omission and commission relative to each reference, which is not truth either.
8. **Sensitivity.** Set `VV_T_DB` (section `3 Built-up classification`) to −6, then −10 dB, run each time and **record** the chart values and the growth rate. **Check:** the bars with −10 dB are not lower than with −6 dB (a lower threshold lets more pixels pass the VV test). Set it back to −8.
9. **Your site and years.** Set `USE_MY_TILE = true` and click **Run**. **Check:** `Running on` shows your `MY_URBAN_SITE`, and `Years: YEAR_A, YEAR_B, study years (YEARS)` shows your `MY_URBAN_PAIR` and the study years. **Check on the satellite basemap that the yellow `Study area outline` covers the town or suburbs**; if it does not, tell your tutor. Repeat steps 2–4 of E2.1 and steps 1–7 of E2.2 and record everything. In the **Tasks** tab click **RUN** next to `PracE2_urban_S1_mytile` (GeoTIFF: one `built_<year>` band per study year plus `expansion_type`, EPSG:3577, 10 m) and `PracE2_built_area_mytile` (CSV of km² per year).

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for an optional extension.

**Core**

1. Why do buildings appear bright in SAR? Name two land covers that cause commission errors.
2. Why does the log-ratio method suit SAR better than simple differencing of linear backscatter?
3. Why use dry-season composites and a single orbit pass?
4. Which parts of the study area grew most from `YEAR_A` to `YEAR_B`? Is growth mainly infill, edge-expansion or leapfrog?
5. How sensitive is the built-up area to `VV_T_DB`?
6. Why is agreement with GHSL assessed at 100 m, and what does that mean for how you report it?

**Extension (ENV506)**

1. Fuse Sentinel-1 with Sentinel-2 (NDVI, NDBI) in an RF classifier (the Prac 04 workflow), and quantify the accuracy gain over SAR alone.
2. Test whether GLCM texture (`glcmTexture()` on integer-scaled VV) improves detection.
3. Compare mapped growth with land-release areas in NT planning documents, and evaluate whether satellite monitoring could track compliance with a regional land use plan.

## 4. Link to summative assessment

- **Optional extension:** not required for any task. The script runs on your urban site, not your Daly tile; you may adapt the log-ratio method to your tile as extra radar evidence in your AT4 oral.

## 5. Reading

- Liu, X., et al. (2010). A new landscape index for quantifying urban expansion using multi-temporal remotely sensed data. *Landscape Ecology, 25*, 671–682. https://doi.org/10.1007/s10980-010-9454-5
- Ban, Y., Jacob, A., & Gamba, P. (2015). Spaceborne SAR data for global urban mapping at 30 m resolution using a robust urban extractor. *ISPRS Journal of Photogrammetry and Remote Sensing, 103*, 28–37. https://doi.org/10.1016/j.isprsjprs.2014.08.004
- Bazi, Y., Bruzzone, L., & Melgani, F. (2005). An unsupervised approach based on the generalized Gaussian model to automatic change detection in multitemporal SAR images. *IEEE Transactions on Geoscience and Remote Sensing, 43*(4), 874–887. https://doi.org/10.1109/TGRS.2004.842441
- Schiavina, M., et al. (2023). *GHSL Data Package 2023*. Publications Office of the European Union. https://doi.org/10.2760/098587
- Mullissa, A., et al. (2021). Sentinel-1 SAR backscatter analysis ready data preparation in Google Earth Engine. *Remote Sensing, 13*(10), 1954. https://doi.org/10.3390/rs13101954
- Pontius, R. G., & Millones, M. (2011). Death to Kappa: Birth of quantity disagreement and allocation disagreement for accuracy assessment. *International Journal of Remote Sensing, 32*(15), 4407–4429. https://doi.org/10.1080/01431161.2011.552923

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>pracE2_urban_sprawl_sentinel1.js</strong> (307 lines)</summary>

```javascript
/**** Extension E2 — Urban sprawl detection with Sentinel-1 SAR
 * Teaching example: Darwin–Palmerston (NT), 2016–2024. Your own site and years: set USE_MY_TILE = true.
 * Built-up surfaces give strong, stable radar returns (double-bounce from walls and ground, corner reflectors).
 * Method: annual dry-season VV/VH medians → built-up mask → new urban area → expansion type (LEI).
 * Validation: GHSL built-up surface and Dynamic World 'built' probability (2020).
 * Units: statistics in linear σ⁰; dB for display only (see the SAR units convention below).
 * Run entirely in the GEE Code Editor.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how much has the built-up area grown between YEAR_A and YEAR_B, and where (infill, edge or leapfrog)?
 *   Maps built-up land each study year from Sentinel-1 radar using simple threshold rules, measures the area,
 *   classifies new urban land by the Landscape Expansion Index (LEI) and checks 2020 against GHSL and Dynamic World.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository. Set STUDENT_NUMBER in MY ALLOCATION (same number as prac00).
 *   (2) Leave USE_MY_TILE = false for the class example; set it to true for your own assigned site and years.
 *       Calibrate the thresholds VV_T_DB, VH_T_DB and CV_T in section 3 (Q below).
 *   (3) Click Run.
 *   (4) Read the Console (site and years, scene counts, chart, growth rate, LEI and agreement tables), turn layers
 *       on/off in the Map's Layers list, and start the two exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map: Study area outline (yellow); VV log ratio YEAR_B / YEAR_A and brightening (E2.1, off); S1 YEAR_B false colour
 *   (off); change composite (off); Built-up YEAR_A (grey); New urban YEAR_A→YEAR_B coloured by type (orange infill,
 *   red edge, purple outlying); GHSL built-up 2020 (off).
 *   Console: site and years; scenes per year; relative orbit used and its scene counts; built-up area per year
 *   (km², column chart); annual growth rate (%/yr); new urban area by LEI type (km²); agreement tables (km²) and
 *   overall agreement (%) against GHSL and Dynamic World.
 *
 * DATA:
 *   - COPERNICUS/S1_GRD_FLOAT — linear σ⁰; Sentinel-1 C-band SAR, IW mode, VV and VH, 10 m, descending pass, YEAR_A–YEAR_B.
 *   - JRC/GSW1_4/GlobalSurfaceWater ('occurrence') — 30 m, 1984–2021; masks water.
 *   - NASA/NASADEM_HGT/001 — NASADEM elevation, 30 m (from 2000 SRTM); used for slope.
 *   - JRC/GHSL/P2023A/GHS_BUILT_S/2020 — GHSL built-up surface, 100 m, epoch 2020 (validation; epochs are 5-yearly).
 *   - GOOGLE/DYNAMICWORLD/V1 — Dynamic World land-cover probabilities, 10 m, near-real-time from 2015 (2020 used).
 *
 * LINKS: pracs/pracE2-urban-sprawl-detection-with-sentinel-1.md
 *   Feeds Extension E2 (optional extension; extra evidence for AT4).
 *
 * KEY GEE IDEAS:
 *   - Filtering an ImageCollection (filterBounds, filterDate, metadata filters) and map() to convert units.
 *   - Temporal reducers (median, stdDev, mean) to build annual composites in linear σ⁰.
 *   - Neighbourhood operations (focalMode, connectedPixelCount, reduceNeighborhood).
 *   - Grouped reducers in reduceRegion to get area per class.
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
// In this prac "your own tile" means your urban site MY_URBAN_SITE and your years MY_URBAN_PAIR from MY ALLOCATION
// The teaching example is Darwin–Palmerston, 2016 → 2024.

// ---------- 1 Study area and years ----------
// Site rectangles [west, south, east, north] in degrees. Darwin northern suburbs, Palmerston and Litchfield rural
// fringe are parts of the teaching area. Katherine, Alice Springs and Nhulunbuy are about ±0.08° around APPROXIMATE
// town centres: check on the satellite basemap that the yellow 'Study area outline' covers the town.
var SITES = {
  'Darwin northern suburbs': [130.80, -12.45, 130.95, -12.33],
  'Palmerston':              [130.92, -12.54, 131.03, -12.44],
  'Litchfield rural fringe': [131.00, -12.62, 131.12, -12.45],
  'Katherine':               [132.18, -14.55, 132.34, -14.39],   // centre about 132.26 E, 14.47 S
  'Alice Springs':           [133.80, -23.78, 133.96, -23.62],   // centre about 133.88 E, 23.70 S
  'Nhulunbuy':               [136.70, -12.26, 136.86, -12.10]    // centre about 136.78 E, 12.18 S
};
var TEACHING_AREA = ee.Geometry.Rectangle([130.80, -12.62, 131.12, -12.33]);   // Darwin, Palmerston, Litchfield Shire fringe
var AREA = USE_MY_TILE ? ee.Geometry.Rectangle(SITES[MY_URBAN_SITE]) : TEACHING_AREA;
var YEAR_A = USE_MY_TILE ? MY_URBAN_PAIR[0] : 2016;   // first year (start of the change)
var YEAR_B = USE_MY_TILE ? MY_URBAN_PAIR[1] : 2024;   // last year (end of the change)
// Validation year: fixed at 2020, the GHSL epoch image used below (GHSL epochs are 5-yearly). Every year pair includes it.
var VAL_YEAR = 2020;
// Study years: every 2 years from YEAR_A, plus YEAR_B and VAL_YEAR (client-side list of plain numbers, in order).
var YEARS = [];
for (var yr = YEAR_A; yr < YEAR_B; yr += 2) { YEARS.push(yr); }
YEARS.push(YEAR_B);
if (YEARS.indexOf(VAL_YEAR) < 0) { YEARS.push(VAL_YEAR); }
YEARS.sort(function(p, q) { return p - q; });
print('Running on', USE_MY_TILE ? MY_URBAN_SITE : 'teaching example: Darwin–Palmerston');
print('Years: YEAR_A, YEAR_B, study years (YEARS)', YEAR_A, YEAR_B, YEARS);
Map.setOptions('HYBRID');   // satellite basemap with place names
Map.centerObject(AREA, 11);
var areaKm2 = ee.Image.pixelArea().divide(1e6);   // pixel area in m² ÷ 1,000,000 = km²

// ---------- SAR units convention (ENV306/506) ----------
// COPERNICUS/S1_GRD_FLOAT stores backscatter (σ⁰) as LINEAR power (its twin, COPERNICUS/S1_GRD, stores the same
// values in dB). So the data arrive in linear units: averages, medians of composites, ratios, filters, thresholds and
// all statistics are computed in LINEAR power units; dB is used ONLY for display (map layers, chart axes).
// Thresholds quoted in dB in the literature are converted to linear with dbToLin().
// Why: dB is a log scale. The mean or standard deviation of dB values is not that of the power, so they are biased.
// Rule of thumb: +3 dB ≈ double the power (×2); −3 dB ≈ half; +10 dB = ×10.
function toDb(img) { return ee.Image(img).log10().multiply(10); }                                                    // display only
function dbToLin(x) { return Math.pow(10, x / 10); }   // client-side number conversion, e.g. dbToLin(-8) ≈ 0.158

// ---------- 2 Data ----------
// Sentinel-1 scenes over AREA, filtered so every scene is comparable (already linear σ⁰).
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD_FLOAT').filterBounds(AREA)
  .filter(ee.Filter.eq('instrumentMode', 'IW'))   // Interferometric Wide swath, the standard mode over land
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))   // scene must include VH (dual-pol VV+VH)
  .filter(ee.Filter.eq('orbitProperties_pass', 'DESCENDING'))   // one look direction for consistency
  .select(['VV', 'VH']);
// The collection is already in linear σ⁰ (S1_GRD_FLOAT), so no dB-to-linear conversion is needed.
// Count scenes per year on the server (same order as YEARS). Few scenes = noisier composites for that year.
print('Descending S1 scenes per year',
  ee.List(YEARS).map(function(y) { return s1.filter(ee.Filter.calendarRange(y, y, 'year')).size(); }));
// Note: Sentinel-1B failed in Dec 2021, so 2022–2024 has fewer scenes. Sentinel-1C (launched Dec 2024) adds data from 2025.

// annualS1(): one dry-season (May–Oct) composite per year with three bands: VV and VH medians, and VV_cv.
function annualS1(year) {
  var c = s1.filterDate(ee.Date.fromYMD(year, 5, 1), ee.Date.fromYMD(year, 11, 1));   // dry season: less soil moisture effect
  // Median per pixel per band: robust to single bright or dark outliers (e.g. rain, ships, speckle).
  var med = c.median();                                                      // linear σ⁰
  // Coefficient of variation = standard deviation ÷ mean of linear VV over the season (unitless).
  // Buildings stay bright all season (low CV); crops and wet soil change (high CV).
  var cv = c.select('VV').reduce(ee.Reducer.stdDev()).divide(c.select('VV').mean()).rename('VV_cv');   // temporal stability
  return med.addBands(cv).clip(AREA).set('year', year);
}

// ---------- Activity E2.1 warm-up: log-ratio change between two dates ----------
// Use ONE relative orbit so the look geometry is identical. The ratio is computed in linear units and shown in dB.
// Take the relative orbit of the first YEAR_B dry-season scene, and keep only scenes from that orbit.
// If YEAR_B has no dry-season scene, orbit is set to -1 (no such orbit): the counts below then print 0 instead of an error.
var dryB = s1.filterDate(ee.Date.fromYMD(YEAR_B, 5, 1), ee.Date.fromYMD(YEAR_B, 11, 1));
var orbit = ee.Number(ee.Algorithms.If(dryB.size().gt(0), dryB.first().get('relativeOrbitNumber_start'), -1));
var s1o = s1.filter(ee.Filter.eq('relativeOrbitNumber_start', orbit)).select('VV');
var s1oA = s1o.filterDate(ee.Date.fromYMD(YEAR_A, 5, 1), ee.Date.fromYMD(YEAR_A, 11, 1));
var s1oB = s1o.filterDate(ee.Date.fromYMD(YEAR_B, 5, 1), ee.Date.fromYMD(YEAR_B, 11, 1));
var vvA = s1oA.median();   // dry-season median, linear σ⁰
var vvB = s1oB.median();
var ratio = vvB.divide(vvA).rename('ratio').clip(AREA);   // linear ratio σ⁰(YEAR_B) / σ⁰(YEAR_A)
var RATIO_T_DB = 3;                                                // +3 dB brightening ≈ linear ratio 2.0
// RATIO_T_DB is a starting value — test others.
// Display: blue = darker in YEAR_B, white = no change, red = brighter in YEAR_B (−6 to +6 dB).
Map.addLayer(toDb(ratio), {min: -6, max: 6, palette: ['#2166ac', '#f7f7f7', '#b2182b']}, 'E2.1: VV log ratio YEAR_B / YEAR_A (shown in dB)', false);
Map.addLayer(ratio.gt(dbToLin(RATIO_T_DB)).selfMask(), {palette: 'red'}, 'E2.1: Brightening > RATIO_T_DB (candidate new build)', false);
print('E2.1: relative orbit used', orbit);
print('E2.1: dry-season scenes in that orbit, YEAR_A and YEAR_B (both must be above 0)', s1oA.size(), s1oB.size());
// Q: Which non-urban changes also brighten by > 3 dB (wet soil, crops, construction stockpiles)? Why do rules in Section 3 add stability tests?

// ---------- 3 Built-up classification (threshold rules; calibrate them) ----------
// A pixel is built-up if it is bright in VV, not too dark in VH, stable through the season, not water and not steep.
// Thresholds are set in dB (as in the literature) and converted to linear σ⁰ for the comparison.
// All three are starting values — test others against the map and the validation layers.
var VV_T_DB = -8;    // built-up typically > −8 dB in VV (compared in linear: dbToLin(-8) = 0.158)
var VH_T_DB = -15;   // helps exclude smooth bright surfaces (linear 0.032)
var CV_T = 0.5;      // built-up is temporally stable: coefficient of variation of linear VV < 0.5
// JRC 'occurrence' = % of observations with water (1984–2021). > 50 % = usually water. unmask(0) fills no-data with 0.
var water = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(50).unmask(0);
// Slope in degrees: slopes facing the radar look bright and could be mistaken for buildings.
var slope = ee.Terrain.slope(ee.Image('NASA/NASADEM_HGT/001').select('elevation'));
function builtUp(img) {
  // and() combines the 1/0 tests: a pixel must pass every rule to be built-up.
  var b = img.select('VV').gt(dbToLin(VV_T_DB)).and(img.select('VH').gt(dbToLin(VH_T_DB))).and(img.select('VV_cv').lt(CV_T))
    .and(water.not()).and(slope.lt(10));   // slope < 10° (a starting value — test others)
  b = b.focalMode({radius: 1, units: 'pixels'});   // majority filter removes speckle
  // Remove small isolated patches: count connected pixels (up to 50, 8-neighbour) and keep patches of ≥ 10 pixels.
  // unmask(0) turns removed pixels back into 0 so the result is a complete 0/1 image named 'built'.
  return b.updateMask(b.connectedPixelCount(50, true).gte(10)).unmask(0).rename('built').clip(AREA);
}
// Client-side JS array of server-side images, one per study year (same order as YEARS).
var built = YEARS.map(function(y) { return builtUp(annualS1(y)).set('year', y); });

// Enforce monotonic urbanisation: once built, stays built (reduces flicker)
// Each year is OR-ed with the year before, so a pixel built in one study year is also built in every later one.
for (var i = 1; i < built.length; i++) { built[i] = built[i].or(built[i - 1]).set('year', YEARS[i]); }

// ---------- 4 Analysis ----------
// Built-up area per year (km²), the annual growth rate, and the type of new urban growth (LEI).
// For each year, sum the km² of built pixels. scale: 10 = Sentinel-1 pixel size; tileScale: 4 helps avoid memory errors.
// ee.Feature(null, …) is a row with no geometry — just a table record for charting and export.
var builtFc = ee.FeatureCollection(built.map(function(b, i) {
  var a = areaKm2.updateMask(b).reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 4});
  return ee.Feature(null, {year: YEARS[i], built_km2: a.get('area')});   // pixelArea's band is named 'area'
}));
print(ui.Chart.feature.byFeature(builtFc, 'year', 'built_km2').setChartType('ColumnChart')
  .setOptions({title: 'Built-up area from Sentinel-1 (km²)', legend: {position: 'none'}}));

// Annual urban expansion rate between first and last year
// Continuous rate = ln(last ÷ first) ÷ number of years × 100, in % per year.
var first = ee.Number(builtFc.first().get('built_km2'));
var last = ee.Number(builtFc.sort('year', false).first().get('built_km2'));   // sort descending, take the first = latest year
print('Annual growth rate (%/yr)', last.divide(first).log().divide(YEAR_B - YEAR_A).multiply(100));

// New urban land and Landscape Expansion Index (LEI, Liu et al. 2010), pixel approximation:
// share of old urban within 100 m of each new urban pixel: > 0.5 infilling, 0–0.5 edge-expansion, 0 outlying
var oldU = built[0], newU = built[built.length - 1].and(oldU.not());   // new = built in YEAR_B but not in YEAR_A
// Mean of the 0/1 old-urban image in a 100 m circle = the share of neighbours that were already urban.
var oldShare = oldU.reduceNeighborhood({reducer: ee.Reducer.mean(), kernel: ee.Kernel.circle(100, 'meters')});
// Start from 0 and use where() to write class codes 1 (infill), 2 (edge) or 3 (outlying) into new urban pixels.
var lei = ee.Image(0).where(newU.and(oldShare.gt(0.5)), 1)
  .where(newU.and(oldShare.gt(0)).and(oldShare.lte(0.5)), 2)
  .where(newU.and(oldShare.eq(0)), 3).selfMask().rename('expansion_type');
// Grouped reducer: band 0 (area) is summed separately for each value of band 1 (the LEI class) → km² per type.
var leiArea = areaKm2.addBands(lei).reduceRegion({reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'type'}),
  geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 4});
print('New urban area by type (1 infill, 2 edge, 3 outlying), km²', leiArea);

// ---------- Validation against GHSL and Dynamic World ----------
// Compare the Sentinel-1 built-up map for 2020 with two independent products. Neither is "truth";
// look at where they agree and disagree.
// GHSL built_surface = m² of built surface in each 100 m cell (10,000 m²), so > 1000 m² means > 10 % built.
var ghsl2020 = ee.Image('JRC/GHSL/P2023A/GHS_BUILT_S/2020').select('built_surface').gt(1000).clip(AREA);   // >10 % built in 100 m cell
// Dynamic World: mean 'built' probability over the 2020 dry season; > 0.5 = more likely built than not (a starting value).
var dwBuilt = ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(AREA).filterDate('2020-05-01', '2020-11-01')
  .select('built').mean().gt(0.5).clip(AREA);
var s1_2020 = built[YEARS.indexOf(VAL_YEAR)];   // the 2020 map (VAL_YEAR is always in YEARS)
// agreement(): cross-tabulate the S1 map against a reference map, as areas in km², and print overall agreement (%).
// IMPORTANT: both reductions use a 100 m grid (EPSG:3577, equal-area), the grid of GHSL. Earth Engine then computes
// the whole S1 map (including the 10 m majority filter and patch rule) on that 100 m grid. So this is agreement on
// GHSL's 100 m grid — defensible because GHSL is a 100 m product — and NOT a 10 m accuracy of the S1 map.
function agreement(ref, name) {
  var m = s1_2020.multiply(2).add(ref).rename('m');   // 0 both no, 1 ref only, 2 S1 only, 3 both yes
  // Grouped sum of area by code.
  var cm = areaKm2.addBands(m).reduceRegion({reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'code'}),
    geometry: AREA, crs: 'EPSG:3577', scale: 100, maxPixels: 1e11, tileScale: 4});
  print('Agreement S1 2020 vs ' + name + ' (km²; 0 both no, 1 ref only, 2 S1 only, 3 both)', cm);
  // Overall agreement (%) = (km² of code 0 + km² of code 3) ÷ (km² of all four codes) × 100.
  // The mean of a 0/1 "agree" image over equal-area pixels is that share.
  var pct = m.eq(0).or(m.eq(3)).rename('agree').reduceRegion({reducer: ee.Reducer.mean(),
    geometry: AREA, crs: 'EPSG:3577', scale: 100, maxPixels: 1e11, tileScale: 4}).getNumber('agree').multiply(100);
  print('Overall agreement (%) S1 2020 vs ' + name, pct);
}
// reproject: fix GHSL on a 100 m grid in EPSG:3577 (GDA94 / Australian Albers, equal-area, valid for the whole NT).
agreement(ghsl2020.reproject({crs: 'EPSG:3577', scale: 100}), 'GHSL 2020');
agreement(dwBuilt, 'Dynamic World 2020');

// ---------- 5 Visualise ----------
// All radar layers are converted to dB for display only.
var s1_A = annualS1(YEAR_A), s1_B = annualS1(YEAR_B);
// False colour: R = VV, G = VH, B = VV. Each band has its own dB stretch (min/max lists).
// NOTE: SAR false-colour images often use the same band for two colours.
//       Earth Engine will not map the same band to two different colours in an RGB display.
//       To get around this, we'll duplicate the relevant polarisation channel and add it back to the image with a suffix. Same data, distinct band name.
var vv = s1_B.select('VV').rename('VV2');
var s1_Brgb = s1_B.addBands(vv);
Map.addLayer(toDb(s1_Brgb.select(['VV', 'VH', 'VV2'])), {min: [-20, -28, -20], max: [0, -8, 0]}, 'S1 YEAR_B (VV-VH-VV, dB)', false);
// Change composite: R = VV YEAR_B, G and B = VV YEAR_A. Red = brighter in YEAR_B; grey = unchanged.
Map.addLayer(toDb(ee.Image.cat(s1_B.select('VV'), s1_A.select('VV'), s1_A.select('VV'))),
  {min: -20, max: 0}, 'Change composite: red = brighter in YEAR_B', false);
Map.addLayer(oldU.selfMask(), {palette: '#636363'}, 'Built-up YEAR_A');
Map.addLayer(lei, {min: 1, max: 3, palette: ['#fdae61', '#d7191c', '#7b3294']}, 'New urban YEAR_A→YEAR_B: infill / edge / outlying');
Map.addLayer(ghsl2020.selfMask(), {palette: 'cyan'}, 'GHSL built-up 2020 (validation)', false);
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'yellow', fillColor: '00000000', width: 2}), {}, 'Study area outline');

// ---------- 6 Export ----------
// Image: one 0/1 band per study year (built_<year>) plus the LEI class (0 = not new urban).
// toByte() stores small whole numbers compactly. crs 'EPSG:3577' = Australian Albers, equal-area (metres); scale: 10 m.
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // export names: letters, digits, _ and - only
Export.image.toDrive({image: ee.Image.cat(built.map(function(b, i) { return b.rename('built_' + YEARS[i]); })).addBands(lei.unmask(0)).toByte(),
  description: 'PracE2_urban_S1_' + RUN_TAG, folder: 'GEE_NT', region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});
// Table: built-up km² per year as a CSV (start both exports in the Tasks tab).
Export.table.toDrive({collection: builtFc, description: 'PracE2_built_area_' + RUN_TAG, folder: 'GEE_NT'});

// Q: Why do buildings appear bright in SAR? Why can bare rock, mangrove edges or metal-roofed sheds cause commission errors?
// Q: Which parts of the study area grew most between YEAR_A and YEAR_B? Is growth mainly infill, edge-expansion or outlying (leapfrog)?
// Q: Why are dry-season composites and a single orbit direction used?
// Q: Change VV_T_DB to −6 and −10 dB. How sensitive is the built-up area?
// Q: Why is the median of linear σ⁰ identical to the median in dB, while the mean and standard deviation are not?
// Hint: converting to dB keeps the order of values (it is monotonic), but it is not linear.
// EXT: Add Sentinel-2 NDVI/NDBI and train an RF classifier on S1+S2 features; compare accuracy with S1 alone (Prac 04a workflow).
// EXT: Add GLCM texture (linear VV quantised to 0–255, then .glcmTexture()) and test whether it improves urban detection.
// EXT: Relate urban expansion to NT planning: compare growth areas with the zoning/land release in the Darwin Regional Land Use Plan.
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Extension E1](pracE1-crocodile-biomass-modelling-with-sar-floodplain-inundation.md) · [Extension E3 →](pracE3-geospatial-foundation-models-validating-alphaearth.md)
