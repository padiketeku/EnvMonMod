[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 05](prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md) · [Prac 07 →](prac07-fire-regime-burn-severity-frequency-and-seasonality.md)

# Prac 06: Monitoring land clearing

**When:** [Week 7](../weeks/week07.md) lab (Wed 8 Sep; Parts A, B and C on the teaching example, then Part D for your tile; Part D step 2, the area-adjusted clearing, if clearing is your AT4 option) · **Script:** [`prac06_land_clearing.js`](../scripts/prac06_land_clearing.js) · **ULOs:** 1, 2 

**Also available in:** Python [`prac06_land_clearing.py`](../alternatives/python/prac06_land_clearing.py) · R [`prac06_land_clearing.R`](../alternatives/r/prac06_land_clearing.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Map historic and recent land clearing in the Daly River catchment with Hansen GFC and annual Sentinel-2 detection with persistence rules, produce clearing patches for compliance checks, and test both methods against a known, permitted clearing.

> **Before you start.** Open [`prac06_land_clearing.js`](../scripts/prac06_land_clearing.js) in the Code Editor: paste it from this page's [Full scripts](#full-scripts) section (or from `scripts/`) into a new script, then **Save as** in your Owner repository. Set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top (the same number as in `prac00`). Keep a results log (a document or spreadsheet) open for every number you record.

> **Read first (about 15 min).** Before you start, read these summary notes in the *Article review reading list and summary notes* (Learnline, and [reference/article-review-notes.md](../reference/article-review-notes.md)):
>
> - **2.4 Thomas et al. (2024)**, *Poor compliance and exemptions facilitate ongoing deforestation*
>
> **Carry these ideas into the prac:**
>
> - Satellite clearing maps become policy evidence when they are compared with permits, exemptions and EPBC Act referrals (Thomas et al.).
> - Choices such as the canopy threshold, the minimum patch size (Thomas et al. used clearing larger than 20 ha) and how you separate clearing from fire or regrowth change the totals you report.
> - "Potentially non-compliant" is not a legal finding: be clear about what a map can and cannot show.

## 1. Concept notes

**Why it matters.** Clearing of native vegetation is the main driver of habitat loss and fragmentation in Australia (Evans, 2016). Much of the habitat lost for threatened species has had little regulatory scrutiny (Ward et al., 2019). In the NT, clearing generally requires approval: under the *Planning Act 1999* on freehold land, and under the *Pastoral Land Act 1992* on pastoral leases. Agricultural development in the Douglas–Daly, Katherine and Ord regions has made clearing a live policy issue. Satellite monitoring supports approvals, compliance checks and national greenhouse accounting.

**What counts as clearing?** Clearing is the removal of woody vegetation (trees and shrubs) that persists. Remote sensing must separate it from three other things:

- **Fire:** NBR and NDVI drop, then recover within one wet season.
- **Drought:** temporary greenness loss.
- **Crop and pasture cycles:** land that is already cleared changing state.

The usual tools to separate them are *persistence rules* (the low NDVI must persist into the next year), *bare-soil indices*, and a baseline mask of woody vegetation.

```math
\mathrm{BSI}=\frac{(\rho_{SWIR1}+\rho_{Red})-(\rho_{NIR}+\rho_{Blue})}{(\rho_{SWIR1}+\rho_{Red})+(\rho_{NIR}+\rho_{Blue})}
```

**Defining forest in a savanna.** Hansen Global Forest Change defines trees as vegetation taller than 5 m. The canopy-cover threshold is the user's choice, and in open woodland (10–30 % cover) that choice decides the answer.

**Minimum mapping unit (MMU).** Patches below the MMU (here 1 ha) are dropped, which reduces noise but omits small clearing.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Historic loss | Hansen Global Forest Change v1.12 loss year | Consistent global annual tree-cover loss from 2001; the canopy threshold must be chosen | National mapping (e.g. SLATS) | Hansen et al. (2013) |
| Recent clearing | Sentinel-2 dry-season NDVI drop + bare-soil rise + still low next year | Clearing removes canopy permanently; the persistence rule separates it from fire scars that recover | A single-date threshold (confuses fire and clearing) | Singh (1989); Tucker (1979) |
| Where clearing can occur | Woody baseline from Dynamic World | Restricts detection to pixels that were woody before | Hansen tree cover 2000 | Brown et al. (2022) |
| Minimum mapping unit | connectedPixelCount, patches ≥ 100 pixels (1 ha) | Removes isolated noisy pixels; the MMU changes the patch statistics, so state it | No MMU; morphological filters | Saura (2002) |
| Area of clearing (Part D step 2) | Stratified random sample of cleared and not-cleared land (`prac04c`), labelled from Sentinel-2 before and after; area-weighted estimators with 95 % confidence intervals | Rule-based clearing maps miss some clearing and include some fire scars; a sample estimates the real cleared area and its uncertainty | The Sentinel-2 pixel count only | Olofsson et al. (2014) |
| Reporting | Patch polygons with area and year; area per patch-size class | Evidence that can be checked against approvals and the 20 ha cut-off used in compliance studies | Pixel counts only | Thomas et al. (2024); Olofsson et al. (2014) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

**The teaching example: a known clearing.** Parts A–C run on a 13 × 13 km box on the Daly River around pastoral land clearing permit **PLC21/02, Claravale Station** (NT Portion 1169): 11 areas, **926.85 ha**, lodged 9 July 2021 and approved **13 September 2021** (Northern Territory Government, 2026). On the neighbouring Claravale Farm (freehold land, NT Portion 1188), the ABC's 7.30 reported in January 2023 that satellite images showed almost 200 ha cleared without approval between July and September 2021, and that approval was granted on 23 September 2021 for land already cleared (ABC News, 2023; Beef Central, 2025). The NT Government took legal action against the Farm's owners in November 2023 under the *Planning Act 1999* and settled the case in March 2025 (Beef Central, 2025). That case concerns the Farm, not permit PLC21/02 on the Station, which was approved before the clearing it permits. More clearing on Claravale Station and Farm was approved in 2025 and began in June 2026 (Northern Land Council, 2026), after the years this prac analyses (Hansen loss to 2024, Sentinel-2 composites to 2024). The permit outline comes from the NT Government's open dataset of permitted clearing areas and is built into the script. A permit shows where clearing is *allowed*; it does not say when, or whether, each part was cleared. Finding that out is the point of Part C.

**Part A – Historic loss (Hansen, 2001–2024; your tile: your clearing period only).**

1. In the `RUN ON` section leave `USE_MY_TILE = false` (the teaching example). Click **Run**.
2. In the Console, read `Running on` (it should say `teaching example: Claravale, Daly River (permit PLC21/02)`), `Study area (ha)` (about 17,200 ha) and `A: Hansen loss years summarised` (2001–2024). Record them in your results log.
3. Turn on the layers `A: Tree cover 2000 (%)` and `A: Hansen loss year`. Read the column chart titled `A: Hansen tree cover loss (ha), canopy >= ` followed by the threshold (20%), and the line `A: Hansen loss total (ha) in the years summarised`. Record the total and the three years with the most loss.
   - Check: the total is the sum of the chart's columns, and it is smaller than `Study area (ha)`.
4. Turn on `A: Landsat dNDVI 2005→2023` (red = NDVI fell, blue = NDVI rose). Zoom to two places with Hansen loss and note whether they are red.
5. Set `TREE_COVER_THRESHOLD` (Part A) to 10, click **Run**, and record `A: Hansen loss total (ha) in the years summarised`. Repeat with 30 and 50, then set it back to 20.
   - Check: the total can only stay the same or fall as the threshold rises, because a higher threshold keeps fewer pixels as "forest".

> **Reading link (notes 2.4, Thomas et al. 2024).** Clearing totals depend on the loss map. In step 5 of Part A, see how the area changes between the 10, 30 and 50 % canopy thresholds: many Daly savanna woodlands sit close to 20 % cover, so the threshold alone can move your estimate a long way.

**Part B – Annual clearing detection with Sentinel-2.** Clearing in year *t* needs the composite of year *t* − 1 (before) and year *t* + 1 (the persistence rule). The teaching example builds composites for 2019–2024 and so detects clearing in 2020–2023, which includes the 2021 clearing. With `USE_MY_TILE = true` the script builds composites from `MY_CLEARING_START` − 1 to `MY_CLEARING_START` + 5 and detects clearing exactly in your clearing period (`MY_CLEARING_START` to `MY_CLEARING_START` + 4, i.e. 2019–2023 or 2020–2024). The Console line `B: Sentinel-2 composite years` shows both ranges.

1. Read `B: Sentinel-2 scenes per dry-season composite (year: number of scenes)`. Record the count for each year.
   - Check: every year has at least one scene. A 0 means that year's composite is empty and the clearing results for it (and for the year after) are not valid. (The Earth Engine catalogue warns that 2017–2018 Sentinel-2 surface reflectance is not yet global; a staff test found 6–37 scenes per pixel over the Daly catchment in May–Sep 2018.)
2. Read the rules in the script's Part B (no edits needed): `NDVI_DROP` (NDVI fell by more than 0.20), `NDVI_LOW` (NDVI below 0.30), `BSI_RISE` (BSI rose by more than 0.05) and `PERSIST` (NDVI still below 0.35 the next year), inside the woody baseline (Dynamic World trees in the first composite year). Patches smaller than about 1 ha (100 pixels) are removed.
3. Turn on `B: S2 clearing year`. Read the chart `B: Sentinel-2 clearing detected (ha)` and the line `B: Sentinel-2 clearing total (ha), all detected years`, and record them.
   - Note: on the Map, the 1 ha minimum patch size is worked out at the zoom level you are viewing, so small patches can appear or disappear as you zoom. The printed and exported numbers are all computed at 10 m and do not change with zoom.
4. Read `Number of clearing patches >= 1 ha`, `B: Clearing (ha) in patches 1–20 ha`, `B: Clearing (ha) in patches >= 20 ha` and the two `B: Share (%) …` lines. Record them.
   - Check: the two shares add up to 100 %, and the two areas add up to about the clearing total from step 3 (not exactly: patch areas come from polygons, and touching pixels cleared in different years form separate patches).
   - If these patch lines time out (the Console shows an error instead of a number), start the patch export in step 6 and open the shapefile in a GIS.
5. Turn on `B: 10 largest patches (cyan)` and the satellite basemap (top right of the Map). Open `B: 10 largest patches (area_ha, clear_year, centroid lon/lat)` in the Console; for three patches, type the lat, lon into the Code Editor search box or zoom to the cyan outline, and record what replaced the woodland (cropping, pasture, mining, infrastructure).
6. Open the **Tasks** tab and start `Prac06_S2_clearing_patches_example` (shapefile to Drive) and `Prac06_patches_asset_example` (Earth Engine asset). `Prac06_Hansen_lossyear_example` is the Hansen loss-year GeoTIFF.

**Part C – Check against the known clearing (teaching example only).** Part C runs only while `USE_MY_TILE = false`.

1. Turn on `C: Permit PLC21/02 (magenta outline)` and the satellite basemap. Read `C: Permit PLC21/02 area (ha) from its outline (926.85 ha on the permit)` and record it.
   - Check: it is about 927–929 ha (the outline in the script is simplified to 5 m).
2. Read the chart `C: Hansen loss inside permit PLC21/02 (ha)` and the lines `C: Hansen loss inside the permit (ha), all years`, `… 2021 only` and `C: Share (%) of the permit area that Hansen shows as lost`. Record them. In which year does Hansen show the most loss inside the permit?
3. Read the chart `C: Sentinel-2 clearing inside permit PLC21/02 (ha)` and the lines `C: Sentinel-2 clearing inside the permit (ha), all detected years` and `C: Share (%) of the permit area that Sentinel-2 detects`. Record them. Each composite covers 1 June – 30 September, so clearing during the 2021 dry season can appear as 2021 or 2022: the 2021 composite can mix images from before and after the clearing.
   - Check: both shares are between 0 and 100 %, and the clearing inside the permit is not more than `B: Sentinel-2 clearing total (ha), all detected years`.
4. Read `C: Sentinel-2 clearing outside the permit, inside the box (ha)`. Find two places with Sentinel-2 clearing outside the magenta outline and look at them on the satellite basemap. Record what you think each is. It could be clearing under another approval (for example freehold land under the *Planning Act*), a fire scar or seasonal change the rules did not remove, or clearing that no permit covers. A map alone cannot tell you which.

**Part D – Your tile** (assessment work: can be finished after class).

1. Set `USE_MY_TILE = true` and click **Run**. Check that `Running on` shows your tile ID (the same as in prac00), `Study area (ha)` is about 40,000 ha (a 20 km tile is 400 km²), `A: Hansen loss years summarised` is your clearing period and `B: Sentinel-2 composite years` detects clearing in exactly your clearing period. Repeat Part A steps 3–4 and Part B steps 1–5, and record every number in your results log (Part C does not run on your tile). Start the exports, which now end in `_mytile`.
   - Check: `A: Hansen loss total (ha) in the years summarised` and `B: Sentinel-2 clearing total (ha), all detected years` are both smaller than `Study area (ha)`.
2. **Area-adjusted clearing** (required if clearing is part 2 of your AT4 oral; otherwise optional; about 40 minutes). The Sentinel-2 total is a pixel count from fixed rules. Run the task `Prac06_patches_asset_mytile` (the asset `Prac06_clearing_patches_mytile`), then use `prac04c` exactly as in Prac 04, Activity 4.3 steps 1–5, with `MAP_SOURCE = 'clearing'` and this asset in `MAP_ASSET`. The sample has 25 points in the cleared patches and 50 elsewhere in your tile; the cleared class is below the 50–100 points that Olofsson et al. (2014) recommend for a rare class such as clearing, so say so when you report it (see the sample-size note in Prac 04, Activity 4.3). For each point decide whether woody vegetation inside the square was cleared during your clearing period, by comparing `Ref: Sentinel-2 Jun–Sep <year before>` with `Ref: Sentinel-2 Jun–Sep <year after>`. A fire scar that has re-grown, or land that was already cleared before the period, is `Not cleared`. Record `5: Cleared area (ha): mapped …; estimated … ± …` and the user's and producer's accuracy of `Cleared`.
   - Check: the mapped cleared area is close to `B: Sentinel-2 clearing total (ha), all detected years` (the patches are the same pixels, drawn as polygons).

> **Reading link (notes 2.4, Thomas et al. 2024).** The persistence rule (`PERSIST`, NDVI still below 0.35 the next year) is how you separate permanent clearing from fire scars, the limitation flagged in the notes. Thomas et al. assessed only clearing larger than 20 ha: step 4 of Part B prints how much of your tile's clearing is in patches of 1–20 ha that such a study would miss. Your exported patches (step 6) are the kind of evidence that can be compared with permits and threatened species habitat.

**Key code** (copied from [`prac06_land_clearing.js`](../scripts/prac06_land_clearing.js); run the full script for the complete workflow):

```javascript
// ---------- RUN ON: the teaching example, or MY TILE ----------
// false = the teaching example used in class. true = your own tile and years (assessment work).
// Nothing else needs editing to switch: every section below uses AREA and the years set here.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile
// Teaching example: a 13 × 13 km box (about 17,200 ha) around clearing permit PLC21/02, Claravale Station, Daly River.
var TEACHING_AREA = ee.Geometry.Rectangle([131.70, -14.21, 131.82, -14.09]);
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Claravale, Daly River (permit PLC21/02)');
// ...
var NDVI_DROP = 0.20, NDVI_LOW = 0.30, BSI_RISE = 0.05, PERSIST = 0.35;   // EDIT: all NDVI/BSI units (unitless)
var clearingYear = ee.Image(0);   // start with 0 everywhere = "not cleared"
// Client-side loop over the middle years (all but the first and last in YEARS): each needs a year before AND a year after.
for (var i = 1; i < YEARS.length - 1; i++) {
  var prev = composites[i - 1], cur = composites[i], next = composites[i + 1];
  var cleared = prev.select('NDVI').subtract(cur.select('NDVI')).gt(NDVI_DROP)   // big NDVI drop
    .and(cur.select('NDVI').lt(NDVI_LOW))                                       // now low NDVI
    .and(cur.select('BSI').subtract(prev.select('BSI')).gt(BSI_RISE))           // more bare soil
    .and(next.select('NDVI').lt(PERSIST))                                       // still low next year
    .and(woodyBase);                                                             // was woody in the first year
  // Record the year only if the pixel has not already been flagged — keeps the FIRST clearing year.
  clearingYear = clearingYear.where(cleared.and(clearingYear.eq(0)), YEARS[i]);
}
clearingYear = clearingYear.selfMask().rename('clear_year');   // selfMask hides the 0 (never cleared) pixels
```

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT4.

**Core**

1. How does total Hansen loss change with the canopy threshold? What does that say about "forest" in a savanna?
2. Why is the persistence rule essential in the Top End?
3. Compare Hansen and Sentinel-2 results for the same years (your clearing period). Where do they disagree, and why (resolution, definitions, thresholds)?
4. What replaced the woodland in the three largest patches (cropping, pasture, mining, infrastructure)?
5. (Part C) How much of the permit PLC21/02 area does each method find, and in which years? Give two reasons why neither finds all of it.
6. (Part D step 2, if you did it) Is the estimated cleared area larger or smaller than the Sentinel-2 total, and what does the error matrix say about missed clearing and fire scars?

**Extension (ENV506)**

1. Calibrate `NDVI_DROP` and `BSI_RISE` with 30 cleared and 30 uncleared points you digitise yourself, choosing the values that maximise F1.
2. In Part D step 2, most of the uncertainty usually comes from clearing missed in the large not-cleared stratum. Add a third stratum (a 100 m buffer around your patches) by editing `prac04c`, and compare the confidence interval of the estimated cleared area with the two-stratum design.
3. Design a monthly near-real-time clearing alert for an NT regulator. Specify the latency, MMU and acceptable false-alarm rate, and justify each against the legal and compliance context.

## 4. Link to summative assessment

- **AT4 (oral), part 2 — clearing (or fire, Prac 07):** the clearing in your tile over your clearing period (Part D, `USE_MY_TILE = true`: Hansen and Sentinel-2 totals, patch sizes and what replaced the woodland, and the area-adjusted cleared area with its 95 % confidence interval from Part D step 2), and clearing as a driver of change. For regrowth over the same years, use the LandTrendr regrowth table from Prac 05 (Activity 5.2 step 4, run for your tile in step 7, which uses your clearing period as its change period).
- **AT2 and AT3:** Prac 06 is not part of the group topics; the group project uses Pracs 02–05.

## 5. Reading

- Hansen, M. C., et al. (2013). High-resolution global maps of 21st-century forest cover change. *Science, 342*, 850–853. https://doi.org/10.1126/science.1244693
- Evans, M. C. (2016). Deforestation in Australia: Drivers, trends and policy responses. *Pacific Conservation Biology, 22*(2), 130–150. https://doi.org/10.1071/PC15052
- Ward, M. S., et al. (2019). Lots of loss with little scrutiny: The attrition of habitat critical for threatened species in Australia. *Conservation Science and Practice, 1*, e117. https://doi.org/10.1111/csp2.117
- Olofsson, P., et al. (2014). Good practices for estimating area and assessing accuracy of land change. *Remote Sensing of Environment, 148*, 42–57. https://doi.org/10.1016/j.rse.2014.02.015
- Brown, C. F., et al. (2022). Dynamic World, near real-time global 10 m land use land cover mapping. *Scientific Data, 9*, 251. https://doi.org/10.1038/s41597-022-01307-4
- Thomas, H., Ward, M., Simmonds, J., Taylor, M., & Maron, M. (2024). Poor compliance and exemptions facilitate ongoing deforestation. *Conservation Biology*, e14354. https://doi.org/10.1111/cobi.14354 (article review notes)
- Singh, A. (1989). Digital change detection techniques using remotely-sensed data. *International Journal of Remote Sensing, 10*(6), 989–1003. https://doi.org/10.1080/01431168908903939
- Tucker, C. J. (1979). Red and photographic infrared linear combinations for monitoring vegetation. *Remote Sensing of Environment, 8*(2), 127–150. https://doi.org/10.1016/0034-4257(79)90013-0
- ABC News. (2023, 11 January). *Images suggest land being cleared for cotton farming before permits granted.* https://www.abc.net.au/news/2023-01-11/land-cleared-for-cotton-farming-northern-territory/101651092
- Beef Central. (2025, 19 March). *NT Govt settles Claravale Farm land clearing case.* https://www.beefcentral.com/?p=239843
- Northern Land Council. (2026, 14 July). *"Our voices have been ignored": Traditional Owners stand up against Claravale land clearing.* https://www.nlc.org.au/our-voices-have-been-ignored-traditional-owners-stand-up-against-claravale-land-clearing
- Northern Territory Government. (2026). *Areas of pastoral land permitted to clear under the Pastoral Land Act* [Data set; downloaded 29 December 2026]. NTG Open Data Portal. CC BY 4.0. https://data.nt.gov.au/dataset/areas-of-pastoral-land-permitted-to-clear-under-the-pastoral-land-act
- Saura, S. (2002). Effects of minimum mapping unit on land cover data spatial configuration and composition. *International Journal of Remote Sensing, 23*(22), 4853–4880. https://doi.org/10.1080/01431160110114493

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac06_land_clearing.js</strong> (380 lines)</summary>

```javascript
/**** Prac 06 — Land clearing: historic and recent clearing in the Daly Basin (Northern Territory)
 * Part A: historic tree-cover loss (Hansen Global Forest Change, 2001–2024) + Landsat cross-check.
 * Part B: annual clearing detection with Sentinel-2 dry-season composites → clearing patches
 *         (teaching example: composites 2019–2024, clearing detected 2020–2023; your tile: your clearing period).
 * Part C (teaching example only): check Parts A and B against a known clearing: pastoral land clearing permit
 *         PLC21/02, Claravale Station on the Daly River (926.85 ha, approved 13 Sep 2021).
 * Context: in the NT, clearing native vegetation generally needs approval — under the Planning Act 1999
 * (freehold land) or the Pastoral Land Act 1992 (pastoral leases). Satellite monitoring supports compliance
 * and reporting.
 * Run entirely in the GEE Code Editor.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks how much woody vegetation has been cleared in the teaching area (or in your own tile), and when.
 *   Part A summarises a global tree-cover loss product (Hansen) per year and checks it against Landsat NDVI.
 *   Part B builds our own rule-based clearing map from Sentinel-2 dry-season NDVI and a bare soil index,
 *   then turns cleared pixels into patch polygons that could be checked against clearing approvals.
 *   Part C does that check for the teaching example: how much of a permitted clearing area each method finds.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in MY ALLOCATION. USE_MY_TILE (RUN ON section): false = teaching example,
 *       true = your tile and your clearing period (MY_CLEARING_START to MY_CLEARING_START + 4).
 *       Optional EDIT lines: TREE_COVER_THRESHOLD (Part A) and the four clearing thresholds
 *       NDVI_DROP, NDVI_LOW, BSI_RISE, PERSIST (Part B).
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for charts and patch counts, turn layers on/off in the Map's Layers list,
 *       and start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: study area outline, Hansen tree cover 2000 and loss year, Landsat dNDVI 2005→2023, Sentinel-2 NDVI in the
 *     first and last composite years, Sentinel-2 clearing year, clearing patch outlines and the 10 largest patches.
 *   - Console: years used, Sentinel-2 scenes per composite, column charts of Hansen loss (ha/yr) and Sentinel-2
 *     clearing (ha/yr) with totals, number of patches ≥ 1 ha, area and share in patches 1–20 ha and ≥ 20 ha,
 *     and a table of the 10 largest patches with centroid lon/lat.
 *   - Part C (teaching example): the permit outline (magenta), Hansen and Sentinel-2 clearing inside the permit per
 *     year, the share of the permit area each method finds, and Sentinel-2 clearing in the box outside the permit.
 *
 * DATA:
 *   - Hansen Global Forest Change v1.12, UMD/hansen/global_forest_change_2024_v1_12, 30 m, 2000–2024.
 *   - Landsat 5 C2 L2 (LANDSAT/LT05/C02/T1_L2) for 2005 and Landsat 8/9 C2 L2 (LANDSAT/LC08/C02/T1_L2,
 *     LANDSAT/LC09/C02/T1_L2) for 2023, 30 m, dry season May–Sep.
 *   - Sentinel-2 surface reflectance, COPERNICUS/S2_SR_HARMONIZED, 10 m (20 m for B11), Jun–Sep of each year in YEARS.
 *   - Cloud Score+, GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED, 10 m, matched to each Sentinel-2 image.
 *   - Dynamic World, GOOGLE/DYNAMICWORLD/V1, 10 m, May–Sep of the first composite year (tree probability, woody baseline).
 *   - Permit PLC21/02 outline (Part C): from "Areas of pastoral land permitted to clear under the Pastoral Land Act",
 *     Northern Territory Government, data.nt.gov.au (downloaded 29 Dec 2026), CC BY 4.0. Its 11 polygons are copied
 *     into this script (simplified to 5 m; 928.6 ha), so no asset is needed. The permit was lodged 9 Jul 2021 and
 *     approved 13 Sep 2021. Separately, on the neighbouring Claravale Farm (freehold, NT Portion 1188), the ABC reported
 *     (Jan 2023) almost 200 ha cleared without approval between July and September 2021; the NT Government took legal
 *     action in Nov 2023 and settled the case in Mar 2025. That case concerns the Farm, not permit PLC21/02. More clearing
 *     on Claravale Station and Farm was approved in 2025 and began in Jun 2026, after the years analysed here (to 2024).
 *
 * LINKS: pracs/prac06-monitoring-land-clearing.md (course repository). Feeds Prac 06 and AT4 (the clearing option).
 *
 * KEY GEE IDEAS:
 *   - Grouped reducers: Reducer.sum().group() inside reduceRegion gives area per class (here per year).
 *   - ee.Image.pixelArea() to turn pixel counts into hectares (scale matters: 30 m vs 10 m).
 *   - A client-side JavaScript for loop that builds a server-side image with .where().
 *   - reduceToVectors to turn a raster into polygons; Export.image/Export.table to Drive and Assets.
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
// Teaching example: a 13 × 13 km box (about 17,200 ha) around clearing permit PLC21/02, Claravale Station, Daly River.
var TEACHING_AREA = ee.Geometry.Rectangle([131.70, -14.21, 131.82, -14.09]);
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Claravale, Daly River (permit PLC21/02)');
// Years. Your clearing period is MY_CLEARING_START to MY_CLEARING_START + 4 (from MY ALLOCATION).
//   Part A (Hansen): teaching example = all loss years 2001–2024; your tile = your clearing period only.
//   Part B (Sentinel-2): clearing in year t needs the composite of year t − 1 (before) and year t + 1 (persistence),
//   so the composites run from one year before to one year after the years you want detected.
//   Teaching example: composites 2019–2024, clearing detected 2020–2023 (the permitted clearing was in 2021).
//   Your tile: composites (MY_CLEARING_START − 1) to (MY_CLEARING_START + 5), clearing detected exactly in your period.
var PERIOD_FIRST = USE_MY_TILE ? MY_CLEARING_START : 2001;       // first Hansen loss year summarised
var PERIOD_LAST = USE_MY_TILE ? MY_CLEARING_START + 4 : 2024;    // last Hansen loss year summarised (v1.12 ends 2024)
var YEARS = USE_MY_TILE ? rangeC(MY_CLEARING_START - 1, MY_CLEARING_START + 5) : rangeC(2019, 2024);   // S2 composite years
print('A: Hansen loss years summarised', PERIOD_FIRST + '–' + PERIOD_LAST);
print('B: Sentinel-2 composite years', YEARS[0] + '–' + YEARS[YEARS.length - 1],
      'clearing detected for', YEARS[1] + '–' + YEARS[YEARS.length - 2]);

// ---------- 1 Study area ----------
// Draw the outline of AREA, and prepare a pixel-area image used for all area totals.
Map.centerObject(AREA, 12);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // paint draws the outline only (width 2 px)
var areaHa = ee.Image.pixelArea().divide(1e4);   // each pixel's area in m², ÷ 10 000 = hectares
// Size of the study area, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// =====================================================================
// PART A — Historic loss (Hansen GFC)
// =====================================================================
// Hansen GFC is a ready-made global map of tree-cover loss per year. We first decide what counts as
// "forest" in 2000, keep loss only in those pixels and in the years PERIOD_FIRST–PERIOD_LAST, then total the hectares lost each year.
var GFC_ID = 'UMD/hansen/global_forest_change_2024_v1_12';   // loss years 2001–2024; check the catalogue for a newer version
var gfc = ee.Image(GFC_ID).clip(AREA);
var TREE_COVER_THRESHOLD = 20;   // % canopy cover in 2000 — savanna woodland is often 10–50 %
// TREE_COVER_THRESHOLD is a starting value — test others (see the first Q below).
var forest2000 = gfc.select('treecover2000').gte(TREE_COVER_THRESHOLD);   // 1 = "forest" in 2000
// lossyear is 1–24 (= 2001–2024); keep only loss in the years PERIOD_FIRST–PERIOD_LAST.
var inPeriod = gfc.select('lossyear').gte(PERIOD_FIRST - 2000).and(gfc.select('lossyear').lte(PERIOD_LAST - 2000));
var loss = gfc.select('loss').and(forest2000).and(inPeriod);            // 1 = forest in 2000, lost in the period
var lossYear = gfc.select('lossyear').updateMask(loss).add(2000);       // lossyear + 2000 = the calendar year

Map.addLayer(gfc.select('treecover2000'), {min: 0, max: 80, palette: ['white', 'darkgreen']}, 'A: Tree cover 2000 (%)', false);
Map.addLayer(lossYear, {min: PERIOD_FIRST, max: PERIOD_LAST, palette: ['yellow', 'orange', 'red']}, 'A: Hansen loss year');

// Grouped reducer: band 0 = area (ha) to sum, band 1 = lossyear used as the group label.
// Result is a list of {year, sum} dictionaries. scale 30 = Hansen pixel size; maxPixels lifts the default limit.
var lossByYear = areaHa.updateMask(loss).addBands(gfc.select('lossyear')).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}),
  geometry: AREA, scale: 30, maxPixels: 1e10});
// Convert the list of groups into a FeatureCollection (one feature per year) so it can be charted.
var lossFc = ee.FeatureCollection(ee.List(lossByYear.get('groups')).map(function(g) {
  g = ee.Dictionary(g);
  return ee.Feature(null, {year: ee.Number(g.get('year')).add(2000), area_ha: g.get('sum')});
}));
print(ui.Chart.feature.byFeature(lossFc, 'year', 'area_ha').setChartType('ColumnChart')
  .setOptions({title: 'A: Hansen tree cover loss (ha), canopy >= ' + TREE_COVER_THRESHOLD + '%', legend: {position: 'none'}}));
print('A: Hansen loss total (ha) in the years summarised', lossFc.aggregate_sum('area_ha'));

// Landsat cross-check: dry-season NDVI 2005 vs 2023
// An independent check on Hansen: where woody cover was removed, dry-season NDVI should drop between the two dates.
// prepLs takes the NIR and red band names as arguments because Landsat 5 and 8/9 number them differently.
function prepLs(img, nir, red) {
  var qa = img.select('QA_PIXEL');
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));   // bit 1 = dilated cloud, 3 = cloud, 4 = shadow; 0 = clear
  var sr = img.select('SR_B.').multiply(0.0000275).add(-0.2);   // all SR bands (regex); C2 scale × 0.0000275, offset −0.2
  return sr.normalizedDifference([nir, red]).rename('NDVI').updateMask(mask);   // NDVI is unitless, −1 to 1
}
// Median of all clear dry-season (May–Sep) images in each year: less cloud and a robust "typical" value.
var ndvi2005 = ee.ImageCollection('LANDSAT/LT05/C02/T1_L2').filterBounds(AREA).filterDate('2005-05-01', '2005-10-01')
  .map(function(i) { return prepLs(i, 'SR_B4', 'SR_B3'); }).median();   // Landsat 5: B4 = NIR, B3 = red
var ndvi2023 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
  // Landsat 8/9: B5 = NIR, B4 = red
  .filterBounds(AREA).filterDate('2023-05-01', '2023-10-01').map(function(i) { return prepLs(i, 'SR_B5', 'SR_B4'); }).median();
// Red = NDVI fell (possible clearing), blue = NDVI rose.
Map.addLayer(ndvi2023.subtract(ndvi2005).clip(AREA), {min: -0.4, max: 0.4, palette: ['#b2182b', '#f7f7f7', '#2166ac']}, 'A: Landsat dNDVI 2005→2023', false);

// =====================================================================
// PART B — Annual clearing detection with Sentinel-2 (composite years in YEARS)
// =====================================================================
// Build one cloud-free dry-season composite per year, apply simple change rules year to year,
// then clean the result (minimum patch size) and convert it to polygons.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');   // per-pixel cloud scores for Sentinel-2
// s2Dry(year): median NDVI and BSI composite for 1 June – 30 September of that year (mid/late dry season, few clouds).
// The number of Sentinel-2 scenes used is stored as 'n_scenes' and printed below (0 = an empty composite).
// Note: the Earth Engine catalogue warns that 2017–2018 Sentinel-2 surface reflectance is not yet global. A staff test
// found 6–37 scenes for every pixel of the Daly catchment in May–Sep 2018; still check the printed counts for your AREA.
function s2Dry(year) {
  var c = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA)
    .filterDate(ee.Date.fromYMD(year, 6, 1), ee.Date.fromYMD(year, 10, 1))   // 1 Jun – 30 Sep (end date exclusive)
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each S2 image
    .map(function(img) {
      // cs_cdf runs 0 (cloudy) to 1 (clear); keep ≥ 0.6 (a common starting value — test others).
      // ÷ 10000 converts S2 digital numbers to reflectance (0–1).
      var r = img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000);
      var ndvi = r.normalizedDifference(['B8', 'B4']).rename('NDVI');   // B8 = NIR, B4 = red
      // Bare Soil Index: ((SWIR1 + Red) − (NIR + Blue)) / ((SWIR1 + Red) + (NIR + Blue))
      // BSI rises when vegetation is replaced by bare soil. B11 = SWIR1, B2 = blue.
      var bsi = r.expression('((S + R) - (N + B)) / ((S + R) + (N + B))',
        {S: r.select('B11'), R: r.select('B4'), N: r.select('B8'), B: r.select('B2')}).rename('BSI');
      return ndvi.addBands(bsi);
    });
  // median per pixel: robust to leftover cloud and single burnt dates
  return c.median().clip(AREA).set('year', year).set('n_scenes', c.size());
}
var composites = YEARS.map(s2Dry);   // client-side JavaScript array of server-side images, one per year in YEARS
// Check: every year should have at least a few scenes. A 0 means that year's composite is empty and the
// clearing rules that use it will fail or return nothing.
print('B: Sentinel-2 scenes per dry-season composite (year: number of scenes)',
  ee.Dictionary.fromLists(YEARS.map(String), composites.map(function(img) { return img.get('n_scenes'); })));

// Woody vegetation baseline: Dynamic World tree probability in the first composite year (YEARS[0])
// Mean 'trees' probability > 0.4 = woody (a starting value — test others). Only woody pixels can be "cleared".
var woodyBase = ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(AREA)
  .filterDate(ee.Date.fromYMD(YEARS[0], 5, 1), ee.Date.fromYMD(YEARS[0], 10, 1)).select('trees').mean().gt(0.4).clip(AREA);

// Rules (teaching thresholds — test them!):
//  cleared in year t if NDVI fell by > 0.20 from year t−1, NDVI(t) < 0.30, BSI rose by > 0.05,
//  AND NDVI stays below 0.35 in year t+1 (persistence, separates clearing from fire scars).
var NDVI_DROP = 0.20, NDVI_LOW = 0.30, BSI_RISE = 0.05, PERSIST = 0.35;   // EDIT: all NDVI/BSI units (unitless)
var clearingYear = ee.Image(0);   // start with 0 everywhere = "not cleared"
// Client-side loop over the middle years (all but the first and last in YEARS): each needs a year before AND a year after.
for (var i = 1; i < YEARS.length - 1; i++) {
  var prev = composites[i - 1], cur = composites[i], next = composites[i + 1];
  var cleared = prev.select('NDVI').subtract(cur.select('NDVI')).gt(NDVI_DROP)   // big NDVI drop
    .and(cur.select('NDVI').lt(NDVI_LOW))                                       // now low NDVI
    .and(cur.select('BSI').subtract(prev.select('BSI')).gt(BSI_RISE))           // more bare soil
    .and(next.select('NDVI').lt(PERSIST))                                       // still low next year
    .and(woodyBase);                                                             // was woody in the first year
  // Record the year only if the pixel has not already been flagged — keeps the FIRST clearing year.
  clearingYear = clearingYear.where(cleared.and(clearingYear.eq(0)), YEARS[i]);
}
clearingYear = clearingYear.selfMask().rename('clear_year');   // selfMask hides the 0 (never cleared) pixels
// Minimum mapping unit ~1 ha (100 S2 pixels)
// connectedPixelCount counts each patch's pixels (up to 200; true = 8-neighbour connection); drop patches < 100 px.
// WARNING: on the Map, connectedPixelCount is worked out at the zoom level you are viewing, so the MMU you see on screen
// can differ from the printed and exported results, which are all computed at scale 10 m.
clearingYear = clearingYear.updateMask(clearingYear.connectedPixelCount(200, true).gte(100));

Map.addLayer(composites[0].select('NDVI'), {min: 0, max: 0.8, palette: ['brown', 'white', 'green']}, 'B: S2 NDVI first year (' + YEARS[0] + ')', false);
Map.addLayer(composites[YEARS.length - 1].select('NDVI'), {min: 0, max: 0.8, palette: ['brown', 'white', 'green']}, 'B: S2 NDVI last year (' + YEARS[YEARS.length - 1] + ')', false);
Map.addLayer(clearingYear, {min: YEARS[1], max: YEARS[YEARS.length - 2], palette: ['#fee08b', '#fdae61', '#f46d43', '#d73027', '#a50026', '#67001f']}, 'B: S2 clearing year');

// Area per year
// Same grouped-reducer pattern as Part A, but at scale 10 (Sentinel-2 pixel size).
// tileScale 8 splits the work into smaller tiles so the calculation does not run out of memory.
var clearByYear = areaHa.addBands(clearingYear).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}),
  geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 8});
var clearFc = ee.FeatureCollection(ee.List(clearByYear.get('groups')).map(function(g) {
  g = ee.Dictionary(g);
  return ee.Feature(null, {year: g.get('year'), area_ha: g.get('sum')});
}));
print(ui.Chart.feature.byFeature(clearFc, 'year', 'area_ha').setChartType('ColumnChart')
  .setOptions({title: 'B: Sentinel-2 clearing detected (ha)', legend: {position: 'none'}}));
print('B: Sentinel-2 clearing total (ha), all detected years', clearFc.aggregate_sum('area_ha'));

// Clearing patches as polygons (for compliance checks against approved clearing)
// reduceToVectors joins touching pixels with the same clear_year into one polygon (eightConnected = diagonals count).
// toInt() is needed because reduceToVectors works on integer images.
// If the patch statistics below time out in the Console, start the patch export (Tasks tab) and read the shapefile in a GIS.
var patches = clearingYear.toInt().reduceToVectors({geometry: AREA, scale: 10, geometryType: 'polygon',
  labelProperty: 'clear_year', eightConnected: true, maxPixels: 1e11, tileScale: 8})
  .map(function(f) { return f.set('area_ha', f.area(1).divide(1e4)); })   // polygon area in m² (1 m error margin) → ha
  .filter(ee.Filter.gte('area_ha', 1));                                    // keep patches ≥ 1 ha
// fillColor '00000000' = fully transparent fill, so only outlines show.
Map.addLayer(patches.style({color: 'black', fillColor: '00000000', width: 1}), {}, 'B: Clearing patches (outline)');
print('Number of clearing patches >= 1 ha', patches.size());

// Patch size classes: Thomas et al. (2024) assessed only clearing larger than 20 ha.
// How much of the clearing (in patches >= 1 ha) is in patches of 1–20 ha, which such a study would miss?
// Note: touching pixels cleared in different years form separate patches (one per clear_year).
var smallHa = ee.Number(patches.filter(ee.Filter.lt('area_ha', 20)).aggregate_sum('area_ha'));
var largeHa = ee.Number(patches.filter(ee.Filter.gte('area_ha', 20)).aggregate_sum('area_ha'));
var totalHa = smallHa.add(largeHa);
print('B: Clearing (ha) in patches 1–20 ha', smallHa);
print('B: Clearing (ha) in patches >= 20 ha', largeHa);
print('B: Share (%) of patch clearing in patches 1–20 ha',
  ee.Algorithms.If(totalHa.gt(0), smallHa.divide(totalHa).multiply(100), 'no patches >= 1 ha in AREA'));
print('B: Share (%) of patch clearing in patches >= 20 ha',
  ee.Algorithms.If(totalHa.gt(0), largeHa.divide(totalHa).multiply(100), 'no patches >= 1 ha in AREA'));

// The 10 largest patches: a separate cyan layer, and a table with each patch's centroid (lon/lat, degrees)
// so you can find it again (type the lat, lon into the Code Editor search box, or zoom there with the satellite basemap).
var largest10 = patches.sort('area_ha', false).limit(10);   // false = descending order
Map.addLayer(largest10.style({color: '00ffff', fillColor: '00ffff66', width: 2}), {}, 'B: 10 largest patches (cyan)');
var largest10Table = largest10.map(function(f) {
  var xy = f.geometry().centroid(1).coordinates();   // [lon, lat] of the patch centre
  return ee.Feature(null, {area_ha: ee.Number(f.get('area_ha')).round(), clear_year: f.get('clear_year'),
                           lon: xy.get(0), lat: xy.get(1)});
});
print('B: 10 largest patches (area_ha, clear_year, centroid lon/lat)', largest10Table);

// =====================================================================
// PART C — Check against a known clearing (teaching example only)
// =====================================================================
// Pastoral land clearing permit PLC21/02, Claravale Station (NT Portion 1169): 11 polygons, 926.85 ha on the permit,
// approved 13 Sep 2021. Source and licence: see DATA at the top. A permit says where clearing is ALLOWED, not when it
// happened: Part C asks how much of the permitted area each method finds, and in which years.
if (!USE_MY_TILE) {
  var KNOWN_PERMIT = ee.Geometry.MultiPolygon([
    [[131.73638, -14.121096], [131.737748, -14.122124], [131.742374, -14.124864], [131.740479, -14.126645], [131.732112, -14.126645], [131.731143, -14.125187], [131.730134, -14.125178], [131.724853, -14.123632], [131.724896, -14.121631], [131.725996, -14.121644], [131.72605, -14.118558], [131.731713, -14.118563], [131.73187, -14.119219], [131.732154, -14.119726], [131.732447, -14.120024], [131.733443, -14.12076], [131.7342, -14.121002], [131.73638, -14.121096]],
    [[131.748648, -14.130527], [131.748624, -14.138392], [131.749694, -14.139739], [131.749839, -14.140409], [131.74973, -14.141187], [131.748565, -14.143629], [131.747489, -14.144552], [131.746298, -14.144522], [131.745392, -14.143526], [131.745417, -14.141657], [131.745953, -14.141533], [131.747011, -14.140785], [131.747246, -14.140378], [131.747222, -14.139854], [131.746904, -14.139431], [131.746399, -14.139252], [131.74593, -14.139349], [131.74525, -14.139829], [131.744345, -14.139712], [131.742953, -14.13971], [131.743011, -14.134075], [131.742118, -14.131704], [131.74003, -14.13405], [131.739999, -14.136099], [131.738828, -14.136102], [131.735233, -14.131787], [131.73533, -14.129429], [131.736063, -14.128882], [131.74764, -14.128887], [131.748648, -14.130527]],
    [[131.757541, -14.145748], [131.760035, -14.149419], [131.758847, -14.149179], [131.756899, -14.148382], [131.755998, -14.147517], [131.754289, -14.146499], [131.752608, -14.146256], [131.75124, -14.14361], [131.75125, -14.142673], [131.753978, -14.140754], [131.754159, -14.140943], [131.754711, -14.141956], [131.755671, -14.1434], [131.757541, -14.145748]],
    [[131.786634, -14.134891], [131.783578, -14.137485], [131.777693, -14.137317], [131.776888, -14.136902], [131.776171, -14.136706], [131.775564, -14.1364], [131.782276, -14.127407], [131.784523, -14.130094], [131.785031, -14.130587], [131.788502, -14.131627], [131.786634, -14.134891]],
    [[131.774281, -14.142937], [131.775027, -14.14291], [131.775956, -14.142632], [131.776316, -14.142632], [131.776736, -14.142689], [131.778586, -14.143345], [131.777832, -14.144779], [131.772441, -14.153132], [131.770565, -14.151938], [131.766725, -14.150681], [131.765794, -14.150127], [131.771239, -14.142259], [131.772611, -14.14276], [131.774281, -14.142937]],
    [[131.781531, -14.158106], [131.779903, -14.15961], [131.778323, -14.158071], [131.777119, -14.15538], [131.776959, -14.155159], [131.775617, -14.154006], [131.774296, -14.153693], [131.779245, -14.146004], [131.784169, -14.14606], [131.784194, -14.153715], [131.783113, -14.1544], [131.782598, -14.154913], [131.782173, -14.155499], [131.781848, -14.156143], [131.781631, -14.15683], [131.781531, -14.158106]],
    [[131.774311, -14.157682], [131.774261, -14.160695], [131.767211, -14.160619], [131.760953, -14.157387], [131.764757, -14.151625], [131.765975, -14.152339], [131.769735, -14.153562], [131.77118, -14.154533], [131.772338, -14.155104], [131.774311, -14.157682]],
    [[131.767132, -14.162425], [131.767043, -14.167699], [131.766484, -14.167146], [131.765179, -14.165526], [131.764326, -14.165012], [131.763068, -14.164049], [131.761545, -14.163632], [131.760391, -14.163945], [131.759414, -14.164386], [131.758768, -14.164826], [131.758222, -14.165689], [131.758104, -14.166458], [131.758088, -14.167196], [131.757955, -14.167315], [131.757246, -14.16744], [131.754693, -14.16742], [131.752662, -14.167739], [131.755532, -14.16436], [131.75983, -14.158869], [131.766503, -14.162318], [131.767132, -14.162425]],
    [[131.778893, -14.162542], [131.778916, -14.164257], [131.775465, -14.164932], [131.774263, -14.164294], [131.77331, -14.166198], [131.774947, -14.166911], [131.774928, -14.168911], [131.778973, -14.168667], [131.779017, -14.1721], [131.776245, -14.172102], [131.77581, -14.171904], [131.774509, -14.171795], [131.770666, -14.170053], [131.769686, -14.169769], [131.768842, -14.1697], [131.768984, -14.162445], [131.778893, -14.162542]],
    [[131.76519, -14.16844], [131.7626, -14.17172], [131.761858, -14.171349], [131.760901, -14.171263], [131.760416, -14.171449], [131.760073, -14.172005], [131.75993, -14.172634], [131.759887, -14.173319], [131.75973, -14.173576], [131.759516, -14.173719], [131.759159, -14.173833], [131.757617, -14.173633], [131.756918, -14.173619], [131.75629, -14.173918], [131.75549, -14.174018], [131.754633, -14.173719], [131.753477, -14.172676], [131.753249, -14.17152], [131.753343, -14.171225], [131.754037, -14.170531], [131.754342, -14.169986], [131.754416, -14.169262], [131.757411, -14.169242], [131.758748, -14.168955], [131.759273, -14.168629], [131.759815, -14.167938], [131.759946, -14.167256], [131.759995, -14.166282], [131.760122, -14.166087], [131.761111, -14.16561], [131.76154, -14.165477], [131.762164, -14.165648], [131.763236, -14.166473], [131.764003, -14.166938], [131.76519, -14.16844]],
    [[131.753245, -14.177462], [131.754052, -14.177703], [131.757215, -14.177504], [131.758785, -14.177004], [131.759833, -14.177127], [131.760122, -14.177275], [131.760541, -14.177675], [131.761073, -14.178357], [131.76124, -14.178833], [131.761549, -14.179225], [131.761985, -14.181872], [131.758326, -14.182578], [131.753772, -14.181022], [131.749588, -14.179152], [131.744831, -14.178294], [131.74398, -14.177953], [131.749329, -14.17166], [131.749942, -14.172661], [131.750097, -14.173184], [131.750073, -14.173612], [131.749788, -14.174528], [131.749857, -14.175983], [131.749993, -14.176359], [131.750449, -14.176764], [131.751795, -14.177262], [131.752367, -14.17739], [131.753245, -14.177462]]
  ].map(function(ring) { return [ring]; }));
  Map.addLayer(ee.Image().paint(KNOWN_PERMIT, 0, 2), {palette: 'ff00ff'}, 'C: Permit PLC21/02 (magenta outline)');
  var permitHa = KNOWN_PERMIT.area(1).divide(1e4);
  print('C: Permit PLC21/02 area (ha) from its outline (926.85 ha on the permit)', permitHa.round());

  // C1 Hansen loss inside the permit, per year (same grouped reducer as Part A, over the permit only)
  var lossInPermit = areaHa.updateMask(loss).addBands(gfc.select('lossyear')).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}),
    geometry: KNOWN_PERMIT, scale: 30, maxPixels: 1e10});
  var lossInFc = ee.FeatureCollection(ee.List(lossInPermit.get('groups')).map(function(g) {
    g = ee.Dictionary(g);
    return ee.Feature(null, {year: ee.Number(g.get('year')).add(2000), area_ha: g.get('sum')});
  }));
  print(ui.Chart.feature.byFeature(lossInFc, 'year', 'area_ha').setChartType('ColumnChart')
    .setOptions({title: 'C: Hansen loss inside permit PLC21/02 (ha)', legend: {position: 'none'}}));
  var hansenInHa = ee.Number(lossInFc.aggregate_sum('area_ha'));
  print('C: Hansen loss inside the permit (ha), all years', hansenInHa.round());
  print('C: Hansen loss inside the permit (ha), 2021 only', ee.Number(lossInFc.filter(ee.Filter.eq('year', 2021)).aggregate_sum('area_ha')).round());
  print('C: Share (%) of the permit area that Hansen shows as lost', hansenInHa.divide(permitHa).multiply(100).round());

  // C2 Sentinel-2 clearing inside the permit, per year (same grouped reducer as Part B)
  var s2InPermit = areaHa.addBands(clearingYear).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}),
    geometry: KNOWN_PERMIT, scale: 10, maxPixels: 1e11, tileScale: 8});
  var s2InFc = ee.FeatureCollection(ee.List(s2InPermit.get('groups')).map(function(g) {
    g = ee.Dictionary(g);
    return ee.Feature(null, {year: g.get('year'), area_ha: g.get('sum')});
  }));
  print(ui.Chart.feature.byFeature(s2InFc, 'year', 'area_ha').setChartType('ColumnChart')
    .setOptions({title: 'C: Sentinel-2 clearing inside permit PLC21/02 (ha)', legend: {position: 'none'}}));
  var s2InHa = ee.Number(s2InFc.aggregate_sum('area_ha'));
  print('C: Sentinel-2 clearing inside the permit (ha), all detected years', s2InHa.round());
  print('C: Share (%) of the permit area that Sentinel-2 detects', s2InHa.divide(permitHa).multiply(100).round());
  // Clearing detected in the box but outside this permit: other land or other approvals (e.g. freehold land under the
  // Planning Act), regrowth or fire mistaken for clearing, or clearing that no permit covers. Check it in imagery.
  print('C: Sentinel-2 clearing outside the permit, inside the box (ha)',
    ee.Number(clearFc.aggregate_sum('area_ha')).subtract(s2InHa).round());
}

// ---------- Export (Parts A and B) ----------
// Three exports — start each in the Tasks tab. Names end in 'example' or 'mytile' so the two runs do not overwrite each other.
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';
// 1) Hansen loss year as a GeoTIFF: Int16 keeps the file small; scale 30 m;
//    crs EPSG:3577 = GDA94 / Australian Albers (equal-area, metres, valid for the whole NT); maxPixels lifts the default limit.
Export.image.toDrive({image: lossYear.toInt16(), description: 'Prac06_Hansen_lossyear_' + RUN_TAG, folder: 'GEE_NT',
  region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10});
// 2) Clearing patches as a shapefile for GIS (QGIS/ArcGIS). This also works when the Console patch statistics time out.
Export.table.toDrive({collection: patches, description: 'Prac06_S2_clearing_patches_' + RUN_TAG, folder: 'GEE_NT', fileFormat: 'SHP'});
// 3) The same patches as an Earth Engine Asset, so later scripts can load them without recomputing.
Export.table.toAsset({collection: patches, description: 'Prac06_patches_asset_' + RUN_TAG, assetId: 'Prac06_clearing_patches_' + RUN_TAG});

// Q: Re-run Part A with TREE_COVER_THRESHOLD = 10, 30, 50. How does total loss change? What does "forest" mean in a savanna?
// Q: In Part B, which years show most clearing? Inspect three patches with the satellite basemap: what replaced the woodland?
// Q: Why is the persistence rule (year t+1) needed in the Top End? (Hint: fire scars.)
// Q: (Part C) How much of the permit area does each method find, and in which years? Give two reasons why neither finds all of it.
// Q: Compare Part A (Hansen) and Part B (S2) for the same years (teaching example 2020–2023; your tile: your clearing period). Where do they disagree and why (resolution, definitions, thresholds)?
// EXT: Calibrate NDVI_DROP and BSI_RISE: digitise 30 cleared and 30 uncleared points (geometry tools) and choose thresholds that maximise F1.
// EXT: Estimate area-adjusted clearing (Olofsson et al. 2014) with a stratified random sample interpreted in the Code Editor.
// EXT: Design a monthly near-real-time clearing alert for a regulator. What latency, minimum patch size and false-alarm rate are acceptable?
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 05](prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md) · [Prac 07 →](prac07-fire-regime-burn-severity-frequency-and-seasonality.md)
