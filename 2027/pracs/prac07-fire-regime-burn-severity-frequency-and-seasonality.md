[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 06](prac06-monitoring-land-clearing.md) · [Prac 08 →](prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md)

# Prac 07: Fire regime: burn severity, frequency and seasonality

**When:** [Week 9](../weeks/week09.md) lab (Wed 22 Sep; Activities 7.1, 7.1b and 7.2) · **Scripts:** [`prac07a_dnbr_burn_severity.js`](../scripts/prac07a_dnbr_burn_severity.js), [`prac07b_fire_frequency.js`](../scripts/prac07b_fire_frequency.js) · **ULOs:** 1, 2 

**Also available in:** Python [`prac07_fire_regime.py`](../alternatives/python/prac07_fire_regime.py) · R [`prac07_fire_regime.R`](../alternatives/r/prac07_fire_regime.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Map burn severity with dNBR and compare it with the NT season classes, then describe fire frequency and seasonality from MCD64A1, checked against ESA FireCCI51.

> **Before you start.** Open [`prac07a_dnbr_burn_severity.js`](../scripts/prac07a_dnbr_burn_severity.js) and [`prac07b_fire_frequency.js`](../scripts/prac07b_fire_frequency.js) in the Code Editor: paste each from this page's [Full scripts](#full-scripts) section (or from `scripts/`) into a new script, then **Save as** in your Owner repository. In each, set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top (the same number as in `prac00`). Keep a results log (a document or spreadsheet) open for every number you record.

> **Read first (about 30 min).** Read these summary notes in the *Article review reading list and summary notes* (Learnline, and [reference/article-review-notes.md](../reference/article-review-notes.md)):
>
> - **2.1 Evans & Russell-Smith (2020)**, savanna fire management in western Arnhem Land
> - **2.2 Edwards et al. (2021)**, savanna burning emissions reduction projects
> - **2.3 Edwards, Russell-Smith & Maier (2018)**, validating satellite fire severity mapping
> - **3.3 Einoder et al. (2023)**, long-unburnt areas, fire size and mammal declines (a preview of Article review 3)
>
> **Carry these ideas into the prac:**
>
> - Fire management in the north aims to shift burning from the late dry season (LDS) to the early dry season (EDS); area burnt alone is a poor indicator of success (Evans & Russell-Smith; Edwards et al., 2021).
> - Severity can be mapped directly with dNBR and checked against field data such as tree stem mortality; LDS wildfires can kill a quarter to a half of tree stems (Edwards et al., 2018).
> - The spatial pattern of fire matters to wildlife: fire size, the amount of long-unburnt (at least 5 years) habitat and the distance to large long-unburnt patches (Einoder et al.).

## 1. Concept notes

**Fire as a disturbance regime.** A fire regime is defined by frequency, season, intensity or severity, extent and patchiness. Northern Australian savannas are among the most fire-prone landscapes on Earth, with much of the Top End burning every one to three years.

- **Early dry season (EDS) fires** (before 1 August) are cooler and patchier.
- **Late dry season (LDS) fires** are hotter, larger and emit more greenhouse gas.

Savanna burning projects such as the West Arnhem Land Fire Abatement (WALFA) project (28,000 km²) use Indigenous-led early burning to shift fire from the LDS to the EDS. This reduces emissions and earns carbon credits ([Clean Energy Regulator](https://cer.gov.au/news-and-media/case-studies/arnhem-land-fire-abatement)).

**Burn indices.**

```math
\mathrm{NBR}=\frac{\rho_{NIR}-\rho_{SWIR2}}{\rho_{NIR}+\rho_{SWIR2}}\qquad \mathrm{dNBR}=\mathrm{NBR}_{pre}-\mathrm{NBR}_{post}\qquad \mathrm{RdNBR}=\frac{\mathrm{dNBR}}{\sqrt{|\mathrm{NBR}_{pre}|}}
```

Fire removes green leaves, so NIR falls, and exposes char and soil, so SWIR rises. The bands are B8A and B12 for Sentinel-2, and SR\_B5 and SR\_B7 for Landsat 8/9.

| dNBR | Severity class (Key & Benson, 2006) |
| --- | --- |
| < −0.25 | Enhanced regrowth, high |
| −0.25 to −0.10 | Enhanced regrowth, low |
| −0.10 to 0.10 | Unburned |
| 0.10 to 0.27 | Low |
| 0.27 to 0.44 | Moderate–low |
| 0.44 to 0.66 | Moderate–high |
| ≥ 0.66 | High |

These thresholds were calibrated in US forests. Savanna grass fires fall mostly in the low classes.

**NT season classes vs Key & Benson.** NT fire management uses season as a proxy for severity: EDS fires count as low severity and LDS fires as high severity. Field data back the proxy: in 719 monitored fires, most EDS fires were of very low intensity, while LDS fires were typically much more severe (Russell-Smith & Edwards, 2006). LDS fires can kill 24–55 % of tree stems (Edwards et al., 2018).

The two systems can be compared, but they classify different things:

| | NT season classes | Key & Benson dNBR classes |
| --- | --- | --- |
| What is classified | When the fire burned (a proxy for intensity) | Spectral change from pre- to post-fire imagery (the fire's effect) |
| Classes | 2: EDS = low, LDS = high | 7, from enhanced regrowth to high |
| Calibrated with | Field plots in NT savanna (leaf-scorch height) | Composite Burn Index plots in US conifer forests |
| Unit | A fire, dated by its burn day | A pixel |

A fair comparison needs three things:

- **The same classes.** Reduce Key & Benson to severe vs not severe (dNBR ≥ 0.44, i.e. moderate–high and high), and test 0.27 and 0.66.
- **Event-matched images.** One May–November image pair misses EDS fires that burned before the pre-fire image, and lets others re-green before November. That biases EDS dNBR low.
- **Agreement statistics.** A 2 × 2 table (season × severe), overall agreement, Cohen's kappa, and the share of EDS area that is severe and of LDS area that is not.

Expect only partial agreement. Grass-layer surface fires give low dNBR in any season, and EDS fires in heavy, long-unburnt fuel can be severe. In NT savanna, the pre–post difference in shortwave infrared near 1.6 µm separated severity better than dNBR (Edwards et al., 2013).

**Burned-area products.** MODIS MCD64A1 (500 m, monthly) records the day of burning, which supports frequency, seasonality and time-since-fire mapping. Northern Australia's operational product is NAFI fire scars ([firenorth.org.au](https://firenorth.org.au)).

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Burn severity | dNBR and RdNBR from Sentinel-2 | NBR responds to char and canopy loss; RdNBR corrects for low pre-fire cover | dNDVI; field CBI plots | Key & Benson (2006); Miller & Thode (2007); Edwards et al. (2013) |
| Fire season | Early (before 1 Aug) vs late dry season | Late fires are more severe; the split is used in NT fire management and reporting | Monthly classes | Russell-Smith & Edwards (2006); Russell-Smith et al. (2013) |
| Burned area | MODIS MCD64A1 (500 m) and ESA FireCCI51 (250 m) | Long consistent records; comparing two products shows their uncertainty | Landsat-derived fire scars (NAFI) | Giglio et al. (2018); Lizundia-Loiola et al. (2020) |
| Agreement of severity classes (Activity 7.1b) | Cohen's kappa and percentage agreement | Measures agreement beyond chance between two classifications of the same pixels (NT season classes vs Key & Benson) | Quantity and allocation disagreement | Cohen (1960); Pontius & Millones (2011) |
| Fire regime | Fire frequency, share of late fires, years since last fire | The regime attributes linked to biodiversity outcomes | Fire-return interval models | Evans & Russell-Smith (2020); Einoder et al. (2023) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

**Activity 7.1 – Burn severity (`prac07a`).**

1. Open `prac07a_dnbr_burn_severity.js`. In the `RUN ON` section leave `USE_MY_TILE = false` (teaching example: eastern Kakadu / western Arnhem Land, `TEACHING_YEAR = 2023`). Click **Run**.
2. In the Console, read `Running on` (area and fire year) and `Pre / post scenes` (pre-fire window 1 May–15 June, post-fire window 15 October–20 November). Record both counts.
   - Check: `Pre / post check` says `both windows have Sentinel-2 scenes: OK`. If it prints a WARNING, dNBR cannot be computed for that year and area: record this and ask staff.
3. Turn on `Pre-fire S2 (SWIR false colour)` and `Post-fire S2 (SWIR false colour)` (fresh burn scars look dark red to black), then `dNBR` and `Severity (Key & Benson)` (the legend is in the bottom-left of the Map).
4. Read `Area (ha) by severity class 1–7` and record the area of each class (1 = enhanced regrowth, high … 7 = high severity; see the table in section 1).
   - Check: the class areas add up to no more than the study area: about 760,000 ha for the teaching box (less where either composite has no clear pixels).
5. Turn on `MODIS: early (green) vs late (red) fire`. Read `Mean dNBR: season 1 = early dry, 2 = late dry` and record both means.

> **Reading link (notes 2.3, Edwards et al. 2018).** Edwards et al. compared NBR, dNBR and RdNBR against tree stem mortality in the field, and found that Landsat and MODIS agreed on severe versus non-severe fire more than 80 % of the time. Your mean dNBR for early versus late fires (step 5) tests the same idea with Sentinel-2.

**Activity 7.1b – NT season classes vs Key & Benson (`prac07a`, section 4b).** Section 4b takes each pixel's first MCD64A1 burn date in `YEAR` and keeps EDS fires that burned 11 May–14 July and LDS fires that burned 1 August–15 October. It computes dNBR with event-matched windows (EDS: pre 1 April–10 May, post 15–31 July; LDS: pre July, post 15 October–20 November), classifies it with the Key & Benson thresholds, and compares it with the season classes. Section 4b is slow over the large teaching box (its Console lines can take minutes) and much quicker on your tile.

1. Read `4b: Sentinel-2 scenes per window` and record the four counts (`EDS_PRE`, `EDS_POST`, `LDS_PRE`, `LDS_POST`).
   - Check: each count is at least 1. The EDS post-fire window (15–31 July) is short and can be empty or cloudy; if a window has 0 scenes, the 4b statistics print `not computed (null)` instead of numbers.
2. Turn on `4b: Tested fires: EDS (green) / LDS (red)` and `4b: Key & Benson class, event-matched windows`. Read `4b: Area (ha) by Key & Benson class within EDS and LDS fires` and record the table.
3. With `SEVERE_T = 0.44` (section 4b), read `4b: 2 × 2 (ha) [LDS&severe, LDS&not, EDS&severe, EDS&not]`, `4b: Agreement (proportion) and Cohen's kappa` and `4b: Share of EDS area that Key & Benson calls severe; share of LDS area that it calls severe`. Record them.
   - Check: the four cells of the 2 × 2 table add up (within rounding) to the sum of all cells of the 4b table in step 2; the agreement is between 0 and 1, and kappa is between −1 and 1.
4. Set `SEVERE_T` to 0.27, click **Run**, and record step 3 again. Repeat with 0.66, then set it back to 0.44.
5. **Your tile** (assessment work: can be finished after class). Set `USE_MY_TILE = true` and click **Run**. `Running on` shows your tile ID and the fire year: the last year of your fire window, `YEAR = min(MY_FIRE_START + 9, 2020)`, i.e. 2019 or 2020. Repeat Activity 7.1 steps 2–5 and Activity 7.1b steps 1–4, and record every number. Start the export `Prac07a_dNBR_<year>_mytile` in the **Tasks** tab.
   - Check: the scene counts are above 0, and `Area (ha) by severity class 1–7` adds up to no more than about 40,000 ha (a 20 km tile).

> **Reading link (notes 2.3, Edwards et al. 2018).** Step 3 of Activity 7.1b reduces severity to severe versus not severe, the same binary classification Edwards et al. validated; their tree stem mortality in LDS wildfires is the evidence behind the NT convention. Where your 2 × 2 table disagrees (for example, a severe EDS fire on a hot day, or a patchy LDS fire), explain why using the notes.

**Activity 7.2 – Fire regime (`prac07b`).**

1. Open `prac07b_fire_frequency.js`. Leave `USE_MY_TILE = false` (teaching example: a small Daly box, years 2001–2024) and click **Run**. The NT-wide chart sums the whole Territory at 500 m and can take a minute.
2. Read `Running on` and `Years analysed (START–END)`. Turn on the layers `Fire frequency …` (the name ends with the years), `Share of fires in late dry season` and `Years since last fire` (years before `END`; 0 = burned in `END`).
3. Read the charts `Area burned by season: western Arnhem Land (approx.)` and `Area burned by season: Northern Territory` (green = EDS, red = LDS). Record the years with the largest LDS area.
4. Read `Fire regime summary for AREA, years START–END` (`mean_fire_frequency`, `mean_LDS_share`, `pct_burnt_at_least_once`, `pct_unburnt_5yr_plus`, `mean_years_since_fire`) and `Most recent fire year in AREA (last_fire_year)`. Record them.
   - Check: the two percentages are between 0 and 100; `mean_fire_frequency` is between 0 and the number of years analysed; `mean_LDS_share` is between 0 and 1 (it is averaged over pixels that burned at least once); `last_fire_year` is between `START` and `END`.
5. Read the chart `Burned area in AREA: MCD64A1 vs FireCCI51` (FireCCI51 ends in 2020, so the chart stops at 2020 or at `END`, whichever is earlier). Record the years where the two products differ most.
   - Check: in every year `both_km2` is no larger than either `MCD64A1_km2` or `FireCCI51_km2`.
6. **Your tile** (assessment work: can be finished after class). Set `USE_MY_TILE = true` and click **Run**. `Years analysed (START–END)` now shows your 10-year fire window (`MY_FIRE_START` to `MY_FIRE_START + 9`; it ends by 2020, so FireCCI51 covers all of it). Repeat steps 4–5, record every number, and start the exports ending in `_mytile` in the **Tasks** tab.
   - Check: `Running on` shows your tile ID (the same as in prac00).

> **Reading link (notes 2.1, 2.2 and 3.3, Evans & Russell-Smith 2020, Edwards et al. 2021 and Einoder et al. 2023).** The LDS share and the stacked EDS/LDS chart (steps 2–3 of Activity 7.2) show the regime shift Evans & Russell-Smith documented for western Arnhem Land and the post-2013 change at savanna burning project sites (Edwards et al., 2021). "Years since the last fire" is the basis of long-unburnt habitat (at least 5 years, `pct_unburnt_5yr_plus`) in Einoder et al. In step 5, remember that coarse products such as MCD64A1 (500 m) can miss small, patchy EDS burns, which affects every patchiness and long-unburnt metric.

**Key code** (copied from [`prac07a_dnbr_burn_severity.js`](../scripts/prac07a_dnbr_burn_severity.js); run the full script for the complete workflow):

```javascript
var dNBR = pre.select('NBR').subtract(post.select('NBR')).rename('dNBR');
// ...
var sev = ee.Image(0)
  .where(dNBR.lt(-0.25), 1)
  .where(dNBR.gte(-0.25).and(dNBR.lt(-0.1)), 2)
  .where(dNBR.gte(-0.1).and(dNBR.lt(0.1)), 3)
  .where(dNBR.gte(0.1).and(dNBR.lt(0.27)), 4)
  .where(dNBR.gte(0.27).and(dNBR.lt(0.44)), 5)
  .where(dNBR.gte(0.44).and(dNBR.lt(0.66)), 6)
  .where(dNBR.gte(0.66), 7)
  .updateMask(dNBR.mask()).clip(AREA).rename('severity');
// Class names and colours, in order 1–7 (used for the legend and the 4b table).
var sevNames = ['Enhanced regrowth, high', 'Enhanced regrowth, low', 'Unburned', 'Low severity',
                'Moderate-low', 'Moderate-high', 'High severity'];
var sevPal = ['#7a8737', '#acbe4d', '#0ae042', '#fff70b', '#ffaf38', '#ff641b', '#a41fd6'];
// ...
Map.addLayer(sev, {min: 1, max: 7, palette: sevPal}, 'Severity (Key & Benson)');
```

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT4.

**Core**

1. Why does NBR use SWIR? What happens physically to the surface after fire?
2. Why must post-fire imagery be acquired before the first wet-season storms?
3. Why do early-season fires show low dNBR in a November image? Give two reasons.
4. Do the NT season classes (EDS = low, LDS = high) agree with the Key & Benson classes in your results? Give three reasons why they can disagree.
5. Where does fire occur most often in the NT? Relate this to rainfall and grass fuel.
6. Describe the EDS/LDS split in western Arnhem Land before and after 2006.

**Extension (ENV506)**

1. Critique the use of the Key & Benson thresholds in savanna, and propose a local calibration. Repeat Activity 7.1b for three years and three severe thresholds, give kappa with a bootstrap confidence interval, and test the SWIR (S2 B11) difference as an alternative index.
2. Build a per-fire workflow: the last clear image before the MODIS BurnDate and the first clear image after it. Quantify how dNBR changes.
3. Test for a post-2006 shift in LDS share with Mann–Kendall (Prac 02), using a BACI comparison against a non-project area.
4. Validate MCD64A1 against NAFI scars for one year (load them as an uploaded asset), and report omission and commission errors by fire size.

## 4. Link to summative assessment

- **AT4 (oral), part 2 — fire (or clearing, Prac 06):** fire frequency, season and severity in your tile over your fire window (MCD64A1 checked against ESA FireCCI51; Activity 7.1b for severity), and fire as a driver of change.

## 5. Reading

- Russell-Smith, J., et al. (2013). Managing fire regimes in north Australian savannas: Applying Aboriginal approaches to contemporary global problems. *Frontiers in Ecology and the Environment, 11*(s1), e55–e63. https://doi.org/10.1890/120251
- Edwards, A., et al. (2021). Transforming fire management in northern Australia through successful implementation of savanna burning emissions reductions projects. *Journal of Environmental Management, 290*, 112568. https://doi.org/10.1016/j.jenvman.2021.112568
- Giglio, L., Boschetti, L., Roy, D. P., Humber, M. L., & Justice, C. O. (2018). The Collection 6 MODIS burned area mapping algorithm and product. *Remote Sensing of Environment, 217*, 72–85. https://doi.org/10.1016/j.rse.2018.08.005
- Miller, J. D., & Thode, A. E. (2007). Quantifying burn severity in a heterogeneous landscape with a relative version of the delta Normalized Burn Ratio (dNBR). *Remote Sensing of Environment, 109*, 66–80. https://doi.org/10.1016/j.rse.2006.12.006
- Key, C. H., & Benson, N. C. (2006). Landscape assessment: Ground measure of severity, the Composite Burn Index; and remote sensing of severity, the Normalized Burn Ratio. In D. C. Lutes et al., *FIREMON: Fire effects monitoring and inventory system* (Gen. Tech. Rep. RMRS-GTR-164-CD, pp. LA 1–51). USDA Forest Service, Rocky Mountain Research Station. https://research.fs.usda.gov/treesearch/24066
- Russell-Smith, J., & Edwards, A. C. (2006). Seasonality and fire severity in savanna landscapes of monsoonal northern Australia. *International Journal of Wildland Fire, 15*(4), 541–550. https://doi.org/10.1071/WF05111
- Edwards, A. C., Maier, S. W., Hutley, L. B., Williams, R. J., & Russell-Smith, J. (2013). Spectral analysis of fire severity in north Australian tropical savannas. *Remote Sensing of Environment, 136*, 56–65. https://doi.org/10.1016/j.rse.2013.04.013
- Edwards, A. C., Russell-Smith, J., & Maier, S. W. (2018). A comparison and validation of satellite-derived fire severity mapping techniques in fire prone north Australian savannas: Extreme fires and tree stem mortality. *Remote Sensing of Environment, 206*, 287–299. https://doi.org/10.1016/j.rse.2017.12.038
- Evans, J., & Russell-Smith, J. (2020). Delivering effective savanna fire management for defined biodiversity conservation outcomes: An Arnhem Land case study. *International Journal of Wildland Fire, 29*(5), 386–400. https://doi.org/10.1071/WF18126 (article review notes)
- Einoder, L. D., et al. (2023). Long term monitoring reveals the importance of large, long unburnt areas and smaller fires in moderating mammal declines in fire-prone savanna of northern Australia. *Journal of Applied Ecology, 60*(10), 2251–2266. https://doi.org/10.1111/1365-2664.14482 (article review notes)
- Lizundia-Loiola, J., Otón, G., Ramo, R., & Chuvieco, E. (2020). A spatio-temporal active-fire clustering approach for global burned area mapping at 250 m from MODIS data. *Remote Sensing of Environment, 236*, 111493. https://doi.org/10.1016/j.rse.2019.111493
- Cohen, J. (1960). A coefficient of agreement for nominal scales. *Educational and Psychological Measurement, 20*(1), 37–46. https://doi.org/10.1177/001316446002000104
- Pontius, R. G., & Millones, M. (2011). Death to Kappa: Birth of quantity disagreement and allocation disagreement for accuracy assessment. *International Journal of Remote Sensing, 32*(15), 4407–4429. https://doi.org/10.1080/01431161.2011.552923

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac07a_dnbr_burn_severity.js</strong> (329 lines)</summary>

```javascript
/**** Prac 07a — Burned area and severity with dNBR (Arnhem Land / Kakadu, NT)
 * Data: Sentinel-2 SR (NBR from B8A and B12, 20 m), MODIS MCD64A1 for burn dates.
 * Approach: pre-fire (early dry season) vs post-fire (late dry season) composites for one year.
 * Section 4b compares the NT season-based severity convention (EDS = low, LDS = high; Russell-Smith & Edwards 2006)
 * with the Key & Benson (2006) dNBR classes, using event-matched pre/post windows for each season.
 *
 * WHAT THIS SCRIPT DOES:
 *   Maps where fire burned and how severe it was across eastern Kakadu / western Arnhem Land (or your tile) in one year.
 *   It compares Sentinel-2 NBR before and after the fire season (dNBR), classes the result with the
 *   Key & Benson thresholds, and uses MODIS burn dates to split fires into early and late dry season.
 *   Section 4b then tests the NT rule of thumb "EDS fires are low severity, LDS fires are high severity".
 *
 * NT FIRE SEASONS (used throughout):
 *   EDS = early dry season, fires before 1 August. Fuels are still partly green and nights are cool and humid,
 *         so fires are usually patchy and mild. Savanna burning programs light EDS fires on purpose.
 *   LDS = late dry season, fires from 1 August. Grass is fully cured and weather is hot, dry and windy,
 *         so fires are usually larger, hotter and more damaging. 1 August = day of year (DOY) 213 in a non-leap year
 *         (in a leap year such as 2020, DOY 213 is 31 July; the scripts ignore this one-day shift).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in MY ALLOCATION. USE_MY_TILE (RUN ON section): false = teaching example
 *       (TEACHING_AREA, TEACHING_YEAR); true = your tile, with YEAR = the last year of your fire window (≤ 2020).
 *       Optionally edit the PRE/POST windows (section 1) and SEVERE_T (section 4b).
 *       Section 4b runs several 20 m reductions: it is slow over the large teaching box and quicker on your tile.
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for scene counts, area tables, agreement and kappa; turn layers on/off
 *       in the Map's Layers list; start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: pre- and post-fire Sentinel-2 SWIR false colour, dNBR, Key & Benson severity (with a legend),
 *     MODIS early vs late fires, and (section 4b) event-matched Key & Benson classes and the EDS/LDS fires tested.
 *   - Console: number of pre/post scenes (and per 4b window), area (ha) per severity class, mean dNBR by season,
 *     a season × Key & Benson area table, a 2 × 2 agreement table, proportion agreement and Cohen's kappa.
 *
 * DATA:
 *   - Sentinel-2 surface reflectance, COPERNICUS/S2_SR_HARMONIZED, 20 m used (B8A, B12), windows within YEAR.
 *   - Cloud Score+, GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED, 10 m, matched to each Sentinel-2 image.
 *   - MODIS burned area, MODIS/061/MCD64A1, 500 m, monthly, band BurnDate (day of year), Jan–Dec of YEAR.
 *
 * LINKS: pracs/prac07-fire-regime-burn-severity-frequency-and-seasonality.md (course repository).
 *   Feeds Prac 07 and AT4 (the fire option, and fire as a disturbance driver).
 *
 * KEY GEE IDEAS:
 *   - filterDate/filterBounds + map() to build cloud-masked collections; median() composites.
 *   - Building classes with ee.Image(0).where(...) and masking with updateMask/selfMask/blend.
 *   - Grouped reducers in reduceRegion (area per class) — and why scale (20 m vs 500 m) matters.
 *   - Server-side numbers (ee.Number) for agreement statistics; ui.Panel for a map legend; Export.image.toDrive.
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
var TEACHING_AREA = ee.Geometry.Rectangle([132.70, -13.00, 133.60, -12.30]);   // eastern Kakadu / western Arnhem Land
var TEACHING_YEAR = 2023;   // EDIT (teaching example only): fire year to analyse
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
// Your tile: YEAR = the last year of your fire window (MY_FIRE_START to MY_FIRE_START + 9), capped at 2020.
// The window ends in 2019 or 2020, so YEAR is 2019 or 2020. Always check the scene counts printed below.
var YEAR = USE_MY_TILE ? Math.min(MY_FIRE_START + 9, 2020) : TEACHING_YEAR;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: eastern Kakadu / western Arnhem Land', 'fire year', YEAR);

// ---------- 1 Study area & parameters ----------
// One area (AREA), one year (YEAR), and two date windows: PRE (start of the dry season) and POST (end of the dry season).
var PRE = [YEAR + '-05-01', YEAR + '-06-16'];   // 1 May – 15 Jun (end date exclusive): after the wet, before most fires
var POST = [YEAR + '-10-15', YEAR + '-11-21'];  // 15 Oct – 20 Nov (end date exclusive): before the first wet-season green-up
Map.centerObject(AREA, USE_MY_TILE ? 12 : 9);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)

// ---------- 2 Data ----------
// s2(start, end) returns cloud-masked Sentinel-2 images for a date window, each with an extra NBR band.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
function s2(start, end) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA).filterDate(start, end)
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each S2 image
    .map(function(img) {
      // cs_cdf: 0 = cloudy, 1 = clear; keep ≥ 0.6 (a starting value — test others). ÷ 10000 → reflectance 0–1.
      var r = img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000);
      // NBR = (NIR − SWIR2) / (NIR + SWIR2). B8A = narrow NIR (20 m), B12 = SWIR2 (20 m), so both share a pixel size.
      return r.addBands(r.normalizedDifference(['B8A', 'B12']).rename('NBR'));
    });
}
var preCol = s2(PRE[0], PRE[1]);
var postCol = s2(POST[0], POST[1]);
print('Pre / post scenes', preCol.size(), postCol.size());   // check there are enough images in each window
print('Pre / post check', ee.Algorithms.If(preCol.size().min(postCol.size()).gt(0),
  'both windows have Sentinel-2 scenes: OK',
  'WARNING: PRE or POST has 0 Sentinel-2 scenes, so dNBR cannot be computed for this YEAR and AREA (layers will show errors).'));
// Median composites are robust to residual cloud and smoke.
var pre = preCol.median().clip(AREA);
var post = postCol.median().clip(AREA);
// EXT: try a "most burnt" post-fire mosaic: postCol.map(function(i){return i.addBands(i.select('NBR').multiply(-1).rename('negNBR'));}).qualityMosaic('negNBR')

// ---------- 3 Processing ----------
// dNBR = NBR before − NBR after. Fire removes green leaves (NIR falls) and leaves dry, charred ground
// (SWIR2 rises), so NBR drops and dNBR is positive. Larger dNBR = more severe change. Unitless.
var dNBR = pre.select('NBR').subtract(post.select('NBR')).rename('dNBR');
// RdNBR (Miller & Thode 2007) — relative, less dependent on pre-fire cover
// Divides by √|pre-fire NBR|; max(0.001) stops division by zero where pre-fire NBR ≈ 0.
var RdNBR = dNBR.divide(pre.select('NBR').abs().sqrt().max(0.001)).rename('RdNBR');

// USGS FIREMON thresholds (Key & Benson 2006), developed in temperate forests.
// keyBenson(d) turns any dNBR image into classes 1–7 (see sevNames below). Each .where() overwrites
// pixels that fall in that dNBR range. updateMask keeps the input's no-data areas as no-data.
function keyBenson(d) {
  return ee.Image(0)
    .where(d.lt(-0.25), 1)
    .where(d.gte(-0.25).and(d.lt(-0.1)), 2)
    .where(d.gte(-0.1).and(d.lt(0.1)), 3)
    .where(d.gte(0.1).and(d.lt(0.27)), 4)
    .where(d.gte(0.27).and(d.lt(0.44)), 5)
    .where(d.gte(0.44).and(d.lt(0.66)), 6)
    .where(d.gte(0.66), 7)
    .updateMask(d.mask()).rename('severity');
}
// The same classes written out in full for the whole-season dNBR (identical thresholds to keyBenson()).
var sev = ee.Image(0)
  .where(dNBR.lt(-0.25), 1)
  .where(dNBR.gte(-0.25).and(dNBR.lt(-0.1)), 2)
  .where(dNBR.gte(-0.1).and(dNBR.lt(0.1)), 3)
  .where(dNBR.gte(0.1).and(dNBR.lt(0.27)), 4)
  .where(dNBR.gte(0.27).and(dNBR.lt(0.44)), 5)
  .where(dNBR.gte(0.44).and(dNBR.lt(0.66)), 6)
  .where(dNBR.gte(0.66), 7)
  .updateMask(dNBR.mask()).clip(AREA).rename('severity');
// Class names and colours, in order 1–7 (used for the legend and the 4b table).
var sevNames = ['Enhanced regrowth, high', 'Enhanced regrowth, low', 'Unburned', 'Low severity',
                'Moderate-low', 'Moderate-high', 'High severity'];
var sevPal = ['#7a8737', '#acbe4d', '#0ae042', '#fff70b', '#ffaf38', '#ff641b', '#a41fd6'];

// ---------- 4 Analysis ----------
// How much area falls in each severity class, and does severity differ between early and late fires?
var areaHa = ee.Image.pixelArea().divide(1e4);   // pixel area in m² ÷ 10 000 = hectares
// Grouped reducer: sum band 0 (ha) for each value of band 1 (severity class). scale 20 = S2 NBR pixel size;
// maxPixels lifts the pixel limit; tileScale 4 splits the job into smaller tiles to avoid memory errors.
var sevArea = areaHa.addBands(sev).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}),
  geometry: AREA, scale: 20, maxPixels: 1e11, tileScale: 4});
print('Area (ha) by severity class 1–7', sevArea);

// MODIS burn date for the same year: early (Jan–Jul) vs late (Aug–Dec) dry season
// BurnDate = day of year (1–366) the 500 m pixel burned; 0 = not burned. max() keeps the LAST burn date of the year.
var burnDate = ee.ImageCollection('MODIS/061/MCD64A1').filterDate(YEAR + '-01-01', (YEAR + 1) + '-01-01')
  .select('BurnDate').max().clip(AREA);
// Season classes: 1 = EDS (burned before 1 August), 2 = LDS (burned from 1 August). selfMask hides unburnt (0) pixels.
var season = ee.Image(0).where(burnDate.gt(0).and(burnDate.lt(213)), 1)  // DOY 213 ≈ 1 Aug
  .where(burnDate.gte(213), 2).selfMask();

// Compare dNBR with burn timing — early fires may have partially recovered by November
// Mean dNBR per season. scale 500 = MODIS pixel size, so dNBR is averaged to match the burn-date grid.
var dnbrBySeason = dNBR.addBands(season).reduceRegion({
  reducer: ee.Reducer.mean().group({groupField: 1, groupName: 'season'}),
  geometry: AREA, scale: 500, maxPixels: 1e10});
print('Mean dNBR: season 1 = early dry, 2 = late dry', dnbrBySeason);
// Q: With ONE pre (May–Jun) and ONE post (Oct–Nov) image, why is this comparison biased against EDS fires?
//    (Hint: some EDS fires burn before or during the PRE window; others re-green or lose their ash before November.)

// ---------- 4b NT season-based severity vs Key & Benson dNBR classes (event-matched) ----------
// NT convention: EDS fires (before 1 Aug) are treated as low severity, LDS fires (from 1 Aug) as high severity.
// That is a PROXY for expected intensity (fuel curing, fire weather). Key & Benson classes measure the spectral
// EFFECT of the fire. Comparing them tests the convention: are LDS fires really more severe on the ground?
// Each season gets its own pre/post windows so both are measured soon after they burn.
// WHY EVENT-MATCHED WINDOWS: with the single PRE/POST pair above, an EDS fire in May may already be burnt in the
// PRE image (so dNBR misses it), and by November its ash has blown away and grass has re-sprouted (so dNBR is small).
// That would make EDS fires look mild even if they were not. Giving each season a "just before" and "just after"
// window measures every fire at a similar time since burning, so the EDS vs LDS comparison is fair.
// min() over the year keeps the FIRST burn date (DOY); the map() first masks 0 (unburnt) so it is not the minimum.
var firstBurn = ee.ImageCollection('MODIS/061/MCD64A1').filterDate(YEAR + '-01-01', (YEAR + 1) + '-01-01')
  .select('BurnDate').map(function(i) { return i.updateMask(i.gt(0)); }).min().clip(AREA);   // first burn of the year (DOY)
// Window pairs. EDS: pre 1 Apr–10 May, post 15–31 Jul. LDS: pre July, post = the main POST window (15 Oct–20 Nov).
var W = {EDS_PRE: [YEAR + '-04-01', YEAR + '-05-11'], EDS_POST: [YEAR + '-07-15', YEAR + '-08-01'],   // end dates exclusive
         LDS_PRE: [YEAR + '-07-01', YEAR + '-08-01'], LDS_POST: POST};
// nbrMedian(w): median NBR for one window. If the window has no Sentinel-2 scenes it returns a fully masked image
// (instead of an error), so the 4b statistics below come out as "not computed" rather than stopping the script.
function nbrMedian(w) {
  var col = s2(w[0], w[1]).select('NBR');
  return ee.Image(ee.Algorithms.If(col.size().gt(0), col.median(), ee.Image.constant(0).rename('NBR').selfMask()));
}
// Check: each window needs at least one scene. The EDS post-fire window (15–31 July) is short and can be empty or cloudy.
print('4b: Sentinel-2 scenes per window', ee.Dictionary({
  EDS_PRE: s2(W.EDS_PRE[0], W.EDS_PRE[1]).size(), EDS_POST: s2(W.EDS_POST[0], W.EDS_POST[1]).size(),
  LDS_PRE: s2(W.LDS_PRE[0], W.LDS_PRE[1]).size(), LDS_POST: s2(W.LDS_POST[0], W.LDS_POST[1]).size()}));
// Only fires that burned BETWEEN their windows are tested: EDS DOY 131–195 (11 May–14 Jul); LDS DOY 213–288 (1 Aug–15 Oct)
var isEDS = firstBurn.gte(131).and(firstBurn.lte(195));
var isLDS = firstBurn.gte(213).and(firstBurn.lte(288));
// EDS dNBR (from EDS windows) inside EDS fires, blended with LDS dNBR (from LDS windows) inside LDS fires → one image.
var dNBR_event = ee.Image(nbrMedian(W.EDS_PRE).subtract(nbrMedian(W.EDS_POST))).updateMask(isEDS)
  .blend(nbrMedian(W.LDS_PRE).subtract(nbrMedian(W.LDS_POST)).updateMask(isLDS)).rename('dNBR_event').clip(AREA);
var kbEvent = keyBenson(dNBR_event);   // Key & Benson classes 1–7 for the event-matched dNBR
var seasonCls = ee.Image(0).where(isEDS, 1).where(isLDS, 2).selfMask().rename('season');   // 1 = EDS ("low"), 2 = LDS ("high")

// Cross-tabulation: area (ha) of each Key & Benson class within EDS and LDS fires
// Trick: code = season × 10 + class (e.g. 25 = LDS fire in class 5), so one grouped reducer gives every table cell.
var ct = areaHa.addBands(seasonCls.multiply(10).add(kbEvent).rename('code')).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'code'}),
  geometry: AREA, scale: 20, maxPixels: 1e11, tileScale: 8});
var ctFc = ee.FeatureCollection(ee.List(ct.get('groups')).map(function(d) { return ee.Feature(null, d); }));
// cell(code): area for one code, or 0 if that combination never occurs (ee.Algorithms.If is a server-side "if").
function cell(code) {
  var m = ctFc.filter(ee.Filter.eq('code', code));
  return ee.Number(ee.Algorithms.If(m.size().gt(0), m.first().get('sum'), 0));
}
// Build a 2-row table (EDS, LDS) with one column per burnt class 3–7, plus classes 1–2 lumped as regrowth/noise.
var table4b = ee.FeatureCollection([1, 2].map(function(sc) {
  var props = {season: sc === 1 ? 'EDS (NT: low)' : 'LDS (NT: high)'};
  [3, 4, 5, 6, 7].forEach(function(k) { props['KB' + k + '_' + sevNames[k - 1].replace(/[^A-Za-z]/g, '')] = cell(sc * 10 + k).round(); });
  props.regrowth_or_noise = cell(sc * 10 + 1).add(cell(sc * 10 + 2)).round();
  return ee.Feature(null, props);
}));
print('4b: Area (ha) by Key & Benson class within EDS and LDS fires', table4b);

// Binary agreement: NT "high" = LDS; Key & Benson "high" = moderate-high or high (dNBR ≥ SEVERE_T)
var SEVERE_T = 0.44;   // try 0.27 (moderate-low and above) and 0.66 (high only)
var sevBin = dNBR_event.gte(SEVERE_T);   // 1 = "severe" by Key & Benson
var lds = seasonCls.eq(2);               // 1 = LDS ("high" by the NT convention), 0 = EDS
// n(mask): total hectares where mask = 1. 'area' is the band name of ee.Image.pixelArea().
var n = function(maskImg) {
  return ee.Number(areaHa.updateMask(maskImg).reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 20,
    maxPixels: 1e11, tileScale: 8}).get('area'));
};
var NOT_COMPUTED = 'not computed (null): no tested EDS/LDS fire area. Check "4b: Sentinel-2 scenes per window" and the 2 × 2 table.';
// The four cells of the 2 × 2 table (ha): a = LDS & severe, b = LDS & not, c = EDS & severe, d = EDS & not.
var a = n(lds.and(sevBin)), b = n(lds.and(sevBin.not())), c = n(lds.not().and(sevBin)), d = n(lds.not().and(sevBin.not()));
var N = a.add(b).add(c).add(d);
// po = observed agreement: share of area where both systems say the same thing.
// pe = agreement expected by chance from the row and column totals; kappa = (po − pe) / (1 − pe).
// GUARD: if a denominator is 0 (no tested fire area, e.g. an empty 4b window) the value is null and the
// NOT_COMPUTED message is printed instead, so nothing is divided by zero.
var poRaw = a.add(d).divide(N);
var peRaw = a.add(b).multiply(a.add(c)).add(c.add(d).multiply(b.add(d))).divide(N.pow(2));
var kappaOk = N.gt(0).and(peRaw.neq(1));
var po = ee.Algorithms.If(N.gt(0), poRaw, null);
var kappa = ee.Algorithms.If(kappaOk, poRaw.subtract(peRaw).divide(ee.Number(1).subtract(peRaw)), null);
print('4b: 2 × 2 (ha) [LDS&severe, LDS&not, EDS&severe, EDS&not]', [a, b, c, d]);
print('4b: Agreement (proportion) and Cohen\'s kappa',
  ee.Algorithms.If(N.gt(0), po, NOT_COMPUTED), ee.Algorithms.If(kappaOk, kappa, NOT_COMPUTED));
print('4b: Share of EDS area that Key & Benson calls severe; share of LDS area that it calls severe',
  ee.Algorithms.If(c.add(d).gt(0), c.divide(c.add(d)), NOT_COMPUTED),
  ee.Algorithms.If(a.add(b).gt(0), a.divide(a.add(b)), NOT_COMPUTED));
Map.addLayer(kbEvent, {min: 1, max: 7, palette: ['#7a8737', '#acbe4d', '#0ae042', '#fff70b', '#ffaf38', '#ff641b', '#a41fd6']},
  '4b: Key & Benson class, event-matched windows', false);
Map.addLayer(seasonCls, {min: 1, max: 2, palette: ['#4daf4a', '#e41a1c']}, '4b: Tested fires: EDS (green) / LDS (red)', false);
// Q: Do the two systems agree? Which cell of the 2 × 2 table is largest after the diagonal, and what does it mean ecologically?
// Q: List three reasons they can disagree (surface vs crown fire, fuel load and time since fire, MODIS 500 m vs S2 20 m,
//    timing of the post image, US-forest thresholds, patchiness within an EDS fire).
// EXT: Repeat 4b for three years (wet and dry) and for SEVERE_T = 0.27, 0.44, 0.66; report kappa with a bootstrap CI.
// EXT: Replace dNBR with the pre–post difference in SWIR (S2 B11, ≈1.6 µm), which Edwards et al. (2013) found best in NT savanna,
//      and compare its agreement with the season classes.

// ---------- 5 Visualise ----------
// SWIR false colour (R = B12 SWIR2, G = B8A NIR, B = B4 red): healthy vegetation looks green,
// fresh burn scars look dark red to black. Reflectance 0–0.4 is stretched to full brightness.
var swir = {bands: ['B12', 'B8A', 'B4'], min: 0, max: 0.4};
Map.addLayer(pre, swir, 'Pre-fire S2 (SWIR false colour)');
Map.addLayer(post, swir, 'Post-fire S2 (SWIR false colour)');
Map.addLayer(dNBR, {min: -0.3, max: 0.7, palette: ['green', 'white', 'yellow', 'orange', 'red', 'purple']}, 'dNBR');
Map.addLayer(sev, {min: 1, max: 7, palette: sevPal}, 'Severity (Key & Benson)');
Map.addLayer(season, {min: 1, max: 2, palette: ['#4daf4a', '#e41a1c']}, 'MODIS: early (green) vs late (red) fire', false);

// Legend: one row per severity class (coloured box + name), placed in the bottom-left of the map.
var legend = ui.Panel({style: {position: 'bottom-left'}});
sevNames.forEach(function(n, i) {
  legend.add(ui.Panel([ui.Label('', {backgroundColor: sevPal[i], padding: '8px', margin: '2px'}),
    ui.Label(n, {margin: '4px'})], ui.Panel.Layout.Flow('horizontal')));
});
Map.add(legend);

// ---------- 6 Export ----------
// 3-band GeoTIFF (dNBR, RdNBR, severity) to Google Drive; start it in the Tasks tab. .float() gives all bands one type.
// scale 20 = S2 NBR pixel size; crs EPSG:3577 = GDA94 / Australian Albers (equal-area, metres, valid for the whole NT,
// so it suits both the Kakadu example and Daly tiles); maxPixels lifts the default pixel limit.
// The task name ends in 'example' or 'mytile' so the two runs do not overwrite each other.
Export.image.toDrive({image: dNBR.addBands(RdNBR).addBands(sev).float(),
  description: 'Prac07a_dNBR_' + YEAR + '_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: AREA, scale: 20, crs: 'EPSG:3577', maxPixels: 1e11});

// Q: Describe the spatial pattern of severity. Where are the high-severity patches (plateau, lowlands, riparian)?
// Q: Why use SWIR (B12) in NBR? What happens physically to NIR and SWIR after fire?
// Q: Why must post-fire imagery be acquired before the first wet-season storms?
// EXT: The Key & Benson thresholds were calibrated on US conifer forests (Composite Burn Index plots). Argue whether they apply to
//      NT grassy savanna, and propose a local calibration (e.g. leaf-scorch-height field plots, as in Russell-Smith & Edwards 2006).
// EXT: Compare dNBR and RdNBR across areas of different pre-fire cover. Which is better for savanna, and why?
// EXT: Build a per-fire workflow: pre = image just before the MODIS BurnDate, post = first clear image after it.
```

</details>

<details>
<summary><strong>prac07b_fire_frequency.js</strong> (221 lines)</summary>

```javascript
/**** Prac 07b — Fire frequency, seasonality and time since fire (Northern Territory)
 * Data: MODIS MCD64A1 v6.1 burned area (500 m, monthly, Nov 2000–present); ESA FireCCI51 (250 m, 2001–2020) as a cross-check.
 * NT savanna fire management splits the year at 1 August: early dry season (EDS) vs late dry season (LDS).
 *
 * WHAT THIS SCRIPT DOES:
 *   Describes the NT fire regime over START–END (teaching example 2001–2024; your tile: your 10-year fire window):
 *   how often each place burns (frequency), how many years since it last burned (at END), and what share of fires are
 *   late dry season (LDS). It charts area burned per year by season for the NT and western Arnhem Land, summarises the
 *   regime of AREA (your tile when USE_MY_TILE = true) and compares two burned-area products (MCD64A1 vs FireCCI51) there.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in MY ALLOCATION. USE_MY_TILE (RUN ON section): false = teaching example (Daly box,
 *       2001–2024); true = your tile and your fire window MY_FIRE_START to MY_FIRE_START + 9.
 *   (3) Click Run. The NT-wide chart sums the whole Territory at 500 m and may take a minute.
 *   (4) Read the Console (right panel) for the charts, turn layers on/off in the Map's Layers list,
 *       and start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: fire frequency (number of years burned), share of fires in the LDS, years since last fire,
 *     and the western Arnhem Land box.
 *   - Console: stacked column charts of EDS/LDS area burned (km²) per year for western Arnhem Land and the NT,
 *     a fire regime summary for AREA, and a line chart comparing MCD64A1 and FireCCI51 burned area in AREA.
 *
 * DATA:
 *   - MODIS burned area MCD64A1 v6.1, MODIS/061/MCD64A1, 500 m, monthly, band BurnDate (day of year), START–END used.
 *   - ESA FireCCI51, ESA/CCI/FireCCI/5_1, 250 m, monthly, band BurnDate, 2001–2020.
 *   - FAO GAUL 2015 level 1 boundaries, FAO/GAUL/2015/level1 (NT outline).
 *
 * LINKS: pracs/prac07-fire-regime-burn-severity-frequency-and-seasonality.md (course repository).
 *   Feeds Prac 07 and AT4 (the fire option, and fire as a disturbance driver).
 *
 * KEY GEE IDEAS:
 *   - Building an annual ImageCollection from a list of years with ee.List.sequence and map().
 *   - Summing yes/no (0/1) images over time to count events (frequency); max() to find the most recent year.
 *   - reduceRegion inside a map() over a collection to make a time series for a chart.
 *   - Equal-area projection (EPSG:3577) and scale choice in exports.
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
var TEACHING_AREA = ee.Geometry.Rectangle([131.0, -14.2, 131.2, -14.0]);   // teaching example: a small Daly box
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Daly box 131.0–131.2° E, 14.0–14.2° S');
// Years analysed. Teaching example: 2001–2024 (MCD64A1 starts Nov 2000, so 2001 is the first full year).
// Your tile: your 10-year fire window MY_FIRE_START to MY_FIRE_START + 9 (from MY ALLOCATION; it ends in 2019 or 2020).
// "Years since last fire" is measured from END, the last year of the window.
// ESA FireCCI51 ends in December 2020, so a window ending 2019 or 2020 is fully covered by both products.
var START = USE_MY_TILE ? MY_FIRE_START : 2001;
var END = USE_MY_TILE ? MY_FIRE_START + 9 : 2024;
print('Years analysed (START–END)', START + '–' + END);

// ---------- 1 Study area ----------
// The whole NT (from an administrative boundary dataset) plus a smaller box over western Arnhem Land.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
// Approximate western Arnhem Land box (digitise the WALFA boundary for real analysis)
var arnhem = ee.Geometry.Rectangle([133.0, -13.3, 134.3, -12.0]);   // [west, south, east, north] in degrees
Map.centerObject(nt, 5);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)

var years = ee.List.sequence(START, END);   // server-side list of years START … END (set in the RUN ON section)

// ---------- 2 Data ----------
// Monthly MODIS burned area. BurnDate = day of year (1–366) a 500 m pixel burned; 0 = not burned that month.
var mcd = ee.ImageCollection('MODIS/061/MCD64A1').select('BurnDate');

// ---------- 3 Processing: one image per year ----------
// For each year, make 0/1 bands: burned at all, burned in the EDS, burned in the LDS, plus the year if burned.
// Summing these 0/1 images over all years later gives fire frequency.
var annual = ee.ImageCollection.fromImages(years.map(function(y) {
  y = ee.Number(y);   // inside a server-side map() the year arrives as a generic object; cast it to a number
  var bd = mcd.filter(ee.Filter.calendarRange(y, y, 'year')).max();   // day of year burned (0 = not burned)
  // Note: max() keeps the LAST burn date, so a pixel burnt in both EDS and LDS of one year counts as LDS.
  var burned = bd.gt(0).unmask(0).rename('burned');   // unmask(0): treat no-data as "not burned" so sums work
  var eds = bd.gt(0).and(bd.lt(213)).unmask(0).rename('eds');   // DOY < 213 = before 1 August (EDS)
  var lds = bd.gte(213).unmask(0).rename('lds');                // DOY ≥ 213 = from 1 August (LDS)
  var lastYear = burned.multiply(y).rename('yearBurned');       // the year if burned, else 0
  return burned.addBands([eds, lds, lastYear]).set('year', y)
    .set('system:time_start', ee.Date.fromYMD(y, 7, 1).millis());   // date stamp (1 July) so charts/filters work
}));

var frequency = annual.select('burned').sum().clip(nt).rename('fire_frequency');   // number of years burned (0 to END − START + 1)
var ldsFreq = annual.select('lds').sum().clip(nt);                                  // number of years burned in the LDS
var lastFire = annual.select('yearBurned').max().selfMask();   // most recent burn year; selfMask hides never-burned (0)
var timeSinceFire = ee.Image(END).subtract(lastFire).clip(nt).rename('years_since_fire');   // 0 = burned in END
// Proportion of fires that occur late in the dry season
var ldsShare = ldsFreq.divide(frequency).updateMask(frequency.gt(0)).rename('LDS_share');   // 0–1; masked where never burned

// ---------- 4 Analysis: area burned per year, EDS vs LDS ----------
// For each year, total the km² burned in the EDS and LDS inside a region, then chart them as stacked columns.
var areaKm2 = ee.Image.pixelArea().divide(1e6);   // pixel area in m² ÷ 1 000 000 = km²
function areaSeries(region, label) {
  var fc = annual.map(function(img) {
    // 0/1 band × pixel area = km² burned in that pixel; sum over the region. scale 500 = MODIS pixel size.
    var a = img.select(['eds', 'lds']).multiply(areaKm2).reduceRegion({
      reducer: ee.Reducer.sum(), geometry: region, scale: 500, maxPixels: 1e11});
    return ee.Feature(null, {year: img.get('year'), EDS_km2: a.get('eds'), LDS_km2: a.get('lds')});
  });
  print(ui.Chart.feature.byFeature(fc, 'year', ['EDS_km2', 'LDS_km2']).setChartType('ColumnChart')
    .setOptions({title: 'Area burned by season: ' + label, isStacked: true,
                 colors: ['#4daf4a', '#e41a1c'], vAxis: {title: 'km²'}}));   // green = EDS, red = LDS
  return fc;   // returned so the table can be exported in section 6
}
var arnhemSeries = areaSeries(arnhem, 'western Arnhem Land (approx.)');
var ntSeries = areaSeries(nt.geometry(), 'Northern Territory');

// ---------- 4a Fire regime summary for AREA ----------
// One set of numbers for the study area (your tile when USE_MY_TILE = true) over START–END, at 500 m (MODIS pixels):
//   mean_fire_frequency      = mean number of years burned per pixel
//   mean_LDS_share           = mean share of fires in the late dry season, over pixels that burned at least once
//   pct_burnt_at_least_once  = % of AREA that burned in at least one year
//   pct_unburnt_5yr_plus     = % of AREA unburnt for at least 5 years at END (last fire in END − 5 or earlier,
//                              or no fire at all in START–END)
//   mean_years_since_fire    = mean years since the last fire, over pixels that burned in START–END
//   last_fire_year           = the most recent year any pixel in AREA burned
var regimeSummary = frequency.rename('mean_fire_frequency')
  .addBands(ldsShare.rename('mean_LDS_share'))
  .addBands(frequency.gt(0).multiply(100).rename('pct_burnt_at_least_once'))
  .addBands(timeSinceFire.unmask(99).gte(5).multiply(100).rename('pct_unburnt_5yr_plus'))   // 99 = never burnt in the window
  .addBands(timeSinceFire.rename('mean_years_since_fire'))
  .reduceRegion({reducer: ee.Reducer.mean(), geometry: AREA, scale: 500, maxPixels: 1e10});
var lastFireInArea = lastFire.reduceRegion({reducer: ee.Reducer.max(), geometry: AREA, scale: 500, maxPixels: 1e10});
print('Fire regime summary for AREA, years START–END', START + '–' + END, regimeSummary);
print('Most recent fire year in AREA (last_fire_year)', lastFireInArea.get('yearBurned'));
// Check: pct_burnt_at_least_once and pct_unburnt_5yr_plus are between 0 and 100; mean_fire_frequency is between 0 and
// the number of years (END − START + 1); mean_LDS_share is between 0 and 1.

// ---------- 4b Product comparison: MCD64A1 vs ESA FireCCI51 (START to the earlier of END and 2020) ----------
// FireCCI51 (250 m, MODIS red/NIR) maps smaller fires than MCD64A1 (500 m). The fire option in AT4 uses this check for your tile.
// ESA FireCCI51 covers 2001–2020 only, so the comparison stops at 2020.
var cci = ee.ImageCollection('ESA/CCI/FireCCI/5_1');
// One feature per year with km² burned by each product, and km² where BOTH say burned (their overlap).
var compare = ee.FeatureCollection(ee.List.sequence(START, Math.min(END, 2020)).map(function(y) {
  y = ee.Number(y);
  var cciBurn = cci.filter(ee.Filter.calendarRange(y, y, 'year')).select('BurnDate').max().gt(0).unmask(0);   // 0/1
  var mcdBurn = mcd.filter(ee.Filter.calendarRange(y, y, 'year')).max().gt(0).unmask(0);                      // 0/1
  // scale 250 = the finer FireCCI pixel, so FireCCI is not coarsened; MCD64A1 pixels are simply resampled.
  var a = areaKm2.multiply(mcdBurn).rename('MCD64A1_km2')
    .addBands(areaKm2.multiply(cciBurn).rename('FireCCI51_km2'))
    .addBands(areaKm2.multiply(mcdBurn.and(cciBurn)).rename('both_km2'))
    .reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 250, maxPixels: 1e10});
  return ee.Feature(null, a).set('year', y);
}));
print(ui.Chart.feature.byFeature(compare, 'year', ['MCD64A1_km2', 'FireCCI51_km2', 'both_km2'])
  .setOptions({title: 'Burned area in AREA: MCD64A1 vs FireCCI51', vAxis: {title: 'km²'}, pointSize: 3}));
// Q: In which years do the products disagree most? Relate this to fire size and the season of burning.

// ---------- 5 Visualise ----------
// Map layers. Frequency uses selfMask so never-burned pixels are transparent.
Map.addLayer(frequency.selfMask(), {min: 1, max: END - START + 1, palette: ['#ffffb2', '#fecc5c', '#fd8d3c', '#f03b20', '#bd0026']},
  'Fire frequency ' + START + '–' + END + ' (years burned)');
// Green = mostly EDS fires, yellow = mixed, red = mostly LDS fires.
Map.addLayer(ldsShare, {min: 0, max: 1, palette: ['#1a9641', '#ffffbf', '#d7191c']}, 'Share of fires in late dry season', false);
// Red = burned recently, green = long unburnt (15+ years).
Map.addLayer(timeSinceFire, {min: 0, max: 15, palette: ['#d7191c', '#fdae61', '#a6d96a', '#1a9641']}, 'Years since last fire', false);
Map.addLayer(ee.Image().paint(arnhem, 0, 2), {palette: 'blue'}, 'Western Arnhem Land box');   // outline only

// ---------- 6 Export ----------
// One 3-band GeoTIFF for the NT and two CSV tables, all to Google Drive. Start each in the Tasks tab.
// Task names end in 'example' or 'mytile' so the two runs do not overwrite each other.
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';
// region = NT bounding box; scale 500 = MODIS pixel size; .float() gives all bands one data type.
Export.image.toDrive({image: frequency.addBands(ldsShare).addBands(timeSinceFire).float(),
  description: 'Prac07b_fire_regime_NT_' + START + '_' + END + '_' + RUN_TAG, folder: 'GEE_NT', region: nt.geometry().bounds(),
  scale: 500, crs: 'EPSG:3577', maxPixels: 1e11});   // EPSG:3577 = GDA94 / Australian Albers (equal area)
Export.table.toDrive({collection: arnhemSeries, description: 'Prac07b_Arnhem_EDS_LDS_' + RUN_TAG, folder: 'GEE_NT'});   // CSV by default
Export.table.toDrive({collection: compare, description: 'Prac07b_tile_MCD64A1_vs_FireCCI51_' + RUN_TAG, folder: 'GEE_NT'});

// Q: Where in the NT do fires occur most often? Relate the pattern to rainfall and fuel (grass) production.
// Q: Describe the trend in the EDS vs LDS split in western Arnhem Land since 2006 (start of WALFA). What might explain it?
// Q: Why does the 500 m MODIS product miss many small early-season fires?
// EXT: Test whether the LDS share decreased after 2006 (Mann–Kendall, Prac 02a), and compare inside vs outside the project area (BACI-style design).
// EXT: Validate MCD64A1 against NAFI fire scars (Landsat/Sentinel-derived, firenorth.org.au) for one year; report omission and commission.
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 06](prac06-monitoring-land-clearing.md) · [Prac 08 →](prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md)
