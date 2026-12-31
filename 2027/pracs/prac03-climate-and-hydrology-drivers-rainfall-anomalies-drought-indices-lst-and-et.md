[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 02](prac02-monitoring-vegetation-condition-trends-and-seasonality.md) · [Prac 04 →](prac04-land-cover-mapping-and-landscape-metrics.md)

# Prac 03: Climate and hydrology drivers: rainfall anomalies, drought indices, LST and ET

**When:** [Week 4](../weeks/week04.md) lab (Wed 11 Aug; rainfall anomalies and drought indices, Activities 3.1–3.2; land surface temperature and evapotranspiration, Activity 3.3) · **Scripts:** [`prac03a_rainfall_anomaly.js`](../scripts/prac03a_rainfall_anomaly.js), [`prac03b_drought_indices.js`](../scripts/prac03b_drought_indices.js), [`prac03c_lst_et.js`](../scripts/prac03c_lst_et.js) · **ULOs:** 1, 2, 3 

> **Before you start.**
>
> 1. Open each script in the Code Editor: paste it from this page's [Full scripts](#full-scripts) section (or from [`scripts/`](../scripts)) into a new script (set-up help: [Getting the scripts into the Code Editor](../README.md#getting-the-scripts-into-the-code-editor)).
> 2. Click **Save** (or **Save as**) into your **Owner** repository (**Scripts → Owner**); its version history helps show that the work is yours.
> 3. Set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top of the script (the line marked `<-- EDIT HERE`) to the same number you used in `prac00`. The Console then prints `MY ALLOCATION — student` with your number and tile.
> 4. Each script has a `USE_MY_TILE` switch (block `RUN ON: the teaching example, or MY TILE`). Leave it `false` in class; set it to `true` for your own tile and focus year (`MY_FOCUS_YEAR`, worked out from `STUDENT_NUMBER`: the year `prac00` prints as `Focus year (Pracs 02–03)`).

**Also available in:** Python [`prac03_climate_hydrology_drought.py`](../alternatives/python/prac03_climate_hydrology_drought.py) · R [`prac03_climate_hydrology_drought.R`](../alternatives/r/prac03_climate_hydrology_drought.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Explain the climate drivers behind the vegetation trends of Prac 02, and supply rainfall for RESTREND. With Prac 02, this prac gives the evidence for group topic A (AT2 and AT3) and the climate evidence for the drivers part of AT4.

## 1. Concept notes

Vegetation condition is the state of vegetation relative to what is expected for that place and season. In the NT, condition is driven by rainfall amount and *reliability*. Mean rainfall falls from more than 1,500 mm at Darwin to less than 300 mm at Alice Springs, while variability rises southward.

**Rainfall anomalies.** An anomaly can be expressed in mm, as a % of the mean, as a z-score or as a decile. All are measured against a baseline period (WMO standard 1991–2020).

```math
z=\frac{P-\bar P_{1991\text{–}2020}}{\sigma_{1991\text{–}2020}}
```

**Drought types and indices.**

| Drought type | What is short | Indices used here |
| --- | --- | --- |
| Meteorological | Rainfall | 3-month SPI-type index (SPI = Standardised Precipitation Index; CHIRPS) |
| Agricultural / ecological | Soil moisture, plant water | VCI, TCI, VHI, evaporative stress (ESI), Palmer Drought Severity Index (PDSI, TerraClimate) |
| Hydrological | Streams, groundwater | 12-month SPI-type index |

```math
\mathrm{VCI}=100\frac{\mathrm{NDVI}-\mathrm{NDVI}_{min}}{\mathrm{NDVI}_{max}-\mathrm{NDVI}_{min}}\quad
\mathrm{TCI}=100\frac{\mathrm{LST}_{max}-\mathrm{LST}}{\mathrm{LST}_{max}-\mathrm{LST}_{min}}\quad
\mathrm{VHI}=0.5\,\mathrm{VCI}+0.5\,\mathrm{TCI}
```

VCI (Vegetation Condition Index) and TCI (Temperature Condition Index) are computed per calendar month, so the normal dry season is not mistaken for drought. A VHI (Vegetation Health Index) below 40 is conventionally classed as drought (Kogan, 1995). VHI assumes that a hotter surface means water stress. That holds in water-limited conditions, such as the NT dry season and the arid south. In the wet season, and in wet tropical vegetation, growth is limited more by energy than by water: a warm month can be a good growing month, and cloud leaves few clear LST observations. So treat TCI, and therefore VHI, with caution outside the dry season, and check it against VCI and rainfall (Karnieli et al., 2010). The year 2019 was Australia's driest on record, which makes it a useful test case.

**Land surface temperature (LST) and evapotranspiration (ET).**

- LST is the radiometric skin temperature of the surface, which differs from air temperature. Landsat thermal (100 m, resampled to 30 m) suits urban heat studies; MODIS (1 km, daily/8-day) suits regional monitoring.
- ET links the water and energy balances. In this prac, evaporative stress is ESI = 1 − ET/PET, where PET (potential ET) is the evaporative demand of the air: 0 = vegetation uses all the water the air demands, near 1 = severe water stress. This is a simple ratio index; the Evaporative Stress Index of Anderson et al. (2011) is a different, standardised anomaly of ET/PET, so say which one you mean when you cite it.
- In the Daly River, dry-season flow is sustained by groundwater from limestone aquifers, which makes ET relevant to water allocation.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Rainfall data | CHIRPS pentad (5-day) rainfall (0.05°) | Satellite estimates blended with gauges; long record (1981–) needed for a 30-year baseline | Gauge interpolation (AGCD/SILO); ERA5 | Funk et al. (2015) |
| Rainfall anomaly | Percent of mean and standardised anomaly (z) against 1991–2020 | A z-score makes wet and dry regions comparable, as standardised drought indices do | Deciles; true SPI with a gamma fit (ENV506) | McKee et al. (1993); Guttman (1999) |
| Soil-moisture drought | Palmer Drought Severity Index from TerraClimate | Uses temperature as well as rainfall, so it reflects water demand | SPEI | Abatzoglou et al. (2018) |
| Vegetation stress | VCI, TCI and VHI | Scale NDVI and temperature between each pixel's own historical extremes | NDVI anomaly (z) | Kogan (1995) |
| Land surface temperature | MODIS MOD11A2 LST (8-day, 1 km) | Validated, consistent daily-overpass product | Landsat LST (30 m, sparser in time) | Wan (2008); Ermida et al. (2020) |
| Evapotranspiration | MODIS MOD16A2GF ET and evaporative stress, ESI = 1 − ET/PET | Gap-filled ET with a long record; ESI shows water stress relative to demand | SSEBop, water-balance models | Mu et al. (2011); Anderson et al. (2011) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

Keep a **results log** open while you work. Every "Record" step says what to copy into it. In the Week 4 lab do steps 1–3 of Activities 3.1 and 3.2 and steps 1–2 of Activity 3.3; the "Your tile" steps can be finished after class.

**Activity 3.1 – Rainfall anomalies (`prac03a`).**

The script sums CHIRPS rainfall for each Oct–Apr wet season from 1981/82 to 2024/25 and compares one target season with the 1991–2020 baseline (the 29 wet seasons 1991/92 to 2019/20, which all fall within 1991–2020). `TARGET` is the year the target wet season **starts** (October of `TARGET` to April of `TARGET + 1`).

1. Open `prac03a`, set `STUDENT_NUMBER`, leave `USE_MY_TILE = false` and click **Run**. **Check:** the Console prints `Running on` followed by `teaching example: whole Northern Territory`, and `Target wet season (Oct–Apr)` followed by `2024/2025`.
2. Console: chart `Oct–Apr rainfall (mm), CHIRPS` (one line each for Darwin, Katherine, Tennant Creek and Alice Springs) and chart `Mean monthly rainfall 1991–2020 (mm)`. Record the wettest and driest site and the wettest month. Map: view `'Mean Oct–Apr rainfall (mm)'`, then `'Coefficient of variation (%)'`, and describe the north–south gradients (layers cover each other: untick the others, including `'2024/2025 % of mean'`). **Check:** the x-axis of the first chart runs from 1981 to 2024 (the year each season starts).
3. Map: view `'2024/2025 % of mean'`, `'Standardised anomaly (z)'` and `'Decile'` in turn. Console: record the line `Target season, mean over AREA: anomaly_mm, pct_of_mean, z, decile`, and read the chart `Alice Springs: standardised wet-season rainfall anomaly`. **Check:** `decile` lies between 1 and 10, and `pct_of_mean` is 0 or more.
4. **Your tile and focus year (assessment work: can be finished after class).** Set `USE_MY_TILE = true` and click **Run**. The target becomes the wet season ending in April of your focus year (`TARGET = MY_FOCUS_YEAR − 1`), the rain that fed growth that year. Everything is clipped to your tile (`'AREA outline'`), `My tile` is added to the site charts, and the bar chart becomes `My tile: standardised wet-season rainfall anomaly`. Record `Target wet season (Oct–Apr)` and `Target season, mean over AREA: anomaly_mm, pct_of_mean, z, decile`. In the Tasks tab click **RUN** next to the task that starts `Prac03a_rain_anomaly_mytile_`. **Check:** `Target wet season (Oct–Apr)` ends in your focus year (the second year shown equals `MY_FOCUS_YEAR`); CHIRPS pixels are about 5.5 km, so your 20 km tile holds only a few pixels.

**Activity 3.2 – Vegetation condition and drought (`prac03b`).**

1. Open `prac03b`, set `STUDENT_NUMBER`, leave `USE_MY_TILE = false` and click **Run**. The script computes VCI (MOD13A3), TCI (MOD11A2) and VHI for October 2019, plus 3- and 12-month SPI-type indices and PDSI. **Check:** the Console prints `TARGET month` followed by `2019-10`, and `TerraClimate PDSI images for TARGET month` is 1.
2. Map: compare `'VCI'`, `'TCI'` (off by default) and `'VHI'` one at a time (untick the others), then `'SPI-type 3-month'`, `'SPI-type 12-month'` and `'PDSI (TerraClimate)'`. Record where stress is greatest and whether VCI and TCI agree.
3. Console: chart `Alice Springs region: VCI, TCI, VHI 2017–2021` (the black `'Alice Springs region'` outline on the map) and `Area of AREA with VHI < 40 in TARGET month (km²)`. Record the drought area and the months when VHI was lowest. **Check:** VCI, TCI and VHI on the chart stay between 0 and 100; the drought area is less than `Size of AREA (km²)`.
4. **Your tile and focus year (assessment work: can be finished after class).** Set `USE_MY_TILE = true` and click **Run**. `TARGET` becomes October of your focus year: the late dry season, when stress is normally greatest, and the same month as the teaching example, so you can compare with October 2019. The maps, drought area and export now use your tile, and the chart becomes `My tile: VCI, TCI, VHI` followed by a five-year range that includes your focus year. Record `TARGET month`, `Area of AREA with VHI < 40 in TARGET month (km²)` and the VHI for your focus-year October from the chart. In the Tasks tab click **RUN** next to the task that starts `Prac03b_drought_indices_mytile_`. **Check:** `TARGET month` shows your focus year and `-10`; `Size of AREA (km²)` is close to 400 (a 20 km × 20 km tile); if `TerraClimate PDSI images for TARGET month` is 0, the PDSI layer is empty for that month (TerraClimate is updated once a year), and the other indices are still valid.

**Activity 3.3 – LST and ET (`prac03c`).**

1. Open `prac03c`, set `STUDENT_NUMBER`, leave `USE_MY_TILE = false` and click **Run**. **Part A:** the map opens on Darwin with `'A: LST (°C) Sep–Nov median'`; turn on `'A: NDVI'`. Console: chart `Darwin: LST vs NDVI (build-up season)`. Record which land covers are hottest and coolest and the direction of the trend line. **Check:** the scatter plot's x-axis (NDVI) lies between −1 and 1.
2. **Part B:** zoom out to the south to find `'B: HydroSHEDS basin (level 5)'`. Console: record `Basin area (km²)`, and read the charts `Daly basin: rainfall, actual ET and potential ET (mm/month)` and `Daly basin: day and night LST (°C)`. Record the months when PET is greater than rainfall. Map: view `'B: Evaporative stress (1 − ET/PET), Sep–Oct 2023'` and `'B: Annual ET 2023 (mm)'` one at a time. **Check:** each chart has 12 points (months 1–12) per line; `Part B focus year` is 2023.
3. **Your tile and focus year (assessment work: can be finished after class).** Set `USE_MY_TILE = true` and click **Run**. Part B's map layer names now end in your focus year, the red `'B: AREA outline'` is your tile, and the Console line `B: mean over AREA — ESI (Sep–Oct) and annual ET (mm),` followed by your year gives the tile means. Record them. **Check:** `Part B focus year` equals `MY_FOCUS_YEAR`.
4. **Optional (ENV506 challenge):** map LST and ESI for your tile in your focus year with ENV506 challenge A at the end of `prac03c` (with `USE_MY_TILE = true` it uses your tile and focus year automatically).

**Key code** (copied from section 3 of [`prac03a_rainfall_anomaly.js`](../scripts/prac03a_rainfall_anomaly.js); run the full script for the complete workflow):

```javascript
function wetSeason(y) {
  y = ee.Number(y);   // y arrives as a server-side number from ee.List.sequence
  var start = ee.Date.fromYMD(y, 10, 1), end = ee.Date.fromYMD(y.add(1), 5, 1);   // 1 Oct y to 1 May y+1 (end date is exclusive)
  return chirps.filterDate(start, end).sum().rename('wet_mm')   // sum of all pentads in the season = season total (mm)
    .set('season_start', y).set('system:time_start', start.millis());   // properties used for filtering and chart x-axes
}
var seasons = ee.ImageCollection.fromImages(ee.List.sequence(1981, 2024).map(wetSeason));   // 44 seasons: 1981/82–2024/25
var baseline = seasons.filter(ee.Filter.rangeContains('season_start', 1991, 2019));  // 1991/92–2019/20 (29 seasons)
var mean = baseline.mean().rename('mean');   // long-term mean wet-season total (mm) in each pixel
var sd = baseline.reduce(ee.Reducer.stdDev()).rename('sd');   // year-to-year spread (mm) in each pixel
```

The z-score is then `target.subtract(mean).divide(sd)`, shown on the map as `'Standardised anomaly (z)'`.

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT2, AT3 and AT4.

**Core**

1. Describe the NT rainfall gradient and its variability. How do these shape vegetation, fire and land use?
2. Why is a z-score better than mm for comparing Darwin and Alice Springs?
3. Where was vegetation stress greatest in Oct 2019? Do VCI and TCI agree?
4. Which SPI timescale reflects which type of drought?
5. Which Darwin land covers are hottest? Suggest two urban planning responses.
6. In which months does PET exceed rainfall in the Daly basin, and what sustains dry-season flow?

**Extension (ENV506)**

> **ENV506 cohort only: ready-made challenge scripts.** The ENV506 challenges below come as complete code at the end of the scripts `prac03a`, `prac03b` and `prac03c`, inside blocks headed `ENV506 COHORT ONLY`. To run one, delete its `/* ENV506-… START` line and its `ENV506-… END */` line, then click Run. Set `USE_MY_TILE = true` in the `RUN ON` block and each block uses your tile and focus year automatically; lines marked `EDIT` are optional settings. ENV306 students: leave these blocks commented out; they do not affect the rest of the script. Your marks come from interpreting the charts, tables and maps, not from the code.

1. Run **ENV506 challenge A** in `prac03b` (gamma-fitted SPI, 3- and 12-month) with `USE_MY_TILE = true` (so `TARGET` is October of your focus year), and compare it with the z-score version.
2. Run **ENV506 challenge A** in `prac03a` (lagged correlation between monthly rainfall and NDVI anomalies) for your tile. How many months does vegetation take to respond, and where is the response weak?
3. Run **ENV506 challenge A** in `prac03c` (LST and evaporative stress in your focus year) to find when and where your tile was water-stressed.
4. CHIRPS uses sparse gauges in central Australia. Discuss the bias this introduces and how you would detect it.
5. Evaluate VHI and the SPI-type index as triggers for pastoral drought assistance, considering lag, false alarms and resolution.
6. Discuss what MOD16 ET uncertainty means for Daly River water allocation decisions.

## 4. Link to summative assessment

- **AT2 and AT3, topic A (seasonality and drought):** how far your focus year departed from normal (rainfall anomaly, Activity 3.1 step 4; VCI, TCI and VHI month by month, Activity 3.2 step 4; ESI and annual ET, Activity 3.3 step 3), set against the normal seasonal cycle of your tile (Prac 02, Activity 2.2). VCI vs VHI as the drought indicator is the comparison for AT3.
- **AT4 (oral), part 3 — drivers:** the climate evidence for the drivers part: your focus-year rainfall anomaly and drought indices from this prac, set beside the change and the clearing or fire you found. Give a number for the link where you can, for example the rainfall–NDVI correlation from ENV506 challenge A in `prac03a`, or the slope from RESTREND (ENV506 challenge B in `prac02a`).

## 5. Reading

- Funk, C., et al. (2015). The climate hazards infrared precipitation with stations — a new environmental record for monitoring extremes. *Scientific Data, 2*, 150066. https://doi.org/10.1038/sdata.2015.66
- West, H., Quinn, N., & Horswell, M. (2019). Remote sensing for drought monitoring & impact assessment: Progress, past challenges and future opportunities. *Remote Sensing of Environment, 232*, 111291. https://doi.org/10.1016/j.rse.2019.111291
- Kogan, F. N. (1995). Application of vegetation index and brightness temperature for drought detection. *Advances in Space Research, 15*(11), 91–100. https://doi.org/10.1016/0273-1177(95)00079-T
- Karnieli, A., Agam, N., Pinker, R. T., Anderson, M., Imhoff, M. L., Gutman, G. G., Panov, N., & Goldberg, A. (2010). Use of NDVI and land surface temperature for drought assessment: Merits and limitations. *Journal of Climate, 23*(3), 618–633. https://doi.org/10.1175/2009JCLI2900.1
- Abatzoglou, J. T., et al. (2018). TerraClimate, a high-resolution global dataset of monthly climate and climatic water balance from 1958–2015. *Scientific Data, 5*, 170191. https://doi.org/10.1038/sdata.2017.191
- Ermida, S. L., et al. (2020). Google Earth Engine open-source code for land surface temperature estimation from the Landsat series. *Remote Sensing, 12*(9), 1471. https://doi.org/10.3390/rs12091471
- Mu, Q., Zhao, M., & Running, S. W. (2011). Improvements to a MODIS global terrestrial evapotranspiration algorithm. *Remote Sensing of Environment, 115*, 1781–1800. https://doi.org/10.1016/j.rse.2011.02.019
- McKee, T. B., Doesken, N. J., & Kleist, J. (1993). The relationship of drought frequency and duration to time scales. *Proceedings of the 8th Conference on Applied Climatology*, 179–184. American Meteorological Society. (ENV506 gamma SPI)
- Guttman, N. B. (1999). Accepting the standardized precipitation index: A calculation algorithm. *Journal of the American Water Resources Association, 35*(2), 311–322. https://doi.org/10.1111/j.1752-1688.1999.tb03592.x
- Wan, Z. (2008). New refinements and validation of the MODIS land-surface temperature/emissivity products. *Remote Sensing of Environment, 112*(1), 59–74. https://doi.org/10.1016/j.rse.2006.06.026
- Anderson, M. C., Hain, C., Wardlow, B., Pimstein, A., Mecikalski, J. R., & Kustas, W. P. (2011). Evaluation of drought indices based on thermal remote sensing of evapotranspiration over the continental United States. *Journal of Climate, 24*(8), 2025–2044. https://doi.org/10.1175/2010JCLI3812.1

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac03a_rainfall_anomaly.js</strong> (291 lines)</summary>

```javascript
/**** Prac 03a — Rainfall variability and anomalies (Northern Territory)
 * Data: CHIRPS v2.0 pentad (0.05°, 1981–present). Baseline 1991–2020 (WMO standard normal).
 * NT wet season = October–April.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: was a chosen wet season (default 2024/25) wetter or drier than normal across the NT, and how reliable is
 *   NT rainfall? It sums CHIRPS rainfall for each Oct–Apr wet season (1981/82–2024/25), builds a 1991–2020 baseline,
 *   and maps the target season as an anomaly (mm), % of mean, z-score and decile. Charts compare Darwin, Katherine,
 *   Tennant Creek and Alice Springs along the north–south rainfall gradient.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set USE_MY_TILE (RUN ON block): false = whole NT, 2024/25 season (class example); true = your tile and the
 *       wet season ending in your focus year (TARGET = MY_FOCUS_YEAR − 1, set automatically).
 *       Optional EDIT (example only): the teaching TARGET in section 3 (the year the wet season starts, 1981–2024).
 *   (3) Click Run.
 *   (4) Read the charts in the Console (right panel), turn layers on/off in the Map's Layers list, and start the
 *       export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: mean Oct–Apr rainfall (mm), coefficient of variation (%), target season % of mean, standardised
 *   anomaly (z) and decile (the last three for TARGET).
 *   Console: the target season and its mean anomaly over AREA; charts: wet-season totals per site 1981–2024;
 *   z-score bar chart (Alice Springs, or your tile); mean monthly rainfall per site ('My tile' added when USE_MY_TILE = true).
 *
 * DATA:
 *   UCSB-CHG/CHIRPS/PENTAD — CHIRPS v2.0 rainfall, 5-day (pentad) totals in mm, 0.05° (~5.5 km), 1981–present.
 *   FAO/GAUL/2015/level1 — state boundaries (used to select and clip to the Northern Territory).
 *
 * LINKS:
 *   Prac page: pracs/prac03-climate-and-hydrology-drivers-rainfall-anomalies-drought-indices-lst-and-et.md
 *   Assessment: Prac 03; AT2 and AT3, group topic A (rainfall in your focus year); AT4 (climate drivers).
 *
 * KEY GEE IDEAS:
 *   - Building a new ImageCollection by mapping a function over a list of years (ee.List.sequence(...).map()).
 *   - Collection reducers: sum(), mean(), reduce(ee.Reducer.stdDev()) collapse many images into one.
 *   - Image maths is pixel by pixel: subtract(), divide() give an anomaly in every pixel.
 *   - Charts (ui.Chart.image.*) run a reducer over regions at a given scale and print to the Console.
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
// true: maps, area means and the export use MY_TILE; 'My tile' is added to the site charts; the z-score bar chart
// is drawn for your tile instead of Alice Springs; and the target wet season is the one that ENDS in your focus
// year: TARGET = MY_FOCUS_YEAR − 1, i.e. Oct (MY_FOCUS_YEAR − 1) to Apr (MY_FOCUS_YEAR). See section 3.

// ---------- 1 Study area ----------
// The study area (AREA: the NT, or your tile) and four towns along the north–south rainfall gradient.
// Each town is a 10 km buffer so the charts average several CHIRPS pixels instead of reading one.
// keep only the NT polygon
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
var TEACHING_AREA = nt.geometry();   // teaching example: the whole Northern Territory
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: whole Northern Territory');
var TEACHING_SITES = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Point([130.84, -12.46]).buffer(10000), {name: 'Darwin'}),   // [longitude, latitude]; buffer in metres
  ee.Feature(ee.Geometry.Point([132.26, -14.47]).buffer(10000), {name: 'Katherine'}),
  ee.Feature(ee.Geometry.Point([134.19, -19.65]).buffer(10000), {name: 'Tennant Creek'}),
  ee.Feature(ee.Geometry.Point([133.88, -23.70]).buffer(10000), {name: 'Alice Springs'})
]);   // the 'name' property labels each line in the charts
var MY_TILE_FEATURE = ee.Feature(MY_TILE, {name: 'My tile'});
var sites = USE_MY_TILE ? TEACHING_SITES.merge(ee.FeatureCollection([MY_TILE_FEATURE])) : TEACHING_SITES;
Map.centerObject(AREA, USE_MY_TILE ? 10 : 5);   // zoom level 5 shows the whole NT
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'black', fillColor: '00000000', width: 2}),
  {}, 'AREA outline');

// ---------- 2 Data ----------
// CHIRPS pentad images hold rainfall totals (mm) for about 5 days each; summing them gives seasonal totals.
var chirps = ee.ImageCollection('UCSB-CHG/CHIRPS/PENTAD').select('precipitation');   // band units: mm per pentad

// ---------- 3 Processing: wet-season totals (Oct of year y to Apr of y+1) ----------
// One image per wet season, then a 1991–2020 baseline (mean and standard deviation) to compare a target season against.
// Results are expressed four ways: anomaly in mm, % of mean, z-score and decile (the BoM uses deciles in its drought reports).
function wetSeason(y) {
  y = ee.Number(y);   // y arrives as a server-side number from ee.List.sequence
  var start = ee.Date.fromYMD(y, 10, 1), end = ee.Date.fromYMD(y.add(1), 5, 1);   // 1 Oct y to 1 May y+1 (end date is exclusive)
  return chirps.filterDate(start, end).sum().rename('wet_mm')   // sum of all pentads in the season = season total (mm)
    .set('season_start', y).set('system:time_start', start.millis());   // properties used for filtering and chart x-axes
}
var seasons = ee.ImageCollection.fromImages(ee.List.sequence(1981, 2024).map(wetSeason));   // 44 seasons: 1981/82–2024/25
var baseline = seasons.filter(ee.Filter.rangeContains('season_start', 1991, 2019));  // 1991/92–2019/20 (29 seasons)
var mean = baseline.mean().rename('mean');   // long-term mean wet-season total (mm) in each pixel
var sd = baseline.reduce(ee.Reducer.stdDev()).rename('sd');   // year-to-year spread (mm) in each pixel

// TARGET = the year the target wet season STARTS (October of TARGET to April of TARGET + 1).
// Teaching example: 2024, i.e. the 2024/25 wet season (EDIT the 2024 below to map another season, 1981–2024).
// USE_MY_TILE = true: TARGET = MY_FOCUS_YEAR − 1, the wet season Oct (MY_FOCUS_YEAR − 1) – Apr (MY_FOCUS_YEAR) that ENDS in
// your focus year (the rain that fed vegetation growth in that year). Set automatically; do not edit.
var TARGET = USE_MY_TILE ? MY_FOCUS_YEAR - 1 : 2024;
print('Target wet season (Oct–Apr)', TARGET + '/' + (TARGET + 1));
var target = seasons.filter(ee.Filter.eq('season_start', TARGET)).first();   // first() turns the 1-image collection into an image
var anomMm = target.subtract(mean).rename('anomaly_mm').clip(AREA);   // mm above (+) or below (−) the mean
var pctNormal = target.divide(mean).multiply(100).rename('pct_of_mean').clip(AREA);   // 100 = average; 50 = half the usual rain
var zScore = target.subtract(mean).divide(sd).rename('z').clip(AREA);   // anomaly in standard deviations; comparable between sites

// Decile ranking (BoM style): where does the target season rank among all seasons 1981–2024?
// For each season, 1 where it was drier than the target; the sum counts how many seasons the target beat.
var rank = seasons.map(function(img) { return img.lt(target).rename('lt'); }).sum();
// Rank as a fraction of all seasons, scaled to 1–10. Decile 1 = among the driest 10 %, 10 = among the wettest.
// max(1) stops the driest season scoring 0
var decile = rank.divide(seasons.size()).multiply(10).ceil().max(1).rename('decile').clip(AREA);
// The target season's four measures averaged over AREA (the NT, or your tile). Scale 5566 m = CHIRPS pixel.
print('Target season, mean over AREA: anomaly_mm, pct_of_mean, z, decile',
  anomMm.addBands(pctNormal).addBands(zScore).addBands(decile)
    .reduceRegion({reducer: ee.Reducer.mean(), geometry: AREA, scale: 5566, maxPixels: 1e10}));

// ---------- 4 Analysis ----------
// Charts summarise the maps at the four towns. Each chart averages pixels inside each buffer (reducer: mean)
// at scale 5566 m, roughly the CHIRPS pixel size (0.05°), so GEE does not resample to a finer grid.
print(ui.Chart.image.seriesByRegion({imageCollection: seasons, regions: sites, reducer: ee.Reducer.mean(),
  band: 'wet_mm', scale: 5566, xProperty: 'season_start', seriesProperty: 'name'})   // one line per town
  // '####' stops 1,981-style labels
  .setOptions({title: 'Oct–Apr rainfall (mm), CHIRPS', hAxis: {title: 'Season starting', format: '####'}}));

// Standardised anomaly series for Alice Springs, or for your tile when USE_MY_TILE = true (bar chart)
// Converts every season (not just TARGET) to a z-score against the 1991–2020 baseline.
var alice = USE_MY_TILE ? ee.FeatureCollection([MY_TILE_FEATURE]) : sites.filter(ee.Filter.eq('name', 'Alice Springs'));
var zChartName = USE_MY_TILE ? 'My tile' : 'Alice Springs';
var zSeries = seasons.map(function(img) {
  // keep dates for the x-axis
  return img.subtract(mean).divide(sd).rename('z').copyProperties(img, ['season_start', 'system:time_start']);
});
print(ui.Chart.image.series(zSeries, alice, ee.Reducer.mean(), 5566, 'season_start').setChartType('ColumnChart')
  // bars above 0 = wetter than normal
  .setOptions({title: zChartName + ': standardised wet-season rainfall anomaly', legend: {position: 'none'}}));

// Monthly climatology per site
// For each month, total that month's rain in each year 1991–2020, then average the 30 totals = mean monthly rainfall (mm).
var monthly = ee.ImageCollection.fromImages(ee.List.sequence(1, 12).map(function(m) {
  var yearsSum = ee.List.sequence(1991, 2020).map(function(y) {
    // calendarRange picks images by calendar year and calendar month
    return chirps.filter(ee.Filter.calendarRange(y, y, 'year')).filter(ee.Filter.calendarRange(m, m, 'month')).sum();
  });
  return ee.ImageCollection.fromImages(yearsSum).mean().rename('mm').set('month', m);
}));
print(ui.Chart.image.seriesByRegion({imageCollection: monthly, regions: sites, reducer: ee.Reducer.mean(),
  band: 'mm', scale: 5566, xProperty: 'month', seriesProperty: 'name'}).setChartType('ColumnChart')
  .setOptions({title: 'Mean monthly rainfall 1991–2020 (mm)'}));

// Coefficient of variation (rainfall reliability) — an important driver of NT landscapes
// CV = SD / mean × 100. High CV = unreliable rain (big swings between years), typical of the arid south.
var cv = sd.divide(mean).multiply(100).rename('CV_pct').clip(AREA);

// ---------- 5 Visualise ----------
// Layers are drawn in order; later layers sit on top. Layers added with 'false' start switched off — tick them in Layers.
// min/max set the colour stretch; values outside are shown in the end colours.
Map.addLayer(mean.clip(AREA), {min: 100, max: 1800, palette: ['#fff7bc', '#fec44f', '#41b6c4', '#225ea8', '#081d58']}, 'Mean Oct–Apr rainfall (mm)');
// green = reliable, red = variable
Map.addLayer(cv, {min: 15, max: 60, palette: ['#1a9850', '#ffffbf', '#d73027']}, 'Coefficient of variation (%)', false);
// Brown = drier than normal, white ≈ normal (100 %), blue-green = wetter.
Map.addLayer(pctNormal, {min: 40, max: 160, palette: ['#8c510a', '#d8b365', '#f5f5f5', '#5ab4ac', '#01665e']}, TARGET + '/' + (TARGET + 1) + ' % of mean');
// ±2 SD
Map.addLayer(zScore, {min: -2, max: 2, palette: ['#b2182b', '#ef8a62', '#f7f7f7', '#67a9cf', '#2166ac']}, 'Standardised anomaly (z)', false);
// Deciles 4–7 are white (near average); 1–3 red/orange (below average), 8–10 green (above average).
Map.addLayer(decile, {min: 1, max: 10, palette: ['#a50026', '#f46d43', '#fee08b', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#d9ef8b', '#66bd63', '#006837']}, 'Decile', false);

// ---------- 6 Export ----------
// Writes a 4-band GeoTIFF (anomaly_mm, pct_of_mean, z, decile) to the GEE_NT folder in your Google Drive.
// Nothing happens until you click Run on the task in the Tasks tab.
// float() gives all bands one data type
Export.image.toDrive({image: anomMm.addBands(pctNormal).addBands(zScore).addBands(decile).float(),
  description: 'Prac03a_rain_anomaly_' + (USE_MY_TILE ? 'mytile' : 'example') + '_' + TARGET,
  folder: 'GEE_NT', region: AREA.bounds(), scale: 5566, crs: 'EPSG:4326', maxPixels: 1e10});
  // region: the rectangle around AREA; scale: native CHIRPS resolution (m);
  // EPSG:4326 = latitude/longitude (WGS 84), the grid CHIRPS is stored in

// Q: Describe the north–south rainfall gradient and the gradient in variability (CV). How do they shape NT landscapes?
// Q: Was the target wet season wetter or drier than normal at each site? Which decile?
// Q: Why is a z-score better than mm for comparing Darwin and Alice Springs?
// EXT: CHIRPS blends satellite and gauge data; gauges are sparse in central Australia. Compare CHIRPS with BoM station data (Climate Data Online) for one site and quantify bias.
// EXT: Relate wet-season rainfall anomalies to ENSO (Niño 3.4) and the Indian Ocean Dipole over 1981–2024.
// EXT: Lagged correlation between rainfall and NDVI: ready to run in ENV506 challenge A at the end of this script.

// #####################################################################################################################
// ##  ENV506 COHORT ONLY — CHALLENGE A: Lagged correlation between rainfall and NDVI
// ##  ENV306 students: you do not need this block. Leave it commented out; it does not affect the rest of the script.
// #####################################################################################################################
// HOW TO RUN (ENV506): delete the line  /* ENV506-A START  and the line  ENV506-A END */  below, then click Run.
//   Nothing else needs editing to run it. It uses your tile automatically when USE_MY_TILE = true (RUN ON block);
//   with false it uses a small example square in the Daly. The EDIT line (MAX_LAG) is optional.
// USES: chirps and USE_MY_TILE / MY_TILE from the main script; MODIS monthly NDVI (MOD13A3), 2001–2024.
// FOR YOUR ASSESSMENT (ENV506): show how quickly vegetation in your tile responds to rain, and which land covers respond fastest; use the lag to
//   explain why your focus year's NDVI anomaly may follow the rainfall anomaly by one or more months.
// READING THE OUTPUT:
//   - Column chart: mean correlation (r) between monthly rainfall and NDVI anomalies at lags 0–6 months.
//     The tallest bar is the typical response time; r near 0 at every lag = vegetation not limited by rainfall.
//   - Layer "ENV506-A: best lag (months)" and "ENV506-A: correlation at best lag": map where response is fast
//     (often grasslands) or slow/weak (evergreen forest, riparian vegetation fed by groundwater).
//   - Anomalies are used (each month minus its 2001–2024 mean) so the shared wet–dry cycle does not inflate r.
/* ENV506-A START
// Region: your tile (USE_MY_TILE = true) or, for the class example, a small square in the Daly (not anyone's tile).
var LAG_REGION = USE_MY_TILE ? MY_TILE : ee.Geometry.Rectangle([131.10, -14.00, 131.28, -13.82]);
print('ENV506-A: lag-correlation region', USE_MY_TILE ? MY_TILE_ID : 'example square in the Daly (set USE_MY_TILE = true for your tile)');
var MAX_LAG = 6;   // EDIT (optional): longest lag tested (months)
Map.addLayer(ee.Image().paint(LAG_REGION, 0, 2), {palette: 'red'}, 'ENV506-A: lag-correlation region');
var T0 = ee.Date('2001-01-01'), NM = 24 * 12;   // 288 months, Jan 2001 – Dec 2024
var ndviMon = ee.ImageCollection('MODIS/061/MOD13A3').filterDate('2001-01-01', '2025-01-01').map(function(img) {
  var d = ee.Date(img.get('system:time_start'));
  return img.select('NDVI').multiply(0.0001).rename('NDVI')
    .set({idx: d.difference(T0, 'month').round().int(), month: d.get('month'), 'system:time_start': d.millis()});
});
// Monthly rainfall totals, starting MAX_LAG months earlier so every lag has a partner
var rainMon = ee.ImageCollection.fromImages(ee.List.sequence(-MAX_LAG, NM - 1).map(function(i) {
  var s = T0.advance(ee.Number(i), 'month');
  return chirps.filterDate(s, s.advance(1, 'month')).sum().rename('rain')
    .set({idx: ee.Number(i).int(), month: s.get('month'), 'system:time_start': s.millis()});
}));
// Anomaly = value − mean of the same calendar month (removes the seasonal cycle)
function monthlyAnom(col, band) {
  var clim = ee.ImageCollection.fromImages(ee.List.sequence(1, 12).map(function(m) {
    return col.filter(ee.Filter.eq('month', m)).mean().set('month', m);
  }));
  return col.map(function(img) {
    var c = ee.Image(clim.filter(ee.Filter.eq('month', img.get('month'))).first());
    return img.subtract(c).rename(band).copyProperties(img, ['idx', 'month', 'system:time_start']);
  });
}
var ndviAn = monthlyAnom(ndviMon, 'NDVI'), rainAn = monthlyAnom(rainMon, 'rain');
// Correlation of NDVI in month t with rainfall in month t − lag, per pixel
function lagCorr(lag) {
  var pairs = ndviAn.map(function(img) {
    var r = ee.Image(rainAn.filter(ee.Filter.eq('idx', ee.Number(img.get('idx')).subtract(lag).int())).first());
    return r.select('rain').addBands(img.select('NDVI'));
  });
  return pairs.reduce(ee.Reducer.pearsonsCorrelation()).select('correlation').rename('r_lag' + lag);
}
var lagImgs = [];
for (var lag = 0; lag <= MAX_LAG; lag++) lagImgs.push(lagCorr(lag));
var rStack = ee.Image.cat(lagImgs).clip(LAG_REGION);
var rMean = rStack.reduceRegion({reducer: ee.Reducer.mean(), geometry: LAG_REGION, scale: 1000, maxPixels: 1e10});
var lagRows = ee.FeatureCollection(lagImgs.map(function(img, L) {
  return ee.Feature(null, {lag_months: L, r: rMean.get('r_lag' + L)});
}));
print('ENV506-A: mean r by lag (table)', lagRows);
print(ui.Chart.feature.byFeature(lagRows, 'lag_months', 'r').setChartType('ColumnChart')
  .setOptions({title: 'ENV506-A: rainfall → NDVI correlation by lag (anomalies, 2001–2024)',
               hAxis: {title: 'Lag (months)'}, vAxis: {title: 'Pearson r'}, legend: {position: 'none'}}));
var bestLag = rStack.toArray().arrayArgmax().arrayGet([0]).rename('best_lag');
var bestR = rStack.reduce(ee.Reducer.max()).rename('best_r');
Map.addLayer(bestLag, {min: 0, max: MAX_LAG, palette: ['#1a9850', '#ffffbf', '#d73027']}, 'ENV506-A: best lag (months)');
Map.addLayer(bestR, {min: 0, max: 0.7, palette: ['#f7f7f7', '#6baed6', '#08306b']}, 'ENV506-A: correlation at best lag', false);
ENV506-A END */
// ##################################### end of ENV506 challenge A #################################################
```

</details>

<details>
<summary><strong>prac03b_drought_indices.js</strong> (298 lines)</summary>

```javascript
/**** Prac 03b — Drought indices: VCI, TCI, VHI, SPI-type index and PDSI (Northern Territory)
 * Focus: 2019 — Australia's driest year on record — in central Australia (Alice Springs region).
 * Data: MODIS MOD13A3 (monthly NDVI, 1 km), MOD11A2 (8-day LST, 1 km), CHIRPS pentad, TerraClimate.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how severe and how widespread was drought in the NT in October 2019, and do different drought indices agree?
 *   It maps satellite vegetation and temperature indices (VCI, TCI, VHI), a rainfall-based SPI-type index over 3 and
 *   12 months, and the Palmer Drought Severity Index, then charts VHI for the Alice Springs region over 2017–2021.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set USE_MY_TILE (RUN ON block): false = whole NT, October 2019 (class example); true = your tile and October
 *       of your focus year (set automatically). Optional EDIT (example only): TEACHING_YEAR / TEACHING_MONTH (section 1).
 *   (3) Click Run.
 *   (4) Read the chart and drought area in the Console (right panel), turn layers on/off in the Map's Layers list,
 *       and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers (0–100, red = stressed, green = healthy): VCI, TCI, VHI. Also SPI-type 3- and 12-month maps and PDSI
 *   (brown = dry, teal = wet), the AREA outline and (example only) the Alice Springs region outline.
 *   Console: TARGET month, size of AREA, a VCI/TCI/VHI time-series chart (Alice Springs region 2017–2021, or your
 *   tile around your focus year) and the area (km²) of AREA with VHI < 40.
 *
 * DATA:
 *   MODIS/061/MOD13A3 — monthly NDVI, 1 km, 2001–2024 used here (scale factor 0.0001).
 *   MODIS/061/MOD11A2 — 8-day daytime land surface temperature, 1 km, 2001–2024 used here (scale 0.02, kelvin).
 *   UCSB-CHG/CHIRPS/PENTAD — rainfall, 5-day totals (mm), 0.05° (~5.5 km); 1991–2020 baseline plus the target period.
 *   IDAHO_EPSCOR/TERRACLIMATE — monthly PDSI, ~4 km (1/24°), target month only (scale 0.01).
 *   FAO/GAUL/2015/level1 — state boundaries (NT outline).
 *
 * LINKS:
 *   Prac page: pracs/prac03-climate-and-hydrology-drivers-rainfall-anomalies-drought-indices-lst-and-et.md
 *   Assessment: Prac 03; AT2 and AT3, group topic A (VCI vs VHI in your focus year); AT4 (climate drivers).
 *
 * KEY GEE IDEAS:
 *   - Scale factors: MODIS bands are stored as integers and must be multiplied (and offset) to get real units.
 *   - Calendar filtering: ee.Filter.calendarRange compares a month only with the same month in other years.
 *   - Reusable functions that return images, called many times inside map() to build a time series.
 *   - reduceRegion with ee.Image.pixelArea() to turn a mask into an area (km²).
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
// true: maps, the drought area and the export use MY_TILE; the time-series chart is for your tile (instead of the
// Alice Springs region) and covers the years around your focus year; TARGET = October of your focus year.

// ---------- 1 Study area & parameters ----------
// The study area (AREA: the NT, or your tile), the chart region, the month to map, and the baseline period.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
var TEACHING_AREA = nt.geometry();   // teaching example: the whole Northern Territory
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: whole Northern Territory, Alice Springs region chart');
var alice = ee.Geometry.Rectangle([132.5, -24.5, 135.5, -22.5]);   // teaching chart region [west, south, east, north]
var CHART_REGION = USE_MY_TILE ? AREA : alice;   // region of the VCI/TCI/VHI time-series chart
// The month to map (first day of the month).
// Teaching example: October 2019 (EDIT TEACHING_YEAR / TEACHING_MONTH to map another month, 2001–2024).
// USE_MY_TILE = true: October of your focus year (MY_FOCUS_YEAR), set automatically. October is the late dry season:
// the end of the longest rain-free period, when vegetation and heat stress are normally greatest, and the same month
// as the teaching example, so your results can be compared with Oct 2019.
var TEACHING_YEAR = 2019, TEACHING_MONTH = 10;
var TARGET_YEAR = USE_MY_TILE ? MY_FOCUS_YEAR : TEACHING_YEAR;     // plain JavaScript numbers
var TARGET_MONTH = USE_MY_TILE ? 10 : TEACHING_MONTH;
var TARGET = ee.Date.fromYMD(TARGET_YEAR, TARGET_MONTH, 1);      // month to map
var TARGET_TEXT = TARGET_YEAR + '-' + (TARGET_MONTH < 10 ? '0' : '') + TARGET_MONTH;   // e.g. '2019-10'
print('TARGET month', TARGET_TEXT);
var BASE = ['2001-01-01', '2025-01-01'];   // baseline record (end date exclusive) used for the min/max in VCI and TCI
Map.centerObject(AREA, USE_MY_TILE ? 11 : 5);
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'black', fillColor: '00000000', width: 2}),
  {}, 'AREA outline');
print('Size of AREA (km²)', AREA.area(1000).divide(1e6));

// ---------- 2 Data: monthly NDVI and LST ----------
// Both indices need one image per month. MOD13A3 is already monthly; MOD11A2 (8-day) is averaged into months here.
var ndvi = ee.ImageCollection('MODIS/061/MOD13A3').filterDate(BASE[0], BASE[1])
  // Scale factor 0.0001 converts stored integers to NDVI (−1 to 1). copyProperties keeps the date, which select() drops.
  .map(function(img) { return img.select('NDVI').multiply(0.0001).copyProperties(img, ['system:time_start']); });

var lst8 = ee.ImageCollection('MODIS/061/MOD11A2').filterDate(BASE[0], BASE[1]).select('LST_Day_1km');   // daytime LST
// A list of month numbers 0, 1, 2, ... (one per month in BASE: 288 months)
var months = ee.List.sequence(0, ee.Date(BASE[1]).difference(ee.Date(BASE[0]), 'month').subtract(1));
var lst = ee.ImageCollection.fromImages(months.map(function(n) {
  var s = ee.Date(BASE[0]).advance(n, 'month');   // first day of month n
  // Mean of the 8-day images in that month; × 0.02 gives kelvin; − 273.15 gives °C
  return lst8.filterDate(s, s.advance(1, 'month')).mean().multiply(0.02).subtract(273.15)
    .rename('LST').set('system:time_start', s.millis());
}));

// ---------- 3 Processing: VCI, TCI, VHI per calendar month ----------
// Kogan's indices rescale the current value between the record minimum and maximum FOR THE SAME CALENDAR MONTH,
// so a dry-season October is compared with other Octobers, not with the wet season. 0 = worst on record, 100 = best.
function condition(col, band, date, inverse) {
  var m = date.get('month');   // calendar month (1–12) of the date
  var sameMonth = col.filter(ee.Filter.calendarRange(m, m, 'month'));   // that month in every year 2001–2024
  var mn = sameMonth.min(), mx = sameMonth.max();   // per-pixel record low and high for that month
  var cur = col.filterDate(date, date.advance(1, 'month')).first();   // the image for the month being assessed
  // inverse = true for temperature: a HOT month is stressful, so (max − current) / (max − min) gives low TCI when hot.
  var idx = inverse ? mx.subtract(cur).divide(mx.subtract(mn)) : cur.subtract(mn).divide(mx.subtract(mn));
  return idx.multiply(100).rename(band);   // 0–100 scale
}
// Limit the maps to AREA with a mask, not clip(): the MOD13A3 image keeps MODIS's global sinusoidal footprint, and
// clip() then fails with "Unable to transform edge ... from SR-ORG:6974". Masking gives the same map without that step.
var AREA_MASK = ee.Image.constant(1).clip(AREA).mask();   // 1 inside AREA, masked outside
var vci = condition(ndvi, 'VCI', TARGET, false).updateMask(AREA_MASK);   // Vegetation Condition Index (greenness)
var tci = condition(lst, 'TCI', TARGET, true).updateMask(AREA_MASK);     // Temperature Condition Index (heat)
// Vegetation Health Index: equal-weight average of VCI and TCI
// Caveat: TCI assumes a hotter surface means water stress. That holds when water limits growth (the NT dry season,
// the arid south); in the wet season energy limits growth more, so read TCI and VHI with caution (Karnieli et al. 2010).
var vhi = vci.multiply(0.5).add(tci.multiply(0.5)).rename('VHI');

// ---------- SPI-type index: standardised 3- and 12-month precipitation (z-score of totals) ----------
// Rainfall over the last 3 (or 12) months ending with the target month, expressed as a z-score against the
// same window in 1991–2020. Short windows track meteorological drought; long windows track hydrological drought.
var chirps = ee.ImageCollection('UCSB-CHG/CHIRPS/PENTAD').select('precipitation');
function spa(date, nMonths) {
  var end = date.advance(1, 'month');   // window ends at the end of the target month (end date is exclusive)
  var current = chirps.filterDate(end.advance(-nMonths, 'month'), end).sum();   // current nMonths rainfall total (mm)
  // The same window in each baseline year 1991–2020 (30 totals): each window ends at the end of the SAME calendar
  // month as the target month, in year y. (Built from the target month itself, so a December target gives windows
  // ending Dec 1991 … Dec 2020, not January of the following years.)
  var m = date.get('month');
  var hist = ee.ImageCollection.fromImages(ee.List.sequence(1991, 2020).map(function(y) {
    var e = ee.Date.fromYMD(y, m, 1).advance(1, 'month');   // exclusive end = 1st day of the month after month m of year y
    return chirps.filterDate(e.advance(-nMonths, 'month'), e).sum();
  }));
  return current.subtract(hist.mean()).divide(hist.reduce(ee.Reducer.stdDev())).rename('SPA' + nMonths);   // z = (x − mean) / SD
}
var spa3 = spa(TARGET, 3).clip(AREA);    // Aug–Oct 2019 in the teaching example
var spa12 = spa(TARGET, 12).clip(AREA);  // Nov 2018–Oct 2019 in the teaching example

// ---------- TerraClimate Palmer Drought Severity Index (scale 0.01) ----------
// PDSI is a modelled soil-water balance index. About −4 or lower = extreme drought; +4 or higher = extremely wet.
var pdsiCol = ee.ImageCollection('IDAHO_EPSCOR/TERRACLIMATE').select('pdsi')
  .filterDate(TARGET, TARGET.advance(1, 'month'));
// TerraClimate is updated once a year, so the latest months may not be in Earth Engine yet. Check: this should be 1.
// If it is 0, the 'PDSI (TerraClimate)' layer is empty (the rest of the script still works).
print('TerraClimate PDSI images for TARGET month', pdsiCol.size());
// × 0.01 converts stored integers to PDSI units
var pdsi = ee.Image(ee.Algorithms.If(pdsiCol.size().gt(0), pdsiCol.first().multiply(0.01),
                                     ee.Image.constant(0).rename('pdsi').selfMask())).clip(AREA);

// ---------- 4 Analysis: VHI time series for CHART_REGION (Alice Springs region, or your tile) ----------
// Recomputes VCI, TCI and VHI for each of 60 months (5 years) to show drought building and breaking.
// Teaching example: Jan 2017 – Dec 2021. Your tile: 5 years around your focus year, ending no later than 2024
// (the last year of the record): from MY_FOCUS_YEAR − 2, or from 2020 if MY_FOCUS_YEAR is after 2022.
var CHART_START = USE_MY_TILE ? Math.min(MY_FOCUS_YEAR - 2, 2020) : 2017;   // plain JavaScript number
var vhiSeries = ee.ImageCollection.fromImages(ee.List.sequence(0, 59).map(function(n) {
  var d = ee.Date.fromYMD(CHART_START, 1, 1).advance(n, 'month');
  var v = condition(ndvi, 'VCI', d, false), t = condition(lst, 'TCI', d, true);
  // 3 bands = 3 chart lines
  return v.multiply(0.5).add(t.multiply(0.5)).rename('VHI').addBands(v).addBands(t).set('system:time_start', d.millis());
}));
// Alice Springs rectangle: mean at 5000 m (coarser than the 1 km data, which keeps the chart quick to compute).
// Your tile is small, so it is averaged at the native 1000 m.
print(ui.Chart.image.series(vhiSeries, CHART_REGION, ee.Reducer.mean(), USE_MY_TILE ? 1000 : 5000)
  .setOptions({title: (USE_MY_TILE ? 'My tile' : 'Alice Springs region') + ': VCI, TCI, VHI ' + CHART_START + '–' + (CHART_START + 4),
               vAxis: {viewWindow: {min: 0, max: 100}}}));

// Drought area: VHI < 40 = drought (Kogan's convention)
// pixelArea() gives each pixel's area in m²; ÷ 1e6 = km². The mask keeps only drought pixels, then sum() adds them up.
var droughtKm2 = ee.Image.pixelArea().divide(1e6).updateMask(vhi.lt(40))
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 1000, maxPixels: 1e11});
  // scale 1000 m = MODIS resolution; maxPixels raised because the NT holds well over the default 10 million pixels
print('Area of AREA with VHI < 40 in TARGET month (km²)', droughtKm2);   // the result is a dictionary, key 'area'

// ---------- 5 Visualise ----------
// One shared 0–100 palette for VCI, TCI and VHI (red = poor condition, green = good).
// Z-score and PDSI layers use brown (dry) to teal (wet). Layers with 'false' start off — tick them in Layers.
var ci = {min: 0, max: 100, palette: ['#a50026', '#f46d43', '#fee08b', '#d9ef8b', '#66bd63', '#006837']};
Map.addLayer(vci, ci, 'VCI');
Map.addLayer(tci, ci, 'TCI', false);
Map.addLayer(vhi, ci, 'VHI');
Map.addLayer(spa3, {min: -2, max: 2, palette: ['#8c510a', '#f5f5f5', '#01665e']}, 'SPI-type 3-month', false);
Map.addLayer(spa12, {min: -2, max: 2, palette: ['#8c510a', '#f5f5f5', '#01665e']}, 'SPI-type 12-month', false);
Map.addLayer(pdsi, {min: -4, max: 4, palette: ['#8c510a', '#f5f5f5', '#01665e']}, 'PDSI (TerraClimate)', false);
// paint(geometry, colour, width) draws an outline only (teaching example: the Alice Springs chart region)
if (!USE_MY_TILE) Map.addLayer(ee.Image().paint(alice, 0, 2), {palette: 'black'}, 'Alice Springs region');

// ---------- 6 Export ----------
// A 5-band GeoTIFF (VCI, TCI, VHI, SPA3, SPA12) to the GEE_NT folder in Google Drive. Start it in the Tasks tab.
Export.image.toDrive({image: vci.addBands(tci).addBands(vhi).addBands(spa3).addBands(spa12).float(),
  description: 'Prac03b_drought_indices_' + (USE_MY_TILE ? 'mytile' : 'example') + '_' + TARGET_YEAR + (TARGET_MONTH < 10 ? '0' : '') + TARGET_MONTH,
  folder: 'GEE_NT', region: AREA.bounds(), scale: 1000, crs: 'EPSG:3577', maxPixels: 1e11});
  // EPSG:3577 = GDA94 / Australian Albers, an equal-area projection suited to measuring areas across Australia.
  // The file name is built from TARGET (year and month, e.g. ..._example_201910), so it always matches the mapped month.

// Q: Where was vegetation stress greatest in Oct 2019? Do VCI and TCI agree?
// Q: Compare the 3- and 12-month SPI-type maps. Which reflects meteorological and which hydrological/agricultural drought?
// Q: Why are VCI/TCI computed per calendar month rather than across all months?
// EXT: Our SPI-type index is a z-score of totals. True SPI fits a gamma distribution, then transforms to a standard normal.
//      Ready to run in ENV506 challenge A at the end of this script. Compare the gamma SPI map with the z-score map and
//      explain the differences in arid central Australia.
// EXT: Evaluate each index as a trigger for drought assistance to pastoralists: lag, false alarms and spatial resolution.

// #####################################################################################################################
// ##  ENV506 COHORT ONLY — CHALLENGE A: Gamma-fitted SPI (3- and 12-month)
// ##  ENV306 students: you do not need this block. Leave it commented out; it does not affect the rest of the script.
// #####################################################################################################################
// HOW TO RUN (ENV506): delete the line  /* ENV506-A START  and the line  ENV506-A END */  below, then click Run.
//   Nothing else needs editing to run it. With USE_MY_TILE = true (RUN ON block) it uses your tile and TARGET
//   (October of your focus year) automatically.
// USES: chirps, TARGET, AREA, CHART_REGION, spa3 and spa12 (the z-score SPI-type maps) from the main script.
// FOR YOUR ASSESSMENT (ENV506): with USE_MY_TILE = true, report the gamma SPI for your tile in your focus year, with its drought category;
//   explain why it differs from the z-score version.
// READING THE OUTPUT:
//   - Layers "ENV506-A: SPI-3 (gamma)" and "SPI-12 (gamma)": the standard SPI (McKee et al., 1993).
//     Categories: ≤ −2 extremely dry, −2 to −1.5 severely dry, −1.5 to −1 moderately dry, −1 to 1 near normal,
//     ≥ 1 moderately wet or wetter.
//   - Layer "SPI-3: gamma minus z-score": where rainfall totals are skewed (arid areas, dry-season windows with many
//     zero totals) the z-score version can be misleading; this shows where and by how much.
//   - Console: a check of the gammainc argument order, and mean SPI (gamma and z-score) over your region.
/* ENV506-A START
// Method: for each pixel, fit a gamma distribution to the 30 baseline totals (1991–2020) of the same n-month window
// by the method of moments (shape k = mean² / variance, scale θ = variance / mean, using non-zero totals),
// allow for zero-rain totals (share q), turn the current total into a cumulative probability H, then convert H to a
// standard normal value: SPI = √2 × erfInv(2H − 1), written here as √2 × erfcInv(2 − 2H) (the same thing).
// Check which argument gammainc treats as x: P(a = 1, x = 2) = 1 − e^−2 ≈ 0.865, P(a = 2, x = 1) ≈ 0.264.
var gTest = ee.Number(2).gammainc(1);
var X_FIRST = gTest.gt(0.5);   // true if a.gammainc(b) computes P(shape b, value a)
print('ENV506-A: gammainc check (≈0.865 means value first, ≈0.264 means shape first)', gTest);
function spiGamma(date, nMonths) {
  var endD = date.advance(1, 'month');   // window ends at the end of the target month
  var current = chirps.filterDate(endD.advance(-nMonths, 'month'), endD).sum();
  var m = date.get('month');   // baseline windows end in the same calendar month as the target month (1991–2020)
  var hist = ee.ImageCollection.fromImages(ee.List.sequence(1991, 2020).map(function(y) {
    var e = ee.Date.fromYMD(y, m, 1).advance(1, 'month');
    return chirps.filterDate(e.advance(-nMonths, 'month'), e).sum().rename('precipitation');
  }));
  var q = hist.map(function(img) { return img.eq(0); }).mean();               // share of zero totals
  var nz = hist.map(function(img) { return img.updateMask(img.gt(0)); });     // non-zero totals only
  var mu = nz.mean(), vr = nz.reduce(ee.Reducer.variance());
  var k = mu.pow(2).divide(vr);    // gamma shape
  var theta = vr.divide(mu);       // gamma scale (mm)
  var x = current.divide(theta);
  var G = ee.Image(ee.Algorithms.If(X_FIRST, x.gammainc(k), k.gammainc(x)));   // regularised lower incomplete gamma
  var H = q.add(ee.Image(1).subtract(q).multiply(G)).where(current.eq(0), q);   // probability of a total ≤ current
  H = H.clamp(0.0014, 0.9986);   // keeps SPI within about ±3
  return ee.Image(2).subtract(H.multiply(2)).erfcInv().multiply(Math.SQRT2).rename('SPI' + nMonths);
}
var spiG3 = spiGamma(TARGET, 3).clip(AREA);
var spiG12 = spiGamma(TARGET, 12).clip(AREA);
var spiVis = {min: -2.5, max: 2.5, palette: ['#8c510a', '#d8b365', '#f6e8c3', '#f5f5f5', '#c7eae5', '#5ab4ac', '#01665e']};
Map.addLayer(spiG3, spiVis, 'ENV506-A: SPI-3 (gamma)');
Map.addLayer(spiG12, spiVis, 'ENV506-A: SPI-12 (gamma)', false);
Map.addLayer(spiG3.subtract(spa3), {min: -1, max: 1, palette: ['#b2182b', '#f7f7f7', '#2166ac']}, 'ENV506-A: SPI-3 gamma minus z-score', false);
var SPI_REGION = CHART_REGION;   // Alice Springs region (example), or your tile when USE_MY_TILE = true
var spiStats = spiG3.addBands(spa3).addBands(spiG12).addBands(spa12)
  .reduceRegion({reducer: ee.Reducer.mean(), geometry: SPI_REGION, scale: 5566, maxPixels: 1e10});
print('ENV506-A: mean SPI over region — gamma (SPI3, SPI12) vs z-score (SPA3, SPA12)', spiStats);
ENV506-A END */
// ##################################### end of ENV506 challenge A #################################################
```

</details>

<details>
<summary><strong>prac03c_lst_et.js</strong> (306 lines)</summary>

```javascript
/**** Prac 03c — Land surface temperature and evapotranspiration (Northern Territory)
 * Part A: Darwin urban heat (Landsat 8/9 surface temperature, 30 m resampled from 100 m TIRS)
 * Part B: Daly River basin LST and ET seasonality (MODIS MOD11A2, MOD16A2GF)
 *
 * WHAT THIS SCRIPT DOES:
 *   Part A asks: which parts of Darwin are hottest in the build-up (Sep–Nov), and how does surface temperature relate
 *   to vegetation? It builds a median Landsat LST and NDVI composite for 2021–2024 and plots LST against NDVI.
 *   Part B asks: how do rainfall, evapotranspiration (ET) and temperature change through the year in the Daly River
 *   basin? It builds monthly climatologies (2003–2024) and maps late-dry-season evaporative stress and annual ET
 *   for FOCUS_YEAR (2023 in the example; your focus year with USE_MY_TILE = true).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set USE_MY_TILE (RUN ON block): false = class example; true = your tile and focus year (Part B maps,
 *       AREA means and ENV506 challenge A). You may change START and END (Part B, 1 January dates) to explore.
 *   (3) Click Run.
 *   (4) Read the charts and basin area in the Console (right panel), turn layers on/off in the Map's Layers list,
 *       and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: A: LST (°C) and NDVI for Darwin; B: Daly basin outline, AREA outline, evaporative stress
 *   (1 − ET/PET) Sep–Oct of FOCUS_YEAR, annual ET of FOCUS_YEAR (mm). The map opens on Darwin; zoom out to the
 *   south to see the Daly basin.
 *   Console: Darwin LST vs NDVI scatter plot; Daly basin area (km²); monthly P/ET/PET chart; monthly day/night LST
 *   chart; mean ESI and annual ET over AREA.
 *
 * DATA:
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 Level 2 surface reflectance and
 *     surface temperature, 30 m (thermal band collected at 100 m), Sep–Nov 2021–2024.
 *   WWF/HydroSHEDS/v1/Basins/hybas_5 — HydroSHEDS level 5 river basins (vector).
 *   MODIS/061/MOD11A2 — 8-day day and night LST, 1 km, 2003–2024.
 *   MODIS/061/MOD16A2GF — gap-filled 8-day actual ET and potential ET, 500 m; 2003–2024 used (the collection runs
 *     2000–2025). The non-gap-filled MODIS/061/MOD16A2 only has data from 2021 in Earth Engine, so it is not used.
 *   UCSB-CHG/CHIRPS/PENTAD — rainfall, 5-day totals (mm), 0.05° (~5.5 km), 2003–2024.
 *
 * LINKS:
 *   Prac page: pracs/prac03-climate-and-hydrology-drivers-rainfall-anomalies-drought-indices-lst-and-et.md
 *   Assessment: Prac 03; AT2 and AT3, group topic A (heat and water use); AT4 (climate drivers).
 *
 * KEY GEE IDEAS:
 *   - Cloud masking with bitwiseAnd on a QA band, and scale factors/offsets to convert stored integers to real units.
 *   - map() a function over every image in a collection, then median() to make a cloud-reduced composite.
 *   - Monthly climatologies with ee.Filter.calendarRange, built inside ee.List.sequence(1, 12).map().
 *   - reduceRegion over a basin, and Export.table.toDrive to save the numbers as a CSV.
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
// Part A (Darwin) and the Part B climatology charts (whole Daly basin) are fixed teaching examples.
// The switch sets AREA and FOCUS_YEAR, used by the Part B maps and AREA means and by ENV506 challenge A:
//   false: an example square in the Daly (not anyone's tile) and 2023 (ENV506 challenge A: 2019);
//   true:  MY_TILE and your focus year MY_FOCUS_YEAR.
var TEACHING_AREA = ee.Geometry.Rectangle([131.10, -14.00, 131.28, -13.82]);   // example square in the Daly
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
var FOCUS_YEAR = USE_MY_TILE ? MY_FOCUS_YEAR : 2023;   // year of the Part B ESI and annual ET maps
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Darwin (Part A), Daly basin and example square (Part B)');
print('Part B focus year', FOCUS_YEAR);

// ======================= Part A — Darwin urban heat =======================
// Landsat surface temperature shows how hot the ground surface gets (not air temperature).
// Roofs, roads and bare ground heat up; trees and water stay cooler. We test this with an LST–NDVI plot.
var darwin = ee.Geometry.Rectangle([130.80, -12.52, 131.05, -12.33]);   // [west, south, east, north]
Map.centerObject(darwin, 11);

// prep() is applied to every Landsat image: mask cloud, convert to °C and reflectance, add NDVI.
function prep(img) {
  var qa = img.select('QA_PIXEL');   // bit-packed quality band
  // Bit 1 = dilated cloud, bit 3 = cloud, bit 4 = cloud shadow (as in every prac). (1 << 3) is 8, i.e. only bit 3 set;
  // .eq(0) keeps pixels where the bit is off.
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  // Collection 2 surface temperature: × 0.00341802 + 149.0 gives kelvin; − 273.15 gives °C
  var stC = img.select('ST_B10').multiply(0.00341802).add(149.0).subtract(273.15).rename('LST_C');
  var sr = img.select(['SR_B4', 'SR_B5']).multiply(0.0000275).add(-0.2);   // red and NIR to reflectance (0–1)
  // NDVI = (NIR − red) / (NIR + red)
  return stC.addBands(sr.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDVI')).updateMask(mask)
    .copyProperties(img, ['system:time_start']);   // keep the acquisition date
}
// pool Landsat 8 and 9
var ls = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
  .filterBounds(darwin).filter(ee.Filter.calendarRange(9, 11, 'month'))   // build-up season
  .filterDate('2021-01-01', '2025-01-01').map(prep);   // four build-up seasons, 2021–2024
// Median, not mean: it ignores the occasional too-hot or too-cold value left by missed cloud or haze.
var lstDarwin = ls.median().clip(darwin);
Map.addLayer(lstDarwin.select('LST_C'), {min: 30, max: 55, palette: ['#313695', '#74add1', '#ffffbf', '#f46d43', '#a50026']}, 'A: LST (°C) Sep–Nov median');
Map.addLayer(lstDarwin.select('NDVI'), {min: 0, max: 0.8, palette: ['white', 'green']}, 'A: NDVI', false);

// LST vs NDVI relationship (sample)
// 2000 random 30 m pixels (seed: 3 makes the sample repeatable); geometries: false because only the values are needed.
var sample = lstDarwin.sample({region: darwin, scale: 30, numPixels: 2000, seed: 3, geometries: false});
print(ui.Chart.feature.byFeature(sample, 'NDVI', 'LST_C').setChartType('ScatterChart')   // x = NDVI, y = LST
  // trendlines adds a linear fit
  .setOptions({title: 'Darwin: LST vs NDVI (build-up season)', pointSize: 2, trendlines: {0: {}}}));

// ======================= Part B — Daly River basin =======================
// Monthly averages over 2003–2024 show the wet–dry cycle in rainfall, ET and temperature for a whole catchment.
// The basin is the HydroSHEDS level 5 polygon that contains a point on the Daly River near Oolloo.
var basin = ee.FeatureCollection('WWF/HydroSHEDS/v1/Basins/hybas_5')
  .filterBounds(ee.Geometry.Point([131.25, -14.07]));   // Daly River near Oolloo — check the basin outline
// '00000000' = transparent fill
Map.addLayer(basin.style({color: 'blue', fillColor: '00000000'}), {}, 'B: HydroSHEDS basin (level 5)');
print('Basin area (km²)', basin.geometry().area(100).divide(1e6));   // area() in m² (100 m max error); ÷ 1e6 = km²

var START = '2003-01-01', END = '2025-01-01';   // 22 full years, 2003–2024 (END is exclusive). Keep both on 1 January.
// Number of years from the two dates (plain JavaScript): 2025 − 2003 = 22.
var nYears = parseInt(END.slice(0, 4), 10) - parseInt(START.slice(0, 4), 10);
var lstM = ee.ImageCollection('MODIS/061/MOD11A2').filterDate(START, END).select(['LST_Day_1km', 'LST_Night_1km']);
// Gap-filled MOD16 (MOD16A2GF, 2000–2025 in Earth Engine). The non-gap-filled MOD16A2 has data only from 2021 here.
var et = ee.ImageCollection('MODIS/061/MOD16A2GF').filterDate(START, END).select(['ET', 'PET']);   // actual and potential ET
var rain = ee.ImageCollection('UCSB-CHG/CHIRPS/PENTAD').filterDate(START, END).select('precipitation');

// Monthly climatologies
// One image per calendar month (1–12), each holding mean day/night LST (°C), ET and PET (mm/month) and rainfall (mm/month).
var clim = ee.ImageCollection.fromImages(ee.List.sequence(1, 12).map(function(m) {
  // MODIS LST scale 0.02 → kelvin → °C
  var l = lstM.filter(ee.Filter.calendarRange(m, m, 'month')).mean().multiply(0.02).subtract(273.15);
  // MOD16A2GF: 8-day sums, scale 0.1 mm. Mean 8-day value × (days in month / 8) ≈ monthly total.
  // 30.4 = average days per month
  var e = et.filter(ee.Filter.calendarRange(m, m, 'month')).mean().multiply(0.1).multiply(30.4 / 8);
  // Sum of all of this month's pentads over nYears years ÷ nYears = mean monthly rainfall (mm)
  var p = rain.filter(ee.Filter.calendarRange(m, m, 'month')).sum().divide(nYears).rename('P_mm');
  return l.addBands(e.rename(['ET_mm', 'PET_mm'])).addBands(p).set('month', m);
}));
// Basin-mean values by month. scale 1000 m matches the coarsest MODIS layer (LST) and keeps the reduction quick.
print(ui.Chart.image.series(clim.select(['P_mm', 'ET_mm', 'PET_mm']), basin, ee.Reducer.mean(), 1000, 'month')
  .setOptions({title: 'Daly basin: rainfall, actual ET and potential ET (mm/month)', hAxis: {title: 'Month'}}));
print(ui.Chart.image.series(clim.select(['LST_Day_1km', 'LST_Night_1km']), basin, ee.Reducer.mean(), 1000, 'month')
  .setOptions({title: 'Daly basin: day and night LST (°C)', hAxis: {title: 'Month'}}));

// Evaporative stress index for the late dry season: 1 − ET/PET
// ET/PET near 1 = plants have water to evaporate as fast as the air demands; near 0 = water-limited.
// So ESI near 1 = high stress. Scale factors cancel in the ratio, so no × 0.1 is needed here.
var fyStart = ee.Date.fromYMD(FOCUS_YEAR, 1, 1), fyEnd = ee.Date.fromYMD(FOCUS_YEAR + 1, 1, 1);   // the focus year
var lateDry = et.filter(ee.Filter.calendarRange(9, 10, 'month')).filterDate(fyStart, fyEnd).mean();   // Sep–Oct of FOCUS_YEAR
var esiAll = ee.Image(1).subtract(lateDry.select('ET').divide(lateDry.select('PET'))).rename('ESI');
var esi = esiAll.clip(basin);   // clipped to the basin for display
Map.addLayer(esi, {min: 0.3, max: 1, palette: ['#1a9850', '#ffffbf', '#d73027']}, 'B: Evaporative stress (1 − ET/PET), Sep–Oct ' + FOCUS_YEAR, false);
// Sum of all 8-day ET totals in FOCUS_YEAR, × 0.1 → mm per year
var annualETAll = et.select('ET').filterDate(fyStart, fyEnd).sum().multiply(0.1).rename('annual_ET_mm');
var annualET = annualETAll.clip(basin);   // clipped to the basin for display
Map.addLayer(annualET, {min: 200, max: 1200, palette: ['#ffffcc', '#41b6c4', '#0c2c84']}, 'B: Annual ET ' + FOCUS_YEAR + ' (mm)', false);
// AREA (example square, or your tile) on the map, and the mean of both layers over it. scale 500 m = MOD16 pixel.
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'red', fillColor: '00000000', width: 2}), {}, 'B: AREA outline');
print('B: mean over AREA — ESI (Sep–Oct) and annual ET (mm), ' + FOCUS_YEAR,
  esiAll.addBands(annualETAll).reduceRegion({reducer: ee.Reducer.mean(), geometry: AREA, scale: 500, maxPixels: 1e10}));

// ---------- Export ----------
// Turns each monthly climatology image into a table row of basin means, then saves the 12 rows as a CSV
// (the default format) to the GEE_NT folder in Google Drive. Start it in the Tasks tab; use the CSV for your own graphs.
// The CSV is always the whole Daly basin (USE_MY_TILE does not change it); 'mytile'/'example' in the name only records the switch.
Export.table.toDrive({collection: clim.map(function(img) {
    // reduceRegion arguments in order: reducer, geometry, scale (1000 m), crs (null = default), crsTransform (null),
    // bestEffort (false), maxPixels (1e10)
    return ee.Feature(null, img.reduceRegion(ee.Reducer.mean(), basin.geometry(), 1000, null, null, false, 1e10)).set('month', img.get('month'));
  }), description: 'Prac03c_Daly_climatology_' + (USE_MY_TILE ? 'mytile' : 'example'), folder: 'GEE_NT'});   // ee.Feature(null, ...) = a table row with no geometry

// Q: Which Darwin land covers are hottest and coolest? Quantify the LST–NDVI relationship and suggest urban planning responses.
// Q: In which months does PET exceed rainfall in the Daly basin? What sustains dry-season river flow (hint: groundwater from limestone aquifers)?
// Q: Where is evaporative stress highest late in the dry season? Relate this to riparian vegetation and irrigation.
// EXT: Compare MOD16 ET with ET from a second product (e.g. PML_V2 'CAS/IGSNRR/PML/V2_v018' if available) and discuss uncertainty for water allocation planning.
// EXT: Compute a simple basin water balance P − ET over 2003–2024 and compare with gauged discharge (NT Water Data portal).
// EXT: LST and evaporative stress for your tile in your focus year: ready to run in ENV506 challenge A at the end of this script.

// #####################################################################################################################
// ##  ENV506 COHORT ONLY — CHALLENGE A: LST and ET (evaporative stress) to locate water stress in your focus year
// ##  ENV306 students: you do not need this block. Leave it commented out; it does not affect the rest of the script.
// #####################################################################################################################
// HOW TO RUN (ENV506): delete the line  /* ENV506-A START  and the line  ENV506-A END */  below, then click Run.
//   Nothing else needs editing to run it. With USE_MY_TILE = true (RUN ON block) it uses MY_TILE and your focus
//   year (MY_FOCUS_YEAR) automatically. Lines marked EDIT (stress months, hotspot thresholds) are optional choices.
// USES: AREA and USE_MY_TILE from the main script; MODIS ET/PET (MOD16A2GF, gap-filled) and day LST (MOD11A2)
//   2003–2024 at 1 km; Landsat 5/7/8/9 surface temperature at 30 m.
// FOR YOUR ASSESSMENT (ENV506): show when (months) and where (pixels) your tile was water-stressed in your focus year compared with 2003–2024,
//   and link the hotspots to land cover (Prac 04) and to the rainfall and drought indices (Pracs 03a–b).
// READING THE OUTPUT:
//   - Chart 1: monthly ESI (1 − ET/PET) in the focus year vs the 2003–2024 mean. Above the mean = more stressed.
//   - Chart 2: monthly day LST in the focus year vs the mean. Hotter than normal usually accompanies stress.
//   - Layers: ESI anomaly and LST anomaly for the stress months; "water-stress hotspots" = pixels both more stressed
//     and hotter than normal (thresholds below); Landsat 30 m LST shows the detail within your tile.
//   - Console: hotspot area (ha) and share of the tile.
//   Note: ESI here is the simple index used in this prac (1 − ET/PET), not the ALEXI-based ESI used in the USA.
/* ENV506-A START
var ST_TILE = AREA;   // your tile (USE_MY_TILE = true), or the example square in the Daly
// Focus year: your focus year with USE_MY_TILE = true; 2019 (Australia's driest year on record) in the example.
// (A new variable name, so the Part B FOCUS_YEAR above is not changed.)
var ST_YEAR = USE_MY_TILE ? MY_FOCUS_YEAR : 2019;
print('ENV506-A: tile and focus year', USE_MY_TILE ? MY_TILE_ID : 'example square in the Daly', ST_YEAR);
// Stress months: STRESS_START to STRESS_END (calendar months, both included). Aug–Oct = late dry season.
// What does this window show in the stress anomaly? Try other windows too, and justify your choice.
var STRESS_START = 8, STRESS_END = 10;   // EDIT (optional): stress months; justify your choice
var ESI_ANOM_T = 0.05, LST_ANOM_T = 1.0; // EDIT: hotspot thresholds (ESI above normal by > 0.05 and LST > 1 °C hotter)
Map.centerObject(ST_TILE, 11);
Map.addLayer(ee.Image().paint(ST_TILE, 0, 2), {palette: 'red'}, 'ENV506-A: your tile');
// NOTE: we use the gap-filled MODIS dataset (MOD16A2GF) so there are values for all months 2003–2024.
// MOD16 fill values (32761–32767: water, urban, no data) are already excluded (masked) in the Earth Engine assets.
// The mask below (values ≥ 32700) therefore changes nothing; it is kept only as a harmless safeguard.
var mod16 = ee.ImageCollection('MODIS/061/MOD16A2GF').filterDate('2003-01-01', '2025-01-01').select(['ET', 'PET'])
  .map(function(img) {
    return img.updateMask(img.select('ET').lt(32700).and(img.select('PET').lt(32700))).copyProperties(img, ['system:time_start']);
  });
var lstDay = ee.ImageCollection('MODIS/061/MOD11A2').filterDate('2003-01-01', '2025-01-01').select('LST_Day_1km');
function monthStats(y, m) {
  var s = ee.Date.fromYMD(y, m, 1), e = s.advance(1, 'month');
  var ep = mod16.filterDate(s, e).sum();
  var esiM = ee.Image(1).subtract(ep.select('ET').divide(ep.select('PET'))).rename('ESI');
  var l = lstDay.filterDate(s, e).mean().multiply(0.02).subtract(273.15).rename('LST');   // °C
  return esiM.addBands(l).set({year: y, month: m, 'system:time_start': s.millis()});
}
var allMonths = ee.ImageCollection.fromImages(ee.List.sequence(2003, 2024).map(function(y) {
  return ee.List.sequence(1, 12).map(function(m) { return monthStats(y, m); });
}).flatten());
var focusMonths = allMonths.filter(ee.Filter.eq('year', ST_YEAR));
var stRows = ee.FeatureCollection(ee.List.sequence(1, 12).map(function(m) {
  var f = ee.Image(focusMonths.filter(ee.Filter.eq('month', m)).first())
    .reduceRegion({reducer: ee.Reducer.mean(), geometry: ST_TILE, scale: 1000});
  var c = allMonths.filter(ee.Filter.eq('month', m)).mean()
    .reduceRegion({reducer: ee.Reducer.mean(), geometry: ST_TILE, scale: 1000});
  return ee.Feature(null, {month: m, ESI_focus_year: f.get('ESI'), ESI_2003_2024_mean: c.get('ESI'),
                           LST_focus_year: f.get('LST'), LST_2003_2024_mean: c.get('LST')});
}));
print(ui.Chart.feature.byFeature(stRows, 'month', ['ESI_focus_year', 'ESI_2003_2024_mean'])
  .setOptions({title: 'ENV506-A: evaporative stress (1 − ET/PET) in ' + ST_YEAR + ' vs 2003–2024', hAxis: {title: 'Month'}}));
print(ui.Chart.feature.byFeature(stRows, 'month', ['LST_focus_year', 'LST_2003_2024_mean'])
  .setOptions({title: 'ENV506-A: day LST (°C) in ' + ST_YEAR + ' vs 2003–2024', hAxis: {title: 'Month'}}));
// Stress-month anomalies (focus year minus the 2003–2024 mean of the same months)
var inWin = ee.Filter.calendarRange(STRESS_START, STRESS_END, 'month');
var focusWin = focusMonths.filter(inWin).mean(), climWin = allMonths.filter(inWin).mean();
var esiAnom = focusWin.select('ESI').subtract(climWin.select('ESI')).rename('ESI_anom').clip(ST_TILE);
var lstAnom = focusWin.select('LST').subtract(climWin.select('LST')).rename('LST_anom').clip(ST_TILE);
var hotspot = esiAnom.gt(ESI_ANOM_T).and(lstAnom.gt(LST_ANOM_T)).selfMask();
Map.addLayer(esiAnom, {min: -0.2, max: 0.2, palette: ['#1a9850', '#f7f7f7', '#d73027']}, 'ENV506-A: ESI anomaly, stress months', false);
Map.addLayer(lstAnom, {min: -3, max: 3, palette: ['#2166ac', '#f7f7f7', '#b2182b']}, 'ENV506-A: LST anomaly (°C), stress months', false);
Map.addLayer(hotspot, {palette: '#7f0000'}, 'ENV506-A: water-stress hotspots');
var hsHa = ee.Image.pixelArea().divide(1e4).updateMask(hotspot)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: ST_TILE, scale: 1000}).get('area');
var tileHa = ee.Number(ST_TILE.area(10)).divide(1e4);
print('ENV506-A: water-stress hotspot area (ha), months ' + STRESS_START + '–' + STRESS_END + ' of ' + ST_YEAR, hsHa);
print('ENV506-A: hotspot share of tile (%)', ee.Number(hsHa).divide(tileHa).multiply(100));
// Landsat surface temperature at 30 m for the same months (Landsat 5/7 band ST_B6; Landsat 8/9 band ST_B10)
function lsPrep(band) {
  return function(img) {
    var qa = img.select('QA_PIXEL');
    var ok = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));   // no dilated cloud, cloud or shadow
    return img.select(band).multiply(0.00341802).add(149.0).subtract(273.15).rename('LST_C').updateMask(ok)
      .copyProperties(img, ['system:time_start']);
  };
}
var lsFilter = function(col) {
  return col.filterBounds(ST_TILE).filter(ee.Filter.calendarRange(ST_YEAR, ST_YEAR, 'year')).filter(inWin);
};
var lsAll = lsFilter(ee.ImageCollection('LANDSAT/LT05/C02/T1_L2')).map(lsPrep('ST_B6'))
  .merge(lsFilter(ee.ImageCollection('LANDSAT/LE07/C02/T1_L2')).map(lsPrep('ST_B6')))
  .merge(lsFilter(ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')).map(lsPrep('ST_B10')))
  .merge(lsFilter(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2')).map(lsPrep('ST_B10')));
print('ENV506-A: Landsat scenes in months ' + STRESS_START + '–' + STRESS_END + ' of ' + ST_YEAR, lsAll.size());
var lsMed = ee.Image(ee.Algorithms.If(lsAll.size().gt(0), lsAll.median(), ee.Image.constant(0).rename('LST_C').selfMask()));
Map.addLayer(lsMed.clip(ST_TILE), {min: 30, max: 55, palette: ['#313695', '#74add1', '#ffffbf', '#f46d43', '#a50026']}, 'ENV506-A: Landsat LST (°C, 30 m), stress months', false);
ENV506-A END */
// ##################################### end of ENV506 challenge A #################################################
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 02](prac02-monitoring-vegetation-condition-trends-and-seasonality.md) · [Prac 04 →](prac04-land-cover-mapping-and-landscape-metrics.md)
