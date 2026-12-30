[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 07](prac07-fire-regime-burn-severity-frequency-and-seasonality.md) · [Prac 09 →](prac09-species-distribution-modelling-gouldian-finch.md)

# Prac 08: Radar and lidar: Sentinel-1 floods, GEDI canopy structure and sensor fusion

**When:** [Week 10](../weeks/week10.md) lab (Wed 29 Sep, 10:00 am – 1:00 pm, after the guest lecture; Activities 8.1–8.3 and the tile check (Activity 8.5 step 1) in class; Activities 8.4–8.6 and the steps for your tile after class) · **Scripts:** [`prac08a_flood_sentinel1.js`](../scripts/prac08a_flood_sentinel1.js), [`prac08b_lidar_gedi_canopy.js`](../scripts/prac08b_lidar_gedi_canopy.js), [`prac08c_surface_water_wetlands.js`](../scripts/prac08c_surface_water_wetlands.js), [`prac08d_mangrove_dynamics.js`](../scripts/prac08d_mangrove_dynamics.js) · **ULOs:** 1, 2, 3 

**Also available in:** Python [`prac08_water_floods_mangroves.py`](../alternatives/python/prac08_water_floods_mangroves.py) and [`prac08_lidar_gedi_canopy.py`](../alternatives/python/prac08_lidar_gedi_canopy.py) · R [`prac08_water_floods_mangroves.R`](../alternatives/r/prac08_water_floods_mangroves.R) and [`prac08_lidar_gedi_canopy.R`](../alternatives/r/prac08_lidar_gedi_canopy.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** After seven optical pracs, this prac adds the two other sensor families in one session: radar (Sentinel-1), which sees water through cloud, and lidar (GEDI), which measures canopy height directly. You then combine optical, radar and lidar data to map canopy height across a whole landscape. Surface water, wetlands and mangroves complete the picture of NT water. Tiles differ (most are savanna woodland, some have floodplain, a few reach the coast), so your AT4 oral uses **the one option your tile permits**: the tile check (Activity 8.5 step 1) tells you which. Sentinel-1 flood mapping is reused in Extension E1 (crocodiles) and Extension E2 (urban areas).

**How the session runs.**

| Time | In class | Script |
| --- | --- | --- |
| 10:00–10:50 | Activity 8.1: Sentinel-1 flood mapping, steps 1–7 (teaching example) | `prac08a` |
| 10:50–11:25 | Activity 8.2: explore GEDI lidar | `prac08b` |
| 11:25–12:40 | Activity 8.3: sensor fusion (optical + radar + lidar) | `prac08b` |
| 12:40–1:00 | Activity 8.5 step 1: the tile check, then choose your AT4 option (part 4) | `prac08c` |

After class: the own-tile steps for **the one AT4 option your tile permits** (part 4 of the oral): radar (Activity 8.1 step 8), lidar (Activity 8.4), surface water and wetlands (Activity 8.5 steps 8–9), mangroves (Activity 8.6 steps 6–7, coastal tiles only), or habitat suitability (Prac 09, Week 11). The teaching-example steps of Activities 8.5 and 8.6 take about 20 minutes each: do them in your own time this week, whichever option you choose.

> **Before you start.** Open [`prac08a_flood_sentinel1.js`](../scripts/prac08a_flood_sentinel1.js) and [`prac08b_lidar_gedi_canopy.js`](../scripts/prac08b_lidar_gedi_canopy.js) in the Code Editor and [`prac08c_surface_water_wetlands.js`](../scripts/prac08c_surface_water_wetlands.js) (you need it for the tile check in class), and [`prac08d_mangrove_dynamics.js`](../scripts/prac08d_mangrove_dynamics.js): paste each from this page's [Full scripts](#full-scripts) section (or from `scripts/`) into a new script, then **Save as** in your Owner repository. In each, set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top (the same number as in `prac00`). Keep a results log (a document or spreadsheet) open for every number you record.

> **Read first (about 15 min; watch the recorded Week 10 lecture too).** Before you start, read these summary notes in the *Article review reading list and summary notes* (Learnline, and [reference/article-review-notes.md](../reference/article-review-notes.md)):
>
> - **1.3 Skidmore et al. (2021)**, *Priority list of biodiversity metrics to observe from space* (ecosystem structure)
> - **3.1 Stobo-Wilson et al. (2020)**, drivers of mammal richness in the Top End (habitat complexity)
>
> **Carry these ideas into the prac:**
>
> - Canopy height and biomass are measures of **ecosystem structure**, one of the two Essential Biodiversity Variable (EBV) classes (with ecosystem function) that Skidmore et al. rank as most relevant, feasible and mature for monitoring from space.
> - Habitat structure matters for fauna: more native mammal species persisted where habitat was in better condition, and feral cats were less common where vegetation was structurally more complex (Stobo-Wilson et al. and their companion paper). Ask which parts of that structure GEDI can and cannot see.

## 1. Concept notes

### Radar (SAR) fundamentals (recorded Week 10 lecture, part 1)

SAR is an *active* microwave sensor. It records backscatter (σ⁰) and works through cloud, smoke and darkness, which makes it essential in the NT wet season.

| Property | Meaning | Effect |
| --- | --- | --- |
| Wavelength | C-band ≈ 5.6 cm (Sentinel-1); L-band ≈ 24 cm (ALOS PALSAR-2) | Longer wavelengths penetrate canopies |
| Polarisation | VV and VH (Sentinel-1) | VH (cross-polarised) is sensitive to vegetation volume and suits heterogeneous floodplains |
| Scattering | Specular (calm water → dark); surface; volume; double-bounce (flooded vegetation, buildings → bright) | Open water is darkest because the signal reflects away from the sensor |
| Geometry | Side-looking; ascending vs descending passes | Keep one pass throughout a time series |
| Speckle | Granular "salt and pepper" noise | Smooth with a moving window (boxcar filter), at the cost of spatial detail |

**SAR words used in this prac (plain-language glossary).**

- **σ⁰ (sigma nought, backscatter):** how much of the radar pulse comes back to the satellite from each square metre of ground. Calm water sends little back (dark); rough or structured surfaces send more (bright).
- **dB (decibel):** a logarithmic scale for σ⁰, σ⁰(dB) = 10·log10(σ⁰ linear). Easy to look at (the VV map layers here are stretched from −25 to 0 dB), but not for averaging.
- **VV:** the radar sends and receives vertically polarised waves. Best for open water.
- **VH:** sends vertical, receives horizontal (cross-polarised). Sensitive to vegetation volume.
- **IW (Interferometric Wide swath):** Sentinel-1's standard mode over land, about 250 km wide at 10 m pixels.
- **GRD (Ground Range Detected):** the processed Sentinel-1 product used here: backscatter intensity projected onto the ground, without phase.
- **Ascending / descending pass:** the satellite crosses the area travelling roughly north (ascending, evening) or south (descending, morning), so it looks at the ground from opposite sides.
- **Relative orbit:** the number of the repeating track the image was taken from. Images from the same relative orbit share the same viewing angle and direction, so their backscatter can be compared fairly.

**SAR units in this unit: dB to look, linear to compute.** Earth Engine holds Sentinel-1 in two versions of the same scenes: `COPERNICUS/S1_GRD` in dB (negative values) and `COPERNICUS/S1_GRD_FLOAT` in linear power. Backscatter is a power, and dB is a logarithm of it, so averaging or filtering dB values gives the wrong answer (the mean of −10 dB and −20 dB is −15 dB in dB, but −12.6 dB in power). Every script therefore loads the linear `S1_GRD_FLOAT` collection, does all calculations in linear σ⁰, and uses dB only for map layers and chart axes:

```math
\sigma^0_{\mathrm{lin}}=10^{\,\sigma^0_{\mathrm{dB}}/10}\qquad \sigma^0_{\mathrm{dB}}=10\log_{10}\sigma^0_{\mathrm{lin}}\qquad \text{ratio}=\frac{\sigma^0_{\mathrm{after}}}{\sigma^0_{\mathrm{before}}}\;(\text{shown as }10\log_{10}\text{ratio dB})
```

Composites, speckle filters, ratios, standard deviations, regression predictors and areas all use linear values. Thresholds quoted in dB are converted before use: a 3 dB drop is a linear ratio of 0.50, and −16 dB is 0.025. A darker, wetter "after" image gives a ratio below 1. Medians and minima are the same in either unit, but means, standard deviations and ratios are not.

### Water in NT landscapes

**Hydrological connectivity.** Water links NT landscapes: monsoonal floods connect rivers to floodplains and billabongs, and tides connect mangroves to saltpans. Connectivity governs the movement of fish, sediment, nutrients and salt. Floodplains of the Mary River and Kakadu are internationally important wetlands, threatened by saltwater intrusion and weeds.

**Optical water indices.**

```math
\mathrm{NDWI}=\frac{\rho_{Green}-\rho_{NIR}}{\rho_{Green}+\rho_{NIR}}\qquad \mathrm{MNDWI}=\frac{\rho_{Green}-\rho_{SWIR1}}{\rho_{Green}+\rho_{SWIR1}}
```

Optical indices detect open water well, but miss water under emergent vegetation and are blocked by wet-season cloud.

**JRC Global Surface Water (1984–2021).**

- Occurrence: % of valid observations that are water.
- Seasonality: months of water per year.
- Transitions.
- Yearly seasonal vs permanent classes.

**SAR flood mapping.** Calm water reflects radar away from the sensor (specular reflection) and appears dark. Flood mapping uses change detection: compare a dry reference with the flood period (from the *same relative orbit*), threshold the backscatter drop and low values, and then mask permanent water and steep slopes. Flooded vegetation can instead appear *brighter* through double-bounce scattering.

**Case: Victoria River, Kalkarindji, Feb–Mar 2023.** A slow-moving tropical low brought days of heavy rain to the upper Victoria River. The river at Kalkarindji was forecast to reach about 17.5 m, matching the 2001 record, and about 700 residents of Kalkarindji, Daguragu, Pigeon Hole and nearby communities were evacuated around 1 March 2023 ([ABC News](https://www.abc.net.au/news/2023-03-01/nt-kalkaringi-flooding-victoria-daly/102038966)).

**Mangroves.** Mangroves are intertidal forests that store blue carbon and protect coasts. In summer 2015–16, about 7,400 ha died along about 1,000 km of Gulf of Carpentaria coast from the Roper River (NT) to Karumba (Qld), with about 5,500 ha of that loss in the NT. The likely causes were drought, extreme heat and a temporary sea-level drop of up to 20 cm during a strong El Niño (Duke et al., 2017).

### Lidar fundamentals (recorded Week 10 lecture, part 2)

**Lidar** times laser pulses to reconstruct **3-D vegetation structure**: canopy height, vertical layering, cover and, through allometry, biomass.

| Platform | Example | Coverage | Use |
| --- | --- | --- | --- |
| Airborne (ALS) | NT and Geoscience Australia surveys (ELVIS portal) | Full coverage, < 1 m point spacing, small areas | Detailed canopy and terrain models; validation |
| Spaceborne waveform | GEDI on the International Space Station (April 2019 – March 2023, then in storage; back in operation since April 2024) | \~25 m footprints along tracks, 51.6° N–S | Height (rh metrics), cover, biomass |
| Spaceborne photon-counting | ICESat-2 | Global tracks | Height profiles (downloaded from NASA NSIDC; not used in this prac) |

**GEDI in GEE.**

- **L2A:** relative-height metrics. `rh98` is the height below which 98 % of returned energy lies, a proxy for canopy top height.
- **L2B:** cover and plant area index.
- **L4A:** footprint aboveground biomass density (Mg/ha).
- **L4B:** 1 km gridded mean biomass.

Filter with `quality_flag = 1`, `degrade_flag = 0` and `sensitivity > 0.95`. The script uses the Version 2 monthly GEDI rasters in Earth Engine (April 2019 – March 2023). NASA released Version 3 products in July 2026, and the Earth Engine catalogue now lists Version 3 L2A footprints (`LARSE/GEDI/GEDI02_A_003_INDEX`, April 2019 to mid-2026) as tables; check the catalogue for newer GEDI rasters before you rely on the 2019–2023 window.

**Why fuse sensors?** GEDI samples footprints, not every pixel. Wall-to-wall maps come from training a model on GEDI heights with predictors that cover every pixel:

- **optical** (greenness, moisture);
- **C-band SAR** (canopy volume);
- **L-band SAR** (branches and trunks; less saturation);
- **terrain**.

This is the logic behind global canopy height products (Potapov et al., 2021; Lang et al., 2023), and it reuses the Random Forest workflow from Prac 04, now in regression mode.

**Landscape relevance.** Savanna structure varies along the NT rainfall gradient (Prac 03). It shapes fire behaviour (Prac 07), habitat such as hollow-bearing trees (Prac 09), and the carbon stocks used in savanna-burning accounting.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Flood mapping | Sentinel-1 VV change, after/before ratio, one relative orbit | Radar sees through cloud; open water is dark; one orbit keeps the viewing geometry the same | Single-image thresholding | Twele et al. (2016); Tiwari et al. (2020); Torres et al. (2012) |
| Speckle and units | Boxcar (focal mean) in linear power; dB only for display | Speckle averages out in linear units; averaging dB values is biased | Lee or refined Lee filter | Lee (1980); Mullissa et al. (2021) |
| Canopy height samples | GEDI L2A rh98, quality-filtered | Lidar footprints measure height directly; rh98 approximates top-of-canopy height | Airborne lidar (sparse coverage) | Dubayah et al. (2020) |
| Wall-to-wall height | Random Forest regression from optical, SAR and terrain predictors | The approach of global height maps; RF captures non-linear relations | Linear regression; deep learning | Potapov et al. (2021); Lang et al. (2023); Breiman (2001) |
| Woody structure | ALOS PALSAR L-band HH/HV | Longer wavelength penetrates the canopy and responds to woody biomass | C-band only (Sentinel-1) | Shimada et al. (2014) |
| Evaluation | Hold-out RMSE and R² on 5 km spatial blocks (a random split shown for comparison), residual map, comparison of predictor sets | Blocks keep test footprints away from training footprints, so the error is not flattered by spatial autocorrelation; the residual map shows where the model fails; RF cannot predict outside the training range | Full k-fold spatial block cross-validation | Roberts et al. (2017) |
| Summaries | Height by ESA WorldCover class | Links structure to mapped land cover | Your own classification | Zanaga et al. (2022) |
| Long-term water (8.5) | JRC Global Surface Water (1984–2021) | Validated monthly water history from the whole Landsat archive | Your own Landsat water classification | Pekel et al. (2016) |
| Optical water index (8.5) | MNDWI with a threshold of 0 | MNDWI separates water from built-up and soil better than NDWI; 0 is the usual starting threshold | Otsu's threshold from the image histogram (extension) | Xu (2006); Otsu (1979) |
| Mangroves (8.6) | Dieback and recovery from one consistent record (annual dry-season Landsat NDVI) inside the c. 2000 mangrove extent (Giri), plus agreement between that map and the WorldCover 2021 mangrove class | An NDVI drop in a consistent series shows dieback like the 2015–16 Gulf event; the two extent maps differ in sensor, pixel size and method, so their difference is reported as agreement, not as change | Global Mangrove Watch time series (one method, 1996–2020) | Giri et al. (2011); Zanaga et al. (2022); Duke et al. (2017); Bunting et al. (2022) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

### Radar (in class)

**Activity 8.1 – SAR flood mapping (`prac08a`, in class about 50 minutes).** The script loads linear `COPERNICUS/S1_GRD_FLOAT`, so there is nothing to convert (see *SAR units* in section 1).

1. Open `prac08a_flood_sentinel1.js`. Leave `USE_MY_TILE = false` (teaching example: Victoria River at Kalkarindji) and click **Run**.
2. Read `Running on` and `BEFORE (late dry reference) and AFTER (flood / late wet) dates` (teaching example: reference 1 Oct–29 Nov 2022, flood period 25 Feb–14 Mar 2023; `filterDate` excludes the end date).
3. Read `Flood-period acquisitions (date, pass, relative orbit)` and record the dates and orbits. Then read `Relative orbit used (and its pass)`: by default (`ORBIT = null`) the script uses the orbit of the first flood-period image, and it keeps only that orbit for the reference, the flood composite and the chart. To choose another orbit, set `ORBIT` (RUN ON section) to one of the printed relative orbit numbers and click **Run**.
   - Check: `Images used: before / after` shows at least 1 for both.
4. Turn on `VV before (dB)`, `VV flood period (dB)` (dark = water or smooth surface) and `VV change, 10·log10(after/before) (dB)` (blue = darker during the flood). The script smooths each image (`SMOOTH` = 50 m boxcar) before combining them, then takes the linear ratio after ÷ before.
5. Turn on `Flood extent` and `JRC permanent water`. The flood rule is: ratio below `DIFF_T_DB` = −3 dB (linear 0.50) AND flood-period VV below `WATER_T_DB` = −16 dB (linear 0.025), outside permanent water, on slopes under 5°, in clusters of at least 8 pixels. Read `Flooded area (km²)` and record it.
   - Check: the flooded area is smaller than `Study area (km²)`.
   - Limitation: the rule finds **open** water, which darkens. Water under trees or tall grass can instead get *brighter* (double-bounce), so it is missed, and wind-roughened water can look too bright to pass the −16 dB test. Report the result as open-water flood extent, a minimum estimate of inundation.
6. Set `DIFF_T_DB` (section 3) to −2, click **Run** and record `Flooded area (km²)`. Repeat with −5, then set it back to −3.
   - Check: −2 dB (a smaller drop needed) gives the same or a larger area than −3 dB, and −5 dB gives the same or a smaller area.
7. Read the chart `Mean VV at the probe, one relative orbit (mean of linear σ⁰, shown in dB)`. Look for the dip during the flood and record its date. The chart uses only the relative orbit printed in step 3, so all points share one viewing geometry.
8. **Your tile** (after class; AT4 option (a), radar, if your tile permits it: see the tile check, Activity 8.5 step 1). Set `USE_MY_TILE = true` and click **Run**. The dates follow one rule: `BEFORE` = 1 September – 31 October of `MY_WET_YEAR` − 1 (late dry season) and `AFTER` = 1 February – 31 March of `MY_WET_YEAR` (late wet season). `MY_WET_YEAR` defaults to `MY_CLEARING_START + 4` (2023 or 2024), the last year of your clearing period (Prac 06). You may change it (for example to a year with a big wet season); if you do, record the year and your reason. `PROBE` is the centre of your tile; you may move it to a floodplain or wetland in your tile. Repeat steps 2–7 and record every number, then start the exports (names contain `mytile`) in the **Tasks** tab.
   - Check: `Running on` shows your tile ID, `Study area (km²)` is about 400 km² (a 20 km tile), and `Images used: before / after` is at least 1 for both. If the chart is empty, the probe is outside the chosen orbit's images: move `PROBE` or set `ORBIT`.

**Key code, radar** (copied from [`prac08a_flood_sentinel1.js`](../scripts/prac08a_flood_sentinel1.js); run the full script for the complete workflow):

```javascript
function toDb(img) { return ee.Image(img).log10().multiply(10); }                                                    // display only
function dbToLin(x) { return Math.pow(10, x / 10); }   // client-side: converts one dB NUMBER (not an image) to linear
// ...
// Smooth EACH image first, then combine. Taking the per-pixel minimum of unsmoothed images would pick the darkest
// speckle value, which is biased low (more images = lower minimum) and would look like flooding where nothing changed.
function smooth(img) { return img.select('VV').focalMean(SMOOTH, 'circle', 'meters').copyProperties(img, ['system:time_start']); }
var before = beforeCol.map(smooth).mean().clip(AREA);   // mean of smoothed linear σ⁰ (dry reference)
var after = afterCol.map(smooth).min().clip(AREA);     // min of smoothed images = the most water seen in the flood period
var ratio = after.divide(before).rename('ratioVV');   // linear ratio (water darkens → ratio < 1)
// ...
var DIFF_T_DB = -3;    // a 3 dB drop ...
var WATER_T_DB = -16;  // ... to calm open water, typically darker than −16 dB in VV
var flood = ratio.lt(dbToLin(DIFF_T_DB)).and(after.lt(dbToLin(WATER_T_DB)));   // compared in linear: 0.50 and 0.025
```

### Lidar and sensor fusion (in class, then your tile)

**Study area for Activities 8.2–8.4.** `USE_MY_TILE` (in the `RUN ON` section) chooses it: `false` = the teaching rectangle over the **Adelaide River (west) and Mary River (east) floodplains** and the woodland and riparian forest around them; `true` = your own 20 km Daly tile. Floodplains carry much low vegetation (grassland, sedgeland, wetland), so many GEDI footprints are short and the height model must separate "no trees" from "short trees" as well as predict tree height. Keep this in mind when you read the accuracy numbers and the residual map.

**How the script is paused (mute markers).** The script contains nine marker lines that hold only `/*`, each between two lines of dashes. Everything below the first remaining `/*` is switched off (treated as a comment), so a plain **Run** shows only the first part. Delete the markers **one at a time, from the top down**, and click **Run** after each. In class your demonstrator will tell you when to delete the next one; working alone, follow the table. Do **not** delete the last marker, `/* */` (just above the `Q:` questions): it closes the comment.

| Marker | Delete the `/*` above section… | Click Run, then you should see |
| --- | --- | --- |
| (none deleted) | — | Console: `MY ALLOCATION — student`, `Running on`. Map: `AREA outline`, `A: GEDI rh98 canopy height footprints (m)` (on), `A: GEDI L4B mean biomass 1 km (Mg/ha)` and `A: GEDI L4A biomass footprints (Mg/ha)` (off) |
| 1 | `2a Part A analysis: canopy height along the rainfall gradient` | Console: `A: GEDI rh98 by site (median, p90, n footprints)` and the chart `A: Canopy height (m) along the NT rainfall gradient` |
| 2 | `2b Predictors: optical + C-band SAR + L-band SAR + terrain` | Nothing new (the Sentinel-2 composite is built, but not shown) |
| 3 | `SAR units convention (ENV306/506)` | Nothing new (the Sentinel-1 composite is built, but not shown) |
| 4 | `2c L-band SAR: ALOS PALSAR-2` | Console: `Palsar img`, `Palsar img + HV duplicate`. Map (off): `PALSAR-2 L-band (HV-HH-HV, dB)`, `Sentinel-1 C-band (VH-VV-VH, dB)` |
| 5 | `2d Terrain and the predictor stack` | Console: `Predictor Variables:`, `Predictor band names (should be 16, ending elevation, slope)` |
| 6 | `3 Training data: sample predictors at GEDI footprints` | Console: `GEDI footprints with predictors: train / test (5 km blocks)`, `Training rh98 range (m): min, max` |
| 7 | `3b Model comparison: which sensors predict canopy height best?` | Console: six lines ending `: RMSE (m), R²` (`Optical only`, `C-band SAR only (Sentinel-1)`, `L-band SAR only (PALSAR-2)`, `SAR only (C + L band)`, `Optical + SAR + terrain`, then `Optical + SAR + terrain, RANDOM split (optimistic, comparison only)`), the charts `Observed GEDI rh98 vs predicted (m)` and `B: Hold-out residuals, observed − predicted (m)`. Map (off): `B: Hold-out residuals, observed − predicted (m)` |
| 8 | `4 Wall-to-wall canopy height map` (and `5 Export`) | Map: `B: Predicted canopy height 10 m (m)`. Tasks tab: `Prac08b_canopy_height_example` |
| 9 | `6 GEDI canopy height by land cover class in AREA (AT4 lidar)` | Console: `6: GEDI rh98 by WorldCover class in AREA (table below: n_footprints, mean_rh98_m, median_rh98_m)` with a table, and `6: Total quality-filtered GEDI footprints in AREA` |

**Activity 8.2 – Explore GEDI (`prac08b`, in class about 35 minutes).**

1. Leave `USE_MY_TILE = false` in the `RUN ON` section and click **Run** (no markers deleted). Read `Running on`: it should say `teaching example: Adelaide and Mary River floodplains`.
2. Zoom in on the map until you see the footprints of `A: GEDI rh98 canopy height footprints (m)` (small dots along the ISS ground tracks). Click some with the **Inspector** on the floodplain and some in the woodland, and note their heights. Turn on `A: GEDI L4A biomass footprints (Mg/ha)` and `A: GEDI L4B mean biomass 1 km (Mg/ha)`.
   - Check: rh98 and L4A footprints appear only inside the red `AREA outline`; the 1 km L4B layer is clipped to the NT outline.
3. Delete marker 1 (above `2a Part A analysis: canopy height along the rainfall gradient`) and click **Run**. Open `A: GEDI rh98 by site (median, p90, n footprints)` and read the chart `A: Canopy height (m) along the NT rainfall gradient`. Record median, p90 and count for the four sites in your results log.
   - Check: for every site p90 is greater than or equal to the median (the 90th percentile can never be below the 50th), and `count` is the number of footprints the statistics are based on.

**Activity 8.3 – Sensor fusion: radar and lidar together (`prac08b`, in class about 75 minutes).**

1. Delete markers 2, 3 and 4 (in order) and click **Run**. Turn on `PALSAR-2 L-band (HV-HH-HV, dB)` and `Sentinel-1 C-band (VH-VV-VH, dB)` and compare floodplain, woodland and riparian forest (the predictors are linear; dB is for display only).
2. Delete marker 5 and click **Run**. Open `Predictor band names (should be 16, ending elevation, slope)`.
   - Check: there are 16 names: `B2 B3 B4 B5 B8 B11 B12 NDVI NDMI`, `VV VH VH_VV`, `L_HH L_HV`, `elevation`, `slope`.
3. Delete marker 6 and click **Run**. Record `GEDI footprints with predictors: train / test (5 km blocks)` and `Training rh98 range (m): min, max`.
   - Check: train and test together equal the number of footprints sampled, and test is roughly 20–40 % of the total. The split is by 5 km blocks, not by footprint: GEDI footprints lie about 60 m apart along each track, so a random split would put test footprints next to training footprints and make the error look smaller than it is. Blocks hold different numbers of footprints, so the share is not exactly 30 %.
4. Delete marker 7 and click **Run** (allow a minute or two). Record RMSE and R² from the five lines `Optical only: RMSE (m), R²`, `C-band SAR only (Sentinel-1): RMSE (m), R²`, `L-band SAR only (PALSAR-2): RMSE (m), R²`, `SAR only (C + L band): RMSE (m), R²` and `Optical + SAR + terrain: RMSE (m), R²`. `Optical + SAR + terrain` uses all 16 predictors (including elevation and slope). Then record the sixth line, `Optical + SAR + terrain, RANDOM split (optimistic, comparison only)`: the same model scored on a random split of footprints. Report the block-split figures; the difference between the two lines shows how much a random split flatters the model.
   - Check: every RMSE is 0 or more and every R² is at most 1 (a negative R² means the model is worse than predicting the mean height everywhere).
5. Read the scatter chart `Observed GEDI rh98 vs predicted (m)` (points on the 1:1 line are perfect; a flattened cloud at high values shows saturation) and the histogram `B: Hold-out residuals, observed − predicted (m)`. Turn on the map layer `B: Hold-out residuals, observed − predicted (m)` and zoom in: **blue** footprints are where the model **under-predicts** (GEDI measured taller canopy), **red** where it **over-predicts**. Look at riparian forest, open floodplain and woodland in turn, and record where blue and where red footprints cluster. You need this for challenge question 6.
   - Check: on the scatter chart, no predicted value is below the training minimum or above the training maximum from step 3 (a Random Forest regression predicts averages of training heights).
6. Delete marker 8 and click **Run**. Turn on `B: Predicted canopy height 10 m (m)` and compare it with the footprints. In the **Tasks** tab, start `Prac08b_canopy_height_example` if you want the GeoTIFF.
   - Check: map values also stay within the training range from step 3 (click a few pixels with the Inspector).

**Activity 8.4 – Canopy height by land cover in your tile** (after class; AT4 option (b), lidar, if your tile permits it: see the tile check, Activity 8.5 step 1).

1. Delete marker 9 (above `6 GEDI canopy height by land cover class in AREA (AT4 lidar)`), and make sure markers 1–8 are deleted too (otherwise section 6 is still switched off). Set `USE_MY_TILE = true` and click **Run**.
2. Read `Running on`: it should show your tile ID (the same as in prac00). The red `AREA outline` is your tile.
3. Read the table under `6: GEDI rh98 by WorldCover class in AREA (table below: n_footprints, mean_rh98_m, median_rh98_m)` and `6: Total quality-filtered GEDI footprints in AREA`. Record the table in your results log: it is the canopy summary for your AT4 oral of GEDI canopy height by land cover class for your tile. These are measured GEDI heights (no model).
   - Check: the `n_footprints` column adds up to about `6: Total quality-filtered GEDI footprints in AREA`. A class with only a few footprints gives an unreliable mean: report `n_footprints` beside every mean.
   - Known limitation: WorldCover is a 2021 map; GEDI footprints are from April 2019 to March 2023.
4. The model sections also re-run for your tile (the `: RMSE (m), R²` lines and `B: Predicted canopy height 10 m (m)`); you may use them, but the table in step 3 is what your AT4 oral uses. The export is now `Prac08b_canopy_height_mytile`.
5. Judge what canopy height adds to your analysis, and which GEDI products (rh98 here, or L2B; see the reading link below) would best describe habitat complexity in your tile.

> **Reading link (notes 1.3 and 3.1).** Stobo-Wilson et al. linked native mammal richness to habitat condition, and their companion paper found feral cats less common where habitat was structurally more complex. Much of that structure is in the ground and shrub layers. GEDI rh98 describes the top of the canopy; GEDI L2B products (canopy cover, plant area index and foliage height diversity) describe the vertical profile. Use this in Activity 8.4, step 5.

**Key code, lidar and fusion** (copied from [`prac08b_lidar_gedi_canopy.js`](../scripts/prac08b_lidar_gedi_canopy.js), section `3b Model comparison: which sensors predict canopy height best?`; run the full script for the complete workflow):

```javascript
// Compare sensor combinations — the key question of this lab
var opticalBands = ['B2', 'B3', 'B4', 'B5', 'B8', 'B11', 'B12', 'NDVI', 'NDMI'];
fitAndTest(opticalBands, 'Optical only');
fitAndTest(['VV', 'VH', 'VH_VV'], 'C-band SAR only (Sentinel-1)');   // compare these two lines for the C- vs L-band question
fitAndTest(['L_HH', 'L_HV'], 'L-band SAR only (PALSAR-2)');
fitAndTest(['VV', 'VH', 'VH_VV', 'L_HH', 'L_HV'], 'SAR only (C + L band)');
// All 16 predictors: optical + C-band + L-band + elevation + slope. This model is used for the map.
var best = fitAndTest(bands, 'Optical + SAR + terrain');
```

### Surface water, wetlands and mangroves (tile check in class; the rest in your own time)

**Activity 8.5 – Surface water and wetlands, and the tile check (`prac08c`).** The 38-year Landsat water history (JRC, 1984–2021), and a Sentinel-2 check of wet- and dry-season water. Step 1 is the **tile check** that tells you which AT4 option your tile permits: do it in class (12:40–1:00). Steps 2–7 on the teaching example take about 20 minutes; steps 8–9 are the surface-water option in AT4.

1. **Tile check (in class).** Open `prac08c_surface_water_wetlands.js`, set `USE_MY_TILE = true` and click **Run**. `Running on` should show your tile ID. Record the three `1b:` lines: `1b: WorldCover 2021 area by class in AREA (ha; …)` (a list of `class` and `sum` in ha), `1b: Area where JRC saw water at least once 1984–2021 (ha)` and `1b: Mangrove area c. 2000, Giri (ha)`. The WorldCover numbers are the same as in your Week 2 tile profile (`prac00`, Prac 01 Activity 1.0 step 4) and your Prac 04 comparison, so this confirms what you already know about your tile. Use the table below to choose your AT4 option (part 4) and record your choice and the numbers behind it. Then set `USE_MY_TILE = false` again.

| AT4 option (part 4) | Prac and activity | Your tile permits it when (rule of thumb for this unit) |
| --- | --- | --- |
| (a) Radar: wet-season inundation | Prac 08, Activity 8.1 step 8 | JRC saw water on at least 100 ha, or WorldCover shows water (80) or herbaceous wetland (90). Confirm later: the flood map for your tile (Activity 8.1 step 8) must not be empty |
| (b) Lidar: canopy height by land cover | Prac 08, Activity 8.4 | Tree cover (class 10) is at least 20 % of the tile (about 8,000 ha). Confirm later: at least 100 GEDI footprints fall in the tile (`6: Total quality-filtered GEDI footprints in AREA`, Activity 8.4 step 3) |
| (c) Surface water and wetlands | Prac 08, Activity 8.5 steps 8–9 | JRC saw water on at least 100 ha |
| (d) Mangrove change | Prac 08, Activity 8.6 steps 6–7 | At least 50 ha of mangrove (Giri c. 2000, or WorldCover class 95): coastal tiles only |
| (e) Habitat suitability for your species | Prac 09, Activity 9.3 | Any tile, if your species keeps at least 30 thinned presences (otherwise use the Gouldian finch) |

   - The tile check cannot count GEDI footprints or map floods: for (a) and (b), check the "Confirm later" condition as soon as you run your tile, and switch option if it fails. Most Daly tiles are savanna woodland, so (b) and (e) suit almost every tile; (a) and (c) suit tiles with floodplain or river channels; (d) suits only the few tiles at the coast. If your tile is borderline, ask staff.

2. With `USE_MY_TILE = false`, click **Run** (it runs on the Mary, Wildman, West and South Alligator floodplains).
3. Turn on `Occurrence (% of time water)`, `Seasonality (months water per year)` and `Transition class 1984→2021` one at a time. Use the **Inspector** tab to click three places (a river channel, a billabong, the open floodplain) and record their occurrence and seasonality.
4. Read the chart `JRC water area per year (km²)` (light = seasonal, dark = permanent). Record the years with the most and least seasonal water.
5. Read the chart `JRC no-data area per year (km²)` and the table printed under it. Record the years with a large no-data area: water in those years is under-counted.
   - Check: the `nodata_km2` values in the table match the bar heights in the no-data chart.
6. Turn on `Water (MNDWI>0) 1 Mar–14 Apr 2024` (late wet season) and `Water (MNDWI>0) 15 Sep–31 Oct 2024` (late dry season). Read `Open water km², late wet vs late dry 2024` (two values, each printed as `area` in km²) and record both.
7. Explain why the optical water map misses water under vegetation, and what Sentinel-1 (Activity 8.1) would add.
8. **Your tile** (after class; the surface-water option (c) in your AT4 oral). Set `USE_MY_TILE = true` and click **Run**. Repeat steps 3–6 for your tile and record every number. Start the export `Prac08c_JRC_water_area_mytile` in the **Tasks** tab.
   - Check: `Running on` shows your tile ID, and the water areas are smaller than the tile (about 400 km²).
9. For AT4, report the years with most and least seasonal water in your tile, how these relate to your focus year and rainfall (Prac 03), and the no-data years that limit the record.

**Activity 8.6 – Mangrove change (`prac08d`).** An optical case study of the 2015–16 Gulf of Carpentaria dieback (steps 1–5, about 20 minutes), then the mangrove option (d) in AT4 for coastal tiles (steps 6–7).

1. Open `prac08d_mangrove_dynamics.js` and click **Run** (`USE_MY_TILE = false`: the Roper River mouth to Limmen Bight coast).
2. Turn on `Mangroves 2000 (Giri)`, `Mangroves 2021 (WorldCover)` and `Map agreement (both / Giri only / WorldCover only)`. Read `Mangrove area 2000 (Giri), ha`, `Mangrove area 2021 (WorldCover), ha` and the three `Map agreement (ha)` lines, and record all five.
   - Check: `mapped by both maps` plus `Giri 2000 only` equals the Giri 2000 area, to within a few percent (the agreement is counted on a 30 m grid).
   - The two maps were made from different sensors (Landsat 30 m; Sentinel-1 and -2 at 10 m), on different dates and with different methods. `Giri 2000 only` and `WorldCover 2021 only` therefore mix real change with mapping differences: do not report the difference between the two areas as mangrove loss or gain. Change is measured in steps 3–4 with one consistent record, Landsat NDVI.
3. Read the chart `Mean dry-season NDVI within 2000 mangrove extent` (2014–2024) and record the year with the lowest NDVI.
4. Turn on `dNDVI 2015→2017`, `Dieback (NDVI rule)` and `Recovered by 2024`. Read `Dieback 2015→2017 (NDVI rule), ha` and `Of which NDVI > 0.45 by 2024, ha` and record both.
   - Check: the recovered area is no larger than the dieback area, and the dieback area is no larger than the 2000 mangrove area (dieback is only mapped inside the 2000 mangroves).
   - Limits: an NDVI drop can also come from tidal water or haze left in a composite, and mangroves that established after 2000 are outside the mask. The dry-season median reduces the first; say both in AT4.
5. Is dieback concentrated on the seaward fringe or the landward saltpan edge? Record your answer for challenge question 9.
6. **Your tile** (after class; only if the tile check found at least 50 ha of mangrove). Set `USE_MY_TILE = true` and click **Run**. Read `Mangrove status`: if it says the option does not suit your tile, choose another option. Otherwise record the step 2–4 numbers for your tile. You may change `YEAR_BEFORE`, `YEAR_AFTER` and `RECOVERY_YEAR` (section 1) to years that matter for your tile, all within 2014–2024 and in that order; the labels follow your years. Say why you chose them. Start the export `Prac08d_mangrove_dieback_mytile`.
7. For AT4, report the NDVI trend and any dieback and recovery in your tile (the change results), then the agreement between the 2000 and 2021 maps and why it is not a change estimate.

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT4.

**Core**

1. Why is SAR preferred for wet-season flood mapping, and why must the images share an orbit?
2. How does `Flooded area (km²)` change when you set `DIFF_T_DB` to −2 dB and to −5 dB (Activity 8.1, step 6)? Which error (missed flood or false flood) does each threshold favour?
3. How do lidar, SAR and optical sensors "see" vegetation differently (height, structure and moisture, greenness)?
4. How does canopy height change along the rainfall gradient? Link this to savanna structure and fire.
5. Which sensor combination predicts height best? Compare `C-band SAR only (Sentinel-1)` with `L-band SAR only (PALSAR-2)`: which helps more here, and why would L-band be expected to help more than C-band in woodland?
6. Where does the model under-predict (blue footprints in `B: Hold-out residuals, observed − predicted (m)`), for example in tall riparian forest? Explain this in terms of saturation.
7. For the AT4 option your tile permits, name one management decision your tile result informs and one limitation a decision-maker must know.

**Surface water and mangroves (Activities 8.5–8.6)**

8. Which parts of the Kakadu floodplains are permanent vs seasonal water (Activity 8.5)? Link this to connectivity.
9. Is mangrove dieback concentrated on the seaward fringe or the landward saltpan edge (Activity 8.6)? Why?

**Extension (ENV506)**

1. Replace the fixed SAR thresholds with Otsu thresholding, and add HAND (`MERIT/Hydro/v1_0_1`, band `hnd`).
2. Fuse Sentinel-1 VH with MNDWI to detect water under vegetation in Kakadu, and evaluate what each sensor adds.
3. GEDI geolocation error is about 10 m. Test whether aggregating predictors to 30 m improves the height model, and explain the result.
4. Model GEDI L4A biomass instead of height, and discuss its use and limits for savanna carbon accounting.

## 4. Link to summative assessment

- **AT4 (oral), part 4 — the option your tile permits:** one result for your tile from the options in the table in Activity 8.5 step 1. From this prac: (a) radar, Sentinel-1 wet-season open-water inundation with statistics in linear units (Activity 8.1 step 8); (b) lidar, GEDI canopy height by land cover class (Activity 8.4); (c) surface water and wetlands (Activity 8.5 steps 8–9); (d) mangrove change, coastal tiles only: dieback and recovery from Landsat NDVI, with the agreement between the 2000 and 2021 maps (Activity 8.6 steps 6–7). Option (e), habitat suitability, is in Prac 09. Say why the option suits your tile and what it adds to your optical results.

## 5. Reading

- Breiman, L. (2001). Random forests. *Machine Learning, 45*(1), 5–32. https://doi.org/10.1023/A:1010933404324
- Bunting, P., et al. (2022). Global mangrove extent change 1996–2020: Global Mangrove Watch version 3.0. *Remote Sensing, 14*(15), 3657. https://doi.org/10.3390/rs14153657
- Dubayah, R., et al. (2020). The Global Ecosystem Dynamics Investigation: High-resolution laser ranging of the Earth's forests and topography. *Science of Remote Sensing, 1*, 100002. https://doi.org/10.1016/j.srs.2020.100002
- Duke, N. C., et al. (2017). Large-scale dieback of mangroves in Australia's Gulf of Carpentaria: A severe ecosystem response, coincidental with an unusually extreme weather event. *Marine and Freshwater Research, 68*, 1816–1829. https://doi.org/10.1071/MF16322
- Giri, C., Ochieng, E., Tieszen, L. L., Zhu, Z., Singh, A., Loveland, T., Masek, J., & Duke, N. (2011). Status and distribution of mangrove forests of the world using earth observation satellite data. *Global Ecology and Biogeography, 20*(1), 154–159. https://doi.org/10.1111/j.1466-8238.2010.00584.x
- Lang, N., Jetz, W., Schindler, K., & Wegner, J. D. (2023). A high-resolution canopy height model of the Earth. *Nature Ecology & Evolution, 7*, 1778–1789. https://doi.org/10.1038/s41559-023-02206-6
- Lee, J.-S. (1980). Digital image enhancement and noise filtering by use of local statistics. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-2*(2), 165–168. https://doi.org/10.1109/TPAMI.1980.4766994
- Mullissa, A., Vollrath, A., Odongo-Braun, C., et al. (2021). Sentinel-1 SAR backscatter analysis ready data preparation in Google Earth Engine. *Remote Sensing, 13*(10), 1954. https://doi.org/10.3390/rs13101954
- Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics, 9*(1), 62–66. https://doi.org/10.1109/TSMC.1979.4310076
- Pekel, J.-F., Cottam, A., Gorelick, N., & Belward, A. S. (2016). High-resolution mapping of global surface water and its long-term changes. *Nature, 540*, 418–422. https://doi.org/10.1038/nature20584
- Potapov, P., et al. (2021). Mapping global forest canopy height through integration of GEDI and Landsat data. *Remote Sensing of Environment, 253*, 112165. https://doi.org/10.1016/j.rse.2020.112165
- Roberts, D. R., Bahn, V., Ciuti, S., et al. (2017). Cross-validation strategies for data with temporal, spatial, hierarchical, or phylogenetic structure. *Ecography, 40*(8), 913–929. https://doi.org/10.1111/ecog.02881
- Shimada, M., et al. (2014). New global forest/non-forest maps from ALOS PALSAR data (2007–2010). *Remote Sensing of Environment, 155*, 13–31. https://doi.org/10.1016/j.rse.2014.04.014
- Skidmore, A. K., et al. (2021). Priority list of biodiversity metrics to observe from space. *Nature Ecology & Evolution, 5*, 896–906. https://doi.org/10.1038/s41559-021-01451-x (article review notes)
- Stobo-Wilson, A. M., et al. (2020). Bottom-up and top-down processes influence contemporary patterns of mammal species richness in Australia's monsoonal tropics. *Biological Conservation, 247*, 108638. https://doi.org/10.1016/j.biocon.2020.108638 (article review notes)
- Tiwari, V., et al. (2020). Flood inundation mapping — Kerala 2018; Harnessing the power of SAR, automatic threshold detection method and Google Earth Engine. *PLoS ONE, 15*(8), e0237324. https://doi.org/10.1371/journal.pone.0237324
- Tolan, J., et al. (2024). Very high resolution canopy height maps from RGB imagery using self-supervised vision transformer and convolutional decoder trained on aerial lidar. *Remote Sensing of Environment, 300*, 113888. https://doi.org/10.1016/j.rse.2023.113888
- Torres, R., Snoeij, P., Geudtner, D., et al. (2012). GMES Sentinel-1 mission. *Remote Sensing of Environment, 120*, 9–24. https://doi.org/10.1016/j.rse.2011.05.028
- Twele, A., Cao, W., Plank, S., & Martinis, S. (2016). Sentinel-1-based flood mapping: A fully automated processing chain. *International Journal of Remote Sensing, 37*(13), 2990–3004. https://doi.org/10.1080/01431161.2016.1192304
- Xu, H. (2006). Modification of normalised difference water index (NDWI) to enhance open water features in remotely sensed imagery. *International Journal of Remote Sensing, 27*(14), 3025–3033. https://doi.org/10.1080/01431160600589179
- Zanaga, D., Van De Kerchove, R., Daems, D., et al. (2022). *ESA WorldCover 10 m 2021 v200*. Zenodo. https://doi.org/10.5281/zenodo.7254221

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac08a_flood_sentinel1.js</strong> (240 lines)</summary>

```javascript
/**** Prac 08a — Flood mapping with Sentinel-1 SAR: Victoria River, Kalkarindji (NT), Feb–Mar 2023
 * A slow-moving tropical low brought days of heavy rain; Kalkarindji, Daguragu and Pigeon Hole were evacuated (from 1 March 2023).
 * Method: change detection on VV backscatter between a dry reference and the flood period.
 * Units: statistics in linear σ⁰; dB for display only (see the SAR units convention below).
 *
 * WHAT THIS SCRIPT DOES:
 *   Maps the extent of the February–March 2023 Victoria River flood around Kalkarindji using Sentinel-1 radar,
 *   which sees through cloud. Calm open water reflects the radar pulse away from the sensor, so flooded ground
 *   turns dark. We flag pixels that became much darker than a late-dry reference AND are now water-dark,
 *   remove permanent water and steep slopes, and report the flooded area.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in MY ALLOCATION. USE_MY_TILE (RUN ON section): false = teaching example (Kalkarindji 2023);
 *       true = your tile, BEFORE = 1 Sep – 31 Oct of MY_WET_YEAR − 1, AFTER = 1 Feb – 31 Mar of MY_WET_YEAR.
 *       Optional EDIT lines: MY_WET_YEAR, PROBE and ORBIT (RUN ON section), SMOOTH, DIFF_T_DB and WATER_T_DB (section 3).
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for acquisition dates, image counts, flooded area and the VV chart;
 *       turn layers on/off in the Map's Layers list; start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: study area outline, Kalkarindji marker (teaching example), VV before and during the flood (dB), VV change (dB),
 *     JRC permanent water, flood extent.
 *   - Console: flood-period acquisition dates, pass and relative orbit; the relative orbit used; number of before/after
 *     images; flooded area (km²); a chart of mean VV (dB) at the probe for one relative orbit showing the flood pulse.
 *
 * DATA:
 *   - Sentinel-1 C-band SAR GRD, COPERNICUS/S1_GRD_FLOAT, IW mode, VV and VH, 10 m (linear σ⁰); teaching example
 *     Oct 2022 – Jun 2023, your tile Sep of MY_WET_YEAR − 1 to Jun of MY_WET_YEAR.
 *   - JRC Global Surface Water v1.4, JRC/GSW1_4/GlobalSurfaceWater, 30 m, 1984–2021 (seasonality band).
 *   - NASADEM elevation, NASA/NASADEM_HGT/001, 30 m (≈ year 2000), used for slope.
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08 (Activity 8.1) and AT4 (option (a), radar, Activity 8.1 step 8); also supports Extension E1.
 *
 * KEY GEE IDEAS:
 *   - SAR units: load linear σ⁰ (S1_GRD_FLOAT), do all maths in linear units, convert to dB only for display.
 *   - Filtering a collection by metadata (instrument mode, polarisation, relative orbit) with ee.Filter.
 *   - Client-side vs server-side: dbToLin() is plain JavaScript (Math.pow) on numbers; toDb() works on ee.Image.
 *   - Neighbourhood operations (focalMean, connectedPixelCount) and reduceRegion for area; exports.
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
// Teaching example: the Victoria River floodplain around Kalkarindji, flood of Feb–Mar 2023.
var TEACHING_AREA = ee.Geometry.Rectangle([130.40, -17.80, 131.20, -17.00]);   // [west, south, east, north] in degrees
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Victoria River at Kalkarindji, 2023 flood');
// Your tile: wet-season change between a late-dry reference and the late wet season, with one simple rule:
//   BEFORE = 1 Sep – 31 Oct of year MY_WET_YEAR − 1 (late dry season: little surface water)
//   AFTER  = 1 Feb – 31 Mar of year MY_WET_YEAR       (late wet season: floodplains most often inundated)
// MY_WET_YEAR defaults to the last year of your clearing period (MY_CLEARING_START + 4 = 2023 or 2024), so the AT4 radar result uses the
// same years as your clearing period (Prac 06). You may change it (e.g. to a year with a known big wet season); say why in your results log.
var MY_WET_YEAR = MY_CLEARING_START + 4;   // <-- EDIT (optional, only used when USE_MY_TILE = true)
// filterDate excludes the end date, so the end dates below are the day AFTER 31 Oct and 31 Mar.
var BEFORE = USE_MY_TILE ? [(MY_WET_YEAR - 1) + '-09-01', (MY_WET_YEAR - 1) + '-11-01'] : ['2022-10-01', '2022-11-30'];
var AFTER  = USE_MY_TILE ? [MY_WET_YEAR + '-02-01', MY_WET_YEAR + '-04-01'] : ['2023-02-25', '2023-03-15'];
// PROBE: a 1 km circle for the VV time-series chart. Teaching example: a floodplain point near Kalkarindji.
// Your tile: the tile centre (you may replace it with a point on a floodplain or wetland in your tile).
var PROBE = USE_MY_TILE ? MY_TILE.centroid(10).buffer(1000) : ee.Geometry.Point([130.83, -17.45]).buffer(1000);
var PULSE = USE_MY_TILE ? [BEFORE[0], MY_WET_YEAR + '-07-01'] : ['2022-10-01', '2023-07-01'];   // chart dates (end date exclusive: Oct 2022 – Jun 2023)
// ORBIT: null = automatic (the relative orbit of the first flood-period image), or type one of the relative orbit
// numbers printed in 'Flood-period acquisitions' to choose it yourself.
var ORBIT = null;   // <-- EDIT (optional)
print('BEFORE (late dry reference) and AFTER (flood / late wet) dates', BEFORE, AFTER);

// ---------- 1 Study area & dates ----------
// BEFORE is a dry reference with no flooding; AFTER covers the flood peak (teaching) or the late wet season (your tile).
Map.centerObject(AREA, USE_MY_TILE ? 12 : 10);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)
print('Study area (km²)', AREA.area(10).divide(1e6));   // for self-checks: a 20 km tile is 400 km²
if (!USE_MY_TILE) {
  Map.addLayer(ee.Geometry.Point([130.83, -17.43]), {color: 'red'}, 'Kalkarindji (approx.)');
}

// ---------- SAR units convention (ENV306/506) ----------
// COPERNICUS/S1_GRD_FLOAT stores backscatter (σ⁰) as LINEAR power (its twin, COPERNICUS/S1_GRD, stores the same
// values in dB). So the data arrive in linear units: averages, medians of composites, ratios, filters, thresholds and
// all statistics are computed in LINEAR power units; dB is used ONLY for display (map layers, chart axes).
// Thresholds quoted in dB in the literature are converted to linear with dbToLin().
// Why: dB is a logarithm. Averaging logarithms is not the same as averaging power (it biases the mean low),
// and a ratio in linear units is a difference in dB. So: do the maths in linear units, and convert to dB only to look.
function toDb(img) { return ee.Image(img).log10().multiply(10); }                                                    // display only
function dbToLin(x) { return Math.pow(10, x / 10); }   // client-side: converts one dB NUMBER (not an image) to linear

// ---------- 2 Data ----------
// All Sentinel-1 images over the AOI in Interferometric Wide (IW) swath mode that include VV polarisation.
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD_FLOAT')
  .filterBounds(AREA)
  .filter(ee.Filter.eq('instrumentMode', 'IW'))                                  // standard mode over land
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VV'))       // image must have a VV band
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))       // ... and a VH band (both are selected below)
  .select(['VV', 'VH']);   // VV = vertical send/receive (best for open water); VH = cross-polarised
// The collection is already in linear σ⁰ (S1_GRD_FLOAT), so no dB-to-linear conversion is needed.

var afterCol = s1.filterDate(AFTER[0], AFTER[1]);
// Print the date, pass (ASCENDING/DESCENDING) and relative orbit of every flood-period image.
// aggregate_array collects one property from all images into a list.
print('Flood-period acquisitions (date, pass, relative orbit)',
  afterCol.aggregate_array('system:time_start').map(function(t) { return ee.Date(t).format('YYYY-MM-dd'); }),
  afterCol.aggregate_array('orbitProperties_pass'), afterCol.aggregate_array('relativeOrbitNumber_start'));
// Same orbit for before & after avoids look-angle differences
// ORBIT = null: we take the orbit of the first flood image. Either way only that orbit is kept in both periods
// (and in the VV chart in section 4).
var orbit = ORBIT === null ? ee.Number(afterCol.first().get('relativeOrbitNumber_start')) : ee.Number(ORBIT);
var beforeCol = s1.filterDate(BEFORE[0], BEFORE[1]).filter(ee.Filter.eq('relativeOrbitNumber_start', orbit));
afterCol = afterCol.filter(ee.Filter.eq('relativeOrbitNumber_start', orbit));
print('Relative orbit used (and its pass)', orbit, afterCol.aggregate_array('orbitProperties_pass').distinct());
print('Images used: before / after', beforeCol.size(), afterCol.size());   // both must be at least 1

// ---------- 3 Processing ----------
// Build smoothed before and after VV images (linear σ⁰), take their ratio, then apply two thresholds:
// a big drop in backscatter AND a dark (water-like) after value.
var SMOOTH = 50;   // metres; boxcar (mean) speckle filter, applied in linear units
// Speckle = grainy noise in all SAR images. focalMean averages within a 50 m circle to reduce it.
// Smooth EACH image first, then combine. Taking the per-pixel minimum of unsmoothed images would pick the darkest
// speckle value, which is biased low (more images = lower minimum) and would look like flooding where nothing changed.
function smooth(img) { return img.select('VV').focalMean(SMOOTH, 'circle', 'meters').copyProperties(img, ['system:time_start']); }
var before = beforeCol.map(smooth).mean().clip(AREA);   // mean of smoothed linear σ⁰ (dry reference)
var after = afterCol.map(smooth).min().clip(AREA);     // min of smoothed images = the most water seen in the flood period
var ratio = after.divide(before).rename('ratioVV');   // linear ratio (water darkens → ratio < 1)

// Both thresholds are written in dB (as in the literature) and converted to linear by dbToLin() before use.
// They are starting values — test others (see the Q on DIFF_T_DB below).
var DIFF_T_DB = -3;    // a 3 dB drop ...
var WATER_T_DB = -16;  // ... to calm open water, typically darker than −16 dB in VV
var flood = ratio.lt(dbToLin(DIFF_T_DB)).and(after.lt(dbToLin(WATER_T_DB)));   // compared in linear: 0.50 and 0.025

// Refinement masks
// Remove water that is always there (not flood) and steep ground (radar shadow there also looks dark).
var gsw = ee.Image('JRC/GSW1_4/GlobalSurfaceWater');
var permanent = gsw.select('seasonality').gte(10).unmask(0);   // water ≥ 10 months/year = permanent; unmask: no-data → 0
var slope = ee.Terrain.slope(ee.Image('NASA/NASADEM_HGT/001').select('elevation'));   // slope in degrees
flood = flood.and(permanent.not()).and(slope.lt(5));   // 5° is a starting value — floods sit on flat ground
// Remove speckle-sized specks: keep groups of ≥ 8 connected pixels (counting up to 25; true = 8-neighbour connection).
flood = flood.updateMask(flood.connectedPixelCount(25, true).gte(8)).selfMask().rename('flood');

// ---------- 4 Analysis ----------
// Flooded area: pixel area (m² ÷ 1e6 = km²) summed over flood pixels. scale 10 = Sentinel-1 GRD pixel size;
// maxPixels lifts the pixel limit; tileScale 4 uses smaller tiles to avoid memory errors.
var floodKm2 = ee.Image.pixelArea().divide(1e6).updateMask(flood)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 4});
print('Flooded area (km²)', floodKm2);   // printed as {area: km²}

// Time series of mean VV over PROBE (a 1 km circle) — shows the flood pulse
// Each image's mean VV is computed in LINEAR units, then converted to dB.
// Only the relative orbit used above is charted, so every point has the same viewing geometry ("keep one pass").
var probe = PROBE;
var pulse = s1.filterBounds(probe).filter(ee.Filter.eq('relativeOrbitNumber_start', orbit))
  .filterDate(PULSE[0], PULSE[1]).select('VV').map(function(img) {
  var meanLin = ee.Number(img.reduceRegion(ee.Reducer.mean(), probe, 10).get('VV'));   // mean in linear units
  return ee.Feature(null, {date: img.date().millis(), VV_dB: meanLin.log10().multiply(10)}); // converted for display
});
// pulse uses s1.filterBounds(probe), so images whose footprint misses the probe (no-data edges) are left out.
// Q: How does the number of images differ between AREA and the probe? What might drive this?
print('S1 images over AREA', s1.size());   // all dates and orbits
print('S1 images over the probe', s1.filterBounds(probe).size());

// Look for a sharp dip in VV (flooding): teaching example around late Feb–early Mar 2023. One relative orbit only.
// If the chart is empty, the probe is outside that orbit's images: move PROBE or set ORBIT.
print(ui.Chart.feature.byFeature(pulse, 'date', 'VV_dB')
  .setOptions({title: 'Mean VV at the probe, one relative orbit (mean of linear σ⁰, shown in dB)', pointSize: 3, hAxis: {format: 'MMM yyyy'}}));

// ---------- 5 Visualise ----------
// Display only: linear σ⁰ is converted to dB with toDb() so the contrast is easy to see. Dark = water/smooth surface.
Map.addLayer(toDb(before), {min: -25, max: 0}, 'VV before (dB)');
Map.addLayer(toDb(after), {min: -25, max: 0}, 'VV flood period (dB)');
// Blue = darker during the flood (likely new water), red = brighter (e.g. flooded woodland or towns, see the Q below).
Map.addLayer(toDb(ratio), {min: -8, max: 8, palette: ['#08519c', '#ffffff', '#a50f15']}, 'VV change, 10·log10(after/before) (dB)', false);
Map.addLayer(permanent.selfMask(), {palette: '#000080'}, 'JRC permanent water', false);
Map.addLayer(flood, {palette: '#00ffff'}, 'Flood extent');

// ---------- 6 Export ----------
// Flood map as a GeoTIFF (toByte = 1 byte per pixel, small file); scale 10 m;
// crs EPSG:3577 = GDA94 / Australian Albers (equal-area, metres, valid for the whole NT); maxPixels lifts the pixel limit.
// The flooded-area number is also exported as a one-row CSV. Start both in the Tasks tab.
// Task names end in 'example…' or 'mytile…' so the two runs do not overwrite each other.
var RUN_TAG = USE_MY_TILE ? 'mytile_' + MY_WET_YEAR : 'example_Kalkarindji_2023';
Export.image.toDrive({image: flood.toByte(), description: 'Prac08a_flood_' + RUN_TAG, folder: 'GEE_NT',
  region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});
Export.table.toDrive({collection: ee.FeatureCollection([ee.Feature(null, floodKm2)]),
  description: 'Prac08a_flood_area_' + RUN_TAG, folder: 'GEE_NT'});

// Q: Why is SAR suited to wet-season flood mapping in the NT?
// Q: Why must the before and after images come from the same relative orbit?
// Q: Change DIFF_T_DB (section 3) from -3 to -2, then to -5 dB. How does 'Flooded area (km²)' respond? Set it back to -3.
// Q: Why average σ⁰ in linear units? Average −10 dB and −20 dB in dB and in linear, then convert back: which is physically right?
// Q: Why are flooded woodlands and towns often missed (or appear brighter, not darker)?
// EXT: Replace fixed thresholds with Otsu or a bimodal split (Bmax Otsu) on the log-ratio image (Otsu on the histogram of
//      10·log10(ratio) is fine: the threshold is then converted back to linear before it is applied).
// EXT: Add HAND (height above nearest drainage, e.g. MERIT Hydro 'MERIT/Hydro/v1_0_1' band 'hnd') to remove false positives on high ground.
// EXT: Validate with a Sentinel-2 or Planet image (if cloud-free) or news/emergency-service reports; compute agreement.
```

</details>

<details>
<summary><strong>prac08b_lidar_gedi_canopy.js</strong> (418 lines)</summary>

```javascript
/**** Prac 08b — Lidar: canopy height and biomass from GEDI, and optical–SAR–lidar fusion (NT savanna)
 * GEDI = full-waveform spaceborne lidar on the ISS (2019–2023, resumed 2024), ~25 m footprints, 51.6°N–51.6°S.
 * Part A: explore GEDI L2A canopy height (rh98) and L4A biomass footprints along the NT rainfall gradient.
 * Part B: wall-to-wall canopy height — train Random Forest regression on GEDI footprints with
 *         Sentinel-2 (optical) + Sentinel-1 (C-band SAR) + ALOS PALSAR-2 (L-band SAR) predictors.
 * Run entirely in the GEE Code Editor.
 * Units: SAR statistics in linear σ⁰/γ⁰; dB for display only (see the SAR units convention below).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how tall is the NT savanna canopy, how does it change with rainfall, and which satellites best map it?
 *   GEDI lidar measures height only at scattered footprints. The script trains a Random Forest on those footprints
 *   using optical, radar and terrain layers, compares sensor combinations, and predicts a continuous height map.
 *   Teaching example: the Adelaide River (west) and Mary River (east) floodplains and their surrounding woodland.
 *   Floodplains carry much low vegetation (grass, sedge, wetland) as well as trees, so many footprints are short;
 *   keep this in mind when you judge the height model. With USE_MY_TILE = true it runs on your own 20 km Daly tile.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) The only other EDIT line is USE_MY_TILE (section RUN ON): false = teaching example, true = your tile.
 *       You may also move the transect sites (Part A) and change the block size BLOCK_M (section 3, optional).
 *   (3) Click Run. The script stops at the first mute marker (see BLOCK MUTES below), so on the first Run you see
 *       only the study area and the GEDI layers. Delete one "/*" marker at a time and click Run again to add
 *       the next section. The model comparison can take a minute or two.
 *   (4) Read the Console, turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE (each item appears only once the mute marker above its section has been deleted):
 *   Map: AREA outline; GEDI L4B 1 km biomass (off); GEDI rh98 height footprints; GEDI L4A biomass footprints (off);
 *   PALSAR-2 and Sentinel-1 false colour (dB, off); hold-out residuals (off); predicted canopy height (B).
 *   Console: rh98 median, p90 and footprint count per transect site, with a column chart; train/test sizes (blocks);
 *   RMSE (m) and R² for optical only, C-band SAR only, L-band SAR only, SAR (C + L), and optical + SAR + terrain
 *   (all on a 5 km spatial-block split), then optical + SAR + terrain on a random split for comparison;
 *   observed vs predicted scatter plot; residual histogram; GEDI rh98 by WorldCover class in AREA (section 6).
 *
 * DATA:
 *   - FAO/GAUL/2015/level1 — state boundaries (NT outline).
 *   - LARSE/GEDI/GEDI02_A_002_MONTHLY — GEDI L2A canopy height (rh98, m), ~25 m footprints, Apr 2019–Mar 2023 used.
 *   - LARSE/GEDI/GEDI04_A_002_MONTHLY — GEDI L4A aboveground biomass density (agbd, Mg/ha), ~25 m footprints, same period.
 *   - LARSE/GEDI/GEDI04_B_002 — GEDI L4B gridded mean biomass (MU, Mg/ha), 1 km, mission-period mean.
 *   - COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m, May–Sep 2021.
 *   - GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ clear-sky score (cs_cdf) for Sentinel-2.
 *   - COPERNICUS/S1_GRD_FLOAT — linear σ⁰; Sentinel-1 C-band SAR, VV/VH, 10 m, May–Sep 2021.
 *   - JAXA/ALOS/PALSAR/YEARLY/SAR_EPOCH — ALOS PALSAR-2 L-band HH/HV yearly mosaic, 25 m, 2021.
 *   - NASA/NASADEM_HGT/001 — NASADEM elevation, 30 m.
 *   - ESA/WorldCover/v200 — ESA WorldCover land cover 2021, 10 m (section 6: GEDI height by land cover class).
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08 (Activities 8.2–8.4) and AT4 (option (b), lidar, Activity 8.4).
 *
 * KEY GEE IDEAS:
 *   - Quality-masking each image with map() before mosaicking an ImageCollection.
 *   - reduceRegions with combined reducers (median, percentile, count) for zonal statistics.
 *   - sample() to build a training table, and a train/test split by spatial blocks (with a random split for comparison).
 *   - ee.Classifier.smileRandomForest in REGRESSION mode, and classify() to make a map.
 *
 * BLOCK MUTES FOR DISCUSSION OF CODE SECTIONS
 *   - You will see the following line throughout the script:
 * //--------------------------------------------------
 * /*
 * //--------------------------------------------------
 *   - These stop the script progressing for us to discuss steps and sections in class.
 *   - Delete the "/*" character between the two horizontal lines to unmute the following section.
 *   - Everything below a remaining "/*" is switched off (it is treated as a comment), so delete the markers in order,
 *     from the top down. The prac page lists each marker, the section it unmutes and what you should then see.
 *   - Working alone (or for your tile)? Delete every marker line that holds only "/*". Leave the final
 *     marker (just above the Q: questions; it also holds a closing star-slash) in place.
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
// Teaching example: Adelaide River (west) and Mary River (east) floodplains, with the woodland around them.
var TEACHING_AREA = ee.Geometry.Rectangle([131.15, -13.00, 131.90, -12.30]);
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Adelaide and Mary River floodplains');
// (This prac has no year settings: GEDI 2019–2023 and the 2021 predictors are the same for everyone.)

// ---------- 1 Study area ----------
// The NT boundary (for the 1 km biomass layer) and the study area (AREA) for the modelling.
// The teaching rectangle covers floodplain (grassland, sedgeland and wetland with few trees) and the surrounding
// woodland and riparian forest, so footprints range from low floodplain vegetation to tree canopy. Because many
// footprints fall on low floodplain vegetation, the height model must separate "no trees" from "short trees" as
// well as predict tree height: keep this in mind when you read the RMSE, R² and residuals below.
// (Earlier cohorts used a Darwin–Litchfield–Adelaide River woodland rectangle, [130.90, -13.10, 131.50, -12.50].)
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
Map.centerObject(AREA, USE_MY_TILE ? 12 : 10);
Map.addLayer(ee.FeatureCollection(AREA).style({color: 'red', fillColor: '00000000', width: 2}), {}, 'AREA outline');

// ---------- 2 Data: GEDI ----------
// Load GEDI height (L2A) and biomass (L4A, L4B). Footprints are stored as monthly rasters: only footprint
// pixels have values, everything else is masked. Low-quality shots are removed before use.
// L2A monthly rasterised footprints. Quality filter: quality_flag = 1, degrade_flag = 0, sensitivity > 0.95.
// sensitivity > 0.95 keeps shots whose laser could penetrate dense canopy and find the ground (needed for a true height).
function qaL2A(img) {
  return img.updateMask(img.select('quality_flag').eq(1))   // 1 = shot passed GEDI's quality tests
            .updateMask(img.select('degrade_flag').eq(0))   // 0 = instrument not in a degraded state
            .updateMask(img.select('sensitivity').gt(0.95));
}
// rh98 = height (m) above ground at which 98 % of the returned laser energy has been received ≈ top-of-canopy height.
// mosaic() stacks all months into one image of footprints.
var gediH = ee.ImageCollection('LARSE/GEDI/GEDI02_A_002_MONTHLY').filterBounds(AREA)
  .filterDate('2019-04-01', '2023-04-01').map(qaL2A).select('rh98').mosaic().clip(AREA).rename('height');
// L4A monthly biomass footprints (Mg/ha)
// agbd = aboveground biomass density in Mg/ha (1 Mg = 1 tonne). Same quality idea, with L4A's own flag.
var gediB = ee.ImageCollection('LARSE/GEDI/GEDI04_A_002_MONTHLY').filterBounds(AREA)
  .filterDate('2019-04-01', '2023-04-01')
  .map(function(img) { return img.updateMask(img.select('l4_quality_flag').eq(1)).updateMask(img.select('degrade_flag').eq(0)); })
  .select('agbd').mosaic().clip(AREA);
// L4B gridded 1 km mean biomass for the whole NT
// MU = mean biomass (Mg/ha) estimated from all footprints in each 1 km cell.
var gedi4b = ee.Image('LARSE/GEDI/GEDI04_B_002').select('MU').clip(nt);

// Zoom in to see individual footprints: they appear as small dots along the ISS ground tracks.
Map.addLayer(gedi4b, {min: 0, max: 80, palette: ['#ffffcc', '#a1dab4', '#41b6c4', '#225ea8']}, 'A: GEDI L4B mean biomass 1 km (Mg/ha)', false);
// Height colours from 0 m (pale) to 30 m (dark green), reused for the predicted map below.
var hVis = {min: 0, max: 30, palette: ['#ffffcc', '#c2e699', '#78c679', '#31a354', '#006837']};
Map.addLayer(gediH, hVis, 'A: GEDI rh98 canopy height footprints (m)');
Map.addLayer(gediB, {min: 0, max: 120, palette: ['#fff7bc', '#fe9929', '#993404']}, 'A: GEDI L4A biomass footprints (Mg/ha)', false);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2a Part A analysis: canopy height along the rainfall gradient ----------
// Darwin → Katherine → Daly Waters → Tennant Creek. These four sites are fixed (they do not follow AREA).
// Four 20 km-radius circles (buffer(20000) is in metres) from the wet north to the dry south. Rainfall is mean annual.
var transect = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Point([131.15, -12.50]).buffer(20000), {site: '1 Darwin hinterland (~1700 mm)'}),
  ee.Feature(ee.Geometry.Point([132.26, -14.47]).buffer(20000), {site: '2 Katherine (~1100 mm)'}),
  ee.Feature(ee.Geometry.Point([133.37, -16.25]).buffer(20000), {site: '3 Daly Waters (~650 mm)'}),
  ee.Feature(ee.Geometry.Point([134.19, -19.65]).buffer(20000), {site: '4 Tennant Creek (~450 mm)'})
]);
var gediAll = ee.ImageCollection('LARSE/GEDI/GEDI02_A_002_MONTHLY').filterBounds(transect)
  .filterDate('2019-04-01', '2023-04-01').map(qaL2A).select('rh98').mosaic();
// reduceRegions: statistics for every site at once. combine() joins reducers so one pass gives the median,
// the 90th percentile (tallest trees) and the number of footprints. scale: 25 m ≈ GEDI footprint size.
// Output properties are named 'median', 'p90' and 'count'.
var transectStats = gediAll.reduceRegions({collection: transect,
  reducer: ee.Reducer.median().combine(ee.Reducer.percentile([90]), null, true).combine(ee.Reducer.count(), null, true), scale: 25});
print('A: GEDI rh98 by site (median, p90, n footprints)', transectStats);
print(ui.Chart.feature.byFeature(transectStats, 'site', ['median', 'p90']).setChartType('ColumnChart')
  .setOptions({title: 'A: Canopy height (m) along the NT rainfall gradient', vAxis: {title: 'rh98 (m)'}}));

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2b Predictors: optical + C-band SAR + L-band SAR + terrain ----------
// Build one multi-band image of predictors (the X variables). All are from the 2021 dry season (or year),
// within the GEDI period, so vegetation is in a similar state to when it was measured.
// Sentinel-2: link each image to its Cloud Score+ image. cs_cdf is a clear-sky score (0 = cloud, 1 = clear);
// ≥ 0.6 is a common starting value — test others. ÷ 10000 converts the stored integers to reflectance (0–1).
// median() over the dry season removes leftover cloud and haze.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA).filterDate('2021-05-01', '2021-10-01')
  .linkCollection(csPlus, ['cs_cdf'])
  .map(function(img) { return img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000); }).median();
// Blue, green, red, red-edge, NIR and two SWIR bands, plus NDVI (greenness) and NDMI (canopy moisture), both unitless −1 to 1.
var optical = s2.select(['B2', 'B3', 'B4', 'B5', 'B8', 'B11', 'B12'])
  .addBands(s2.normalizedDifference(['B8', 'B4']).rename('NDVI'))
  .addBands(s2.normalizedDifference(['B8', 'B11']).rename('NDMI'));

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- SAR units convention (ENV306/506) ----------
// COPERNICUS/S1_GRD_FLOAT stores backscatter (σ⁰) as LINEAR power (its twin, COPERNICUS/S1_GRD, stores the same
// values in dB). So the data arrive in linear units: averages, medians of composites, ratios, filters, thresholds and
// all statistics are computed in LINEAR power units; dB is used ONLY for display (map layers, chart axes).
// Thresholds quoted in dB in the literature are converted to linear with dbToLin().
// Here that means: medians and the VH/VV ratio are in linear units, and the model is trained on linear values.
function toDb(img) { return ee.Image(img).log10().multiply(10); }                                                    // display only
function dbToLin(x) { return Math.pow(10, x / 10); }   // not used in this script; kept so all SAR scripts share the same helpers
// Sentinel-1 dry-season 2021: IW mode, dual-pol (VV+VH), already linear σ⁰ (S1_GRD_FLOAT), so the median is of power values.
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD_FLOAT').filterBounds(AREA).filterDate('2021-05-01', '2021-10-01')
  .filter(ee.Filter.eq('instrumentMode', 'IW')).filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))
  .select(['VV', 'VH']).median();   // median of linear σ⁰
// VH/VV: cross-pol (volume scattering from branches and leaves) relative to co-pol. A ratio must use linear values.
var sarC = s1.addBands(s1.select('VH').divide(s1.select('VV')).rename('VH_VV'));   // cross-pol ratio, linear

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2c L-band SAR: ALOS PALSAR-2 ----------
// ALOS PALSAR-2 yearly mosaic (L-band, 25 m): γ⁰ (dB) = 10·log10(DN²) − 83  →  linear γ⁰ = DN² · 10^(−8.3)
// PALSAR is stored as digital numbers (DN), not dB, so it is converted straight to linear γ⁰ with JAXA's calibration.
// L-band (~24 cm wavelength) penetrates leaves and responds to trunks and branches — useful for woody structure.
var palsar = ee.ImageCollection('JAXA/ALOS/PALSAR/YEARLY/SAR_EPOCH').filterDate('2021-01-01', '2022-01-01').first();
var sarL = palsar.select(['HH', 'HV']).pow(2).multiply(Math.pow(10, -8.3)).rename(['L_HH', 'L_HV']);   // linear γ⁰
// False-colour SAR displays: converted to dB for display only; per-band min/max in dB.
// NOTE: the PALSAR display uses [HV, HH, HV] and the S1 display uses [VH, VV, VH].
//       A band cannot be shown in two colours, so duplicate it under a new name (as in Extension E2).
// select the specific band and rename with a '2' suffix
var sarL_HV = sarL.select('L_HV').rename('L_HV2');
// create a separate display image with the duplicate band
var sarL2 = sarL.addBands(sarL_HV);
// you can check bands have populated as expected by printing both to console and comparing
print('Palsar img', sarL);
print('Palsar img + HV duplicate', sarL2);
// same for VH polarisation on S1
var s1_VH = s1.select('VH').rename('VH2');
var s12 = s1.addBands(s1_VH);
// converted to dB for display only; per-band min/max in dB.
// applied to band duplicate images
Map.addLayer(toDb(sarL2.select(['L_HV', 'L_HH', 'L_HV2'])), {min: [-25, -15, -25], max: [-10, 0, -10]}, 'PALSAR-2 L-band (HV-HH-HV, dB)', false);
Map.addLayer(toDb(s12.select(['VH', 'VV', 'VH2'])), {min: [-25, -15, -25], max: [-10, 0, -10]}, 'Sentinel-1 C-band (VH-VV-VH, dB)', false);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2d Terrain and the predictor stack ----------
var dem = ee.Image('NASA/NASADEM_HGT/001').select('elevation');   // metres
// Use the GEE Terrain tools to calculate slope (degrees) from the DEM
var slope = ee.Terrain.slope(dem);
// Stack everything into one image: optical + C-band + L-band + elevation + slope (degrees).
// Band names: B2 B3 B4 B5 B8 B11 B12 NDVI NDMI | VV VH VH_VV | L_HH L_HV | elevation | slope (all different).
// float() gives all bands the same data type, which sample() and export need.
var predictors = optical.addBands(sarC).addBands(sarL).addBands(dem).addBands(slope.rename('slope')).clip(AREA).float();
var bands = predictors.bandNames();   // server-side list of all predictor band names
print('Predictor Variables:', predictors);
print('Predictor band names (should be 16, ending elevation, slope)', bands);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 3 Training data: sample predictors at GEDI footprints ----------
// Add the GEDI height band (the Y variable) to the predictors and sample random pixels. Pixels without a GEDI
// footprint are masked, so only footprint locations end up in the table.
// sample(): numPixels = random pixels to try (far fewer survive, because most pixels have no footprint);
// scale: 25 m ≈ footprint size; seed: 1 makes the sample repeatable; geometries: true keeps point locations;
// tileScale: 4 helps avoid memory errors.
var samples = predictors.addBands(gediH).sample({region: AREA, scale: 25, numPixels: 20000, seed: 1, geometries: true, tileScale: 4})
  .filter(ee.Filter.notNull(['height']));   // safety: drop any row without a height value
// Train / test split by 5 km SPATIAL BLOCKS (about 70 % / 30 % of blocks). GEDI footprints lie about 60 m apart
// along each track, so a random split puts test footprints next to training footprints with almost the same
// canopy, and the test error looks better than it is. Here every footprint in a 5 km block goes to the same set.
// Block number: x and y in metres (Australian Albers) ÷ 5000, rounded down. Set: (7·bx + 13·by) mod 10, made
// positive; 0, 1 or 2 = test (3 in 10 blocks), 3–9 = train. Same idea as the spatial blocks in Prac 09.
var BLOCK_M = 5000;   // EDIT (optional): block size in metres
samples = samples.map(function(f) {
  var xy = f.geometry().transform('EPSG:3577', 1).coordinates();
  var bx = ee.Number(xy.get(0)).divide(BLOCK_M).floor(), by = ee.Number(xy.get(1)).divide(BLOCK_M).floor();
  return f.set('blockSet', bx.multiply(7).add(by.multiply(13)).mod(10).abs());
}).randomColumn('r', 2);   // 'r' (random 0–1, seed 2) is used only for the random-split comparison in 3b
var train = samples.filter(ee.Filter.gte('blockSet', 3)), test = samples.filter(ee.Filter.lt('blockSet', 3));
print('GEDI footprints with predictors: train / test (5 km blocks)', train.size(), test.size());
// Self-check: a Random Forest regression predicts averages of training heights, so every predicted height
// (test predictions and the map in section 4) must lie between these two numbers.
print('Training rh98 range (m): min, max', train.aggregate_min('height'), train.aggregate_max('height'));

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 3b Model comparison: which sensors predict canopy height best? ----------
// fitAndTest(): train a Random Forest regression on the training rows using the listed bands,
// predict the test rows, and print RMSE (typical error, m) and R² (share of height variance explained).
function fitAndTest(inputBands, name, trainSet, testSet) {
  trainSet = trainSet || train; testSet = testSet || test;   // default: the spatial-block split above
  // 200 trees; minLeafPopulation: 5 stops trees splitting down to single points (less overfitting); seed for repeatability.
  // setOutputMode('REGRESSION') predicts a number (height) instead of a class.
  var rf = ee.Classifier.smileRandomForest({numberOfTrees: 200, minLeafPopulation: 5, seed: 1})
    .setOutputMode('REGRESSION').train(trainSet, 'height', inputBands);
  var pred = testSet.classify(rf, 'pred');   // adds the prediction to each test row as 'pred'
  // Squared error per test footprint: (observed − predicted)².
  var resid = pred.map(function(f) { return f.set('sq', ee.Number(f.get('height')).subtract(f.get('pred')).pow(2)); });
  var rmse = ee.Number(resid.aggregate_mean('sq')).sqrt();   // root mean squared error, in metres
  // R² = 1 − (sum of squared errors ÷ total sum of squares around the mean height).
  var meanH = ee.Number(testSet.aggregate_mean('height'));
  var ssTot = testSet.map(function(f) { return f.set('d', ee.Number(f.get('height')).subtract(meanH).pow(2)); }).aggregate_sum('d');
  var r2 = ee.Number(1).subtract(ee.Number(resid.aggregate_sum('sq')).divide(ssTot));
  print(name + ': RMSE (m), R²', rmse, r2);
  return {rf: rf, pred: pred};   // a client-side object holding the trained model and test predictions
}
// Compare sensor combinations — the key question of this lab
var opticalBands = ['B2', 'B3', 'B4', 'B5', 'B8', 'B11', 'B12', 'NDVI', 'NDMI'];
fitAndTest(opticalBands, 'Optical only');
fitAndTest(['VV', 'VH', 'VH_VV'], 'C-band SAR only (Sentinel-1)');   // compare these two lines for the C- vs L-band question
fitAndTest(['L_HH', 'L_HV'], 'L-band SAR only (PALSAR-2)');
fitAndTest(['VV', 'VH', 'VH_VV', 'L_HH', 'L_HV'], 'SAR only (C + L band)');
// All 16 predictors: optical + C-band + L-band + elevation + slope. This model is used for the map.
var best = fitAndTest(bands, 'Optical + SAR + terrain');
// The same model scored on a RANDOM 70/30 split of footprints, for comparison only. Expect a lower RMSE and a
// higher R² than the block split: that gap is how much the random split flatters the model. Report the block figures.
fitAndTest(bands, 'Optical + SAR + terrain, RANDOM split (optimistic, comparison only)',
  samples.filter(ee.Filter.lt('r', 0.7)), samples.filter(ee.Filter.gte('r', 0.7)));

// Scatter of observed vs predicted for up to 2,000 test points (limit keeps the chart fast).
// Points on the 1:1 line are perfect; a flattened cloud at high values shows saturation.
print(ui.Chart.feature.byFeature(best.pred.limit(2000), 'height', 'pred').setChartType('ScatterChart')
  .setOptions({title: 'Observed GEDI rh98 vs predicted (m)', hAxis: {title: 'GEDI rh98'}, vAxis: {title: 'Predicted'}, pointSize: 1}));

// Residuals of the best model at the hold-out (test) footprints: observed − predicted (m).
// Positive (blue) = the model UNDER-predicts (GEDI saw taller canopy); negative (red) = the model OVER-predicts.
var residFC = best.pred.map(function(f) {
  return f.set('resid', ee.Number(f.get('height')).subtract(f.get('pred')));
});
print(ui.Chart.feature.histogram(residFC, 'resid', 40)
  .setOptions({title: 'B: Hold-out residuals, observed − predicted (m)', hAxis: {title: 'residual (m)'}, legend: {position: 'none'}}));
// Each test footprint is drawn as a 30 m circle coloured by its residual (buffer() only makes it visible when zoomed in).
var residImg = ee.Image().float().paint(residFC.map(function(f) { return f.buffer(30); }), 'resid');
Map.addLayer(residImg, {min: -10, max: 10, palette: ['#b2182b', '#f7f7f7', '#2166ac']},
  'B: Hold-out residuals, observed − predicted (m)', false);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 4 Wall-to-wall canopy height map ----------
// Apply the best model to every pixel of the predictor stack to get a continuous canopy height map (m).
// Pixels where any predictor is missing (e.g. no cloud-free Sentinel-2 pixel) stay empty.
var heightMap = predictors.classify(best.rf).rename('canopy_height');
Map.addLayer(heightMap, hVis, 'B: Predicted canopy height 10 m (m)');

// Optional comparison: Meta / WRI 1 m global canopy height (community/partner asset — check availability)
// var meta = ee.ImageCollection('projects/meta-forest-monitoring-okw37/assets/CanopyHeight').mosaic();
// Map.addLayer(meta.clip(AREA), hVis, 'Meta 1 m canopy height', false);

// ---------- 5 Export ----------
// Save the height map as a GeoTIFF to Google Drive (start it in the Tasks tab).
// scale: 10 m (Sentinel-2 resolution); crs 'EPSG:3577' = GDA94 / Australian Albers (metres, valid for the whole NT).
// The task name ends in _example (teaching area) or _mytile (your tile).
Export.image.toDrive({image: heightMap.float(), description: 'Prac08b_canopy_height_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 6 GEDI canopy height by land cover class in AREA (AT4 lidar) ----------
// Uses only real GEDI measurements (no model): the quality-filtered rh98 footprints (gediH, section 2) inside AREA,
// grouped by ESA WorldCover v200 class (2021). With USE_MY_TILE = true this is the canopy table for your tile (AT4 lidar).
// WorldCover is a 2021 map, inside the GEDI period (2019–2023) used here.
var WC_NAMES = ee.Dictionary({'10': 'Tree cover', '20': 'Shrubland', '30': 'Grassland', '40': 'Cropland',
  '50': 'Built-up', '60': 'Bare / sparse vegetation', '70': 'Snow and ice', '80': 'Permanent water bodies',
  '90': 'Herbaceous wetland', '95': 'Mangroves', '100': 'Moss and lichen'});
var worldCover = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map').rename('wc_class');
// Band 0 = rh98 (the values summarised), band 1 = WorldCover class (the groups). Only footprint pixels have a
// height, so only they are counted. scale: 25 m ≈ footprint size (the same as Part A).
var byClass = gediH.addBands(worldCover).reduceRegion({
  reducer: ee.Reducer.count().combine(ee.Reducer.mean(), null, true).combine(ee.Reducer.median(), null, true)
    .group({groupField: 1, groupName: 'wc_class'}),
  geometry: AREA, scale: 25, maxPixels: 1e10, tileScale: 4});
var classTable = ee.FeatureCollection(ee.List(byClass.get('groups')).map(function(g) {
  g = ee.Dictionary(g);
  var code = ee.Number(g.get('wc_class')).int().format('%d');
  return ee.Feature(null, {wc_code: code, wc_class: WC_NAMES.get(code, 'unknown'),
    n_footprints: g.get('count'), mean_rh98_m: g.get('mean'), median_rh98_m: g.get('median')});
}));
print('6: GEDI rh98 by WorldCover class in AREA (table below: n_footprints, mean_rh98_m, median_rh98_m)');
print(ui.Chart.feature.byFeature(classTable, 'wc_class', ['n_footprints', 'mean_rh98_m', 'median_rh98_m']).setChartType('Table'));
// Self-check: the n_footprints column should add up to about this total (it can be slightly lower if a few
// footprints fall where WorldCover has no value, e.g. at sea).
print('6: Total quality-filtered GEDI footprints in AREA', gediH.reduceRegion({reducer: ee.Reducer.count(),
  geometry: AREA, scale: 25, maxPixels: 1e10, tileScale: 4}).get('height'));

//--------------------------------------------------
/* */
//--------------------------------------------------

// Q: How do lidar, SAR and optical sensors "see" vegetation differently (height vs structure/moisture vs greenness)?
// Q: How does canopy height change along the rainfall gradient? Link to savanna structure and fire.
// Q: Which sensor combination predicts canopy height best? Does L-band SAR help more than C-band here, and why would it be expected to in woodland?
// Q: Where does the model under- or over-predict (tall riparian forest, burnt areas)? Why does saturation occur?
// EXT: GEDI geolocation error is ~10 m. How does this affect training at 10 m? Test aggregating predictors to 30 m.
// EXT: Use GEDI L4A biomass instead of height and map aboveground biomass; discuss use for savanna carbon accounting.
// EXT: Airborne lidar (e.g. NT/GA surveys via the ELVIS portal) gives full-coverage canopy models. Discuss how it could validate this map.
```

</details>

<details>
<summary><strong>prac08c_surface_water_wetlands.js</strong> (188 lines)</summary>

```javascript
/**** Prac 08c — Surface water and wetland dynamics (Kakadu / Mary River floodplains, NT, or your tile)
 * Data: JRC Global Surface Water v1.4 (Landsat, 1984–2021), Sentinel-2 MNDWI (2017–present).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks where and how often open water occurs on the Mary, Wildman, West and South Alligator River floodplains.
 *   It maps the JRC long-term water layers (how often, how many months, how it changed 1984→2021), charts
 *   seasonal vs permanent water area each year, and compares late-wet and late-dry 2024 water from Sentinel-2 MNDWI.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) EDIT line: USE_MY_TILE (section RUN ON): false = teaching example, true = your tile (tile check and AT4).
 *       Optional EDIT lines: the wet/dry date windows for wetMNDWI and dryMNDWI.
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for the chart and water areas, turn layers on/off in the Map's Layers list,
 *       and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: JRC water occurrence (%), seasonality (months/year), transition class 1984→2021,
 *     and Sentinel-2 water (MNDWI > 0) for 1 Mar – 14 Apr and 15 Sep – 31 Oct 2024.
 *   - Console: stacked column chart of seasonal and permanent water area (km²) per year, a chart and table of the
 *     no-data area (km²) per year, and open-water area (km²) for late wet vs late dry 2024.
 *
 * DATA:
 *   - JRC Global Surface Water v1.4, JRC/GSW1_4/GlobalSurfaceWater, 30 m, 1984–2021 summary layers.
 *   - JRC Yearly Water Classification History v1.4, JRC/GSW1_4/YearlyHistory, 30 m, one image per year 1984–2021.
 *   - Sentinel-2 surface reflectance, COPERNICUS/S2_SR_HARMONIZED, B3 (10 m) and B11 (20 m), 1 Mar – 14 Apr and 15 Sep – 31 Oct 2024.
 *   - Cloud Score+, GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED, 10 m, matched to each Sentinel-2 image.
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08, Activity 8.5 (the tile check, and AT4 option (c), surface water and wetlands).
 *
 * KEY GEE IDEAS:
 *   - Using a ready-made global product (JRC) and its band meanings and class codes.
 *   - map() over an ImageCollection with a grouped reducer inside, to get area per class per year.
 *   - Server-side conditionals (ee.Algorithms.If) when a class may be missing in some years.
 *   - reduceRegion arguments (scale, maxPixels, tileScale) — here also given by position, not by name.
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
// false = the teaching example (coastal floodplains between Darwin and Kakadu). true = your own 20 km tile.
// Nothing else needs editing to switch: every section below uses aoi.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile (tile check in section 1b, and the AT4 surface-water option)
var TEACHING_AREA = ee.Geometry.Rectangle([131.60, -12.95, 132.70, -12.10]);   // Mary, Wildman, West & South Alligator floodplains
var aoi = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Mary, Wildman, West and South Alligator floodplains');
Map.centerObject(aoi, USE_MY_TILE ? 12 : 9);
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // export names: letters, digits, _ and - only

// ---------- 1b Tile check: which AT4 option does this area permit? ----------
// The dominant surface differs between tiles: some have floodplain and wetland, a few have mangroves (near the coast),
// most are savanna woodland. These numbers tell you which AT4 option (part 4) your tile can support.
var haImgCheck = ee.Image.pixelArea().divide(1e4);   // pixel area in hectares
var wcCheck = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map');
var wcHa = ee.Dictionary(haImgCheck.addBands(wcCheck).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}), geometry: aoi, scale: 10, maxPixels: 1e11, tileScale: 4}).get('groups'));
print('1b: WorldCover 2021 area by class in AREA (ha; 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water, 90 herbaceous wetland, 95 mangrove)', wcHa);
var everWater = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(0);
print('1b: Area where JRC saw water at least once 1984–2021 (ha)', haImgCheck.updateMask(everWater).reduceRegion({
  reducer: ee.Reducer.sum(), geometry: aoi, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));
print('1b: Mangrove area c. 2000, Giri (ha)', haImgCheck.updateMask(ee.ImageCollection('LANDSAT/MANGROVE_FORESTS').mosaic().gt(0))
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: aoi, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));

// ---------- 2 Data ----------
// JRC Global Surface Water: water mapped from every Landsat image since 1984.
// gsw = one image of long-term summaries; yearly = one image per year with a water class per pixel.
var gsw = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').clip(aoi);
var yearly = ee.ImageCollection('JRC/GSW1_4/YearlyHistory');   // 0 no data, 1 not water, 2 seasonal, 3 permanent

// ---------- 3 Visualise JRC layers ----------
// occurrence = % of valid observations that were water (0–100); seasonality = months of water in a typical year (1–12);
// transition = change class between the first and last years (e.g. permanent, new seasonal, lost permanent).
Map.addLayer(gsw.select('occurrence'), {min: 0, max: 100, palette: ['#ffffff', '#ffbbbb', '#0000ff']}, 'Occurrence (% of time water)');
Map.addLayer(gsw.select('seasonality'), {min: 1, max: 12, palette: ['#99d8c9', '#2ca25f', '#00441b']}, 'Seasonality (months water per year)', false);
// The 11 colours follow the JRC transition legend for classes 0–10 (click a pixel with Inspector to read its class).
Map.addLayer(gsw.select('transition'), {min: 0, max: 10,
  palette: ['#ffffff', '#0000ff', '#22b14c', '#d1102d', '#99d9ea', '#b5e61d', '#e6a1aa', '#ff7f27', '#ffc90e', '#7f7f7f', '#c3c3c3']},
  'Transition class 1984→2021', false);

// ---------- 4 Analysis: permanent vs seasonal water area per year ----------
// For each yearly image, total the km² in each water class, then pull out seasonal (2), permanent (3) and no-data (0).
var areaKm2 = ee.Image.pixelArea().divide(1e6);   // pixel area in m² ÷ 1 000 000 = km²
var waterSeries = yearly.map(function(img) {
  var w = img.select('waterClass');
  // Grouped reducer: sum band 0 (km²) for each value of band 1 (waterClass). scale 30 = JRC/Landsat pixel size;
  // maxPixels lifts the pixel limit; tileScale 4 uses smaller tiles to avoid memory errors.
  var a = areaKm2.addBands(w).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'cls'}),
    geometry: aoi, scale: 30, maxPixels: 1e11, tileScale: 4});
  var groups = ee.FeatureCollection(ee.List(a.get('groups')).map(function(d) { return ee.Feature(null, d); }));
  // lookup(code): area for one class, or 0 if that class is absent this year (server-side "if").
  var lookup = function(code) {
    var match = groups.filter(ee.Filter.eq('cls', code));
    return ee.Algorithms.If(match.size().gt(0), match.first().get('sum'), 0);
  };
  return ee.Feature(null, {year: img.get('year'), seasonal_km2: lookup(2), permanent_km2: lookup(3),
                           nodata_km2: lookup(0)});
});
print(ui.Chart.feature.byFeature(waterSeries, 'year', ['seasonal_km2', 'permanent_km2'])
  .setChartType('ColumnChart').setOptions({isStacked: true, title: 'JRC water area per year (km²)',
  colors: ['#99d8c9', '#08519c']}));   // light = seasonal, dark = permanent
// No-data area per year: pixels with no valid Landsat observation that year (class 0), so water there is unknown.
print(ui.Chart.feature.byFeature(waterSeries, 'year', ['nodata_km2'])
  .setChartType('ColumnChart').setOptions({title: 'JRC no-data area per year (km²)', colors: ['#969696'], legend: {position: 'none'}}));
print('JRC water area per year (km²): seasonal_km2, permanent_km2, nodata_km2', waterSeries);
// Q: Check nodata_km2 in the chart 'JRC no-data area per year (km²)' (or the table above). Why are some early years unreliable?

// ---------- 5 Sentinel-2 MNDWI: wet vs dry season ----------
// A recent, finer check than JRC. MNDWI = (Green − SWIR1) / (Green + SWIR1); open water is usually > 0
// because water reflects some green light but almost no SWIR. Unitless, −1 to 1.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
function mndwi(start, end) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(aoi).filterDate(start, end)
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each S2 image
    .map(function(img) {
      // Keep pixels with cs_cdf ≥ 0.6 (0 = cloudy, 1 = clear; the threshold used in every prac — test others). B3 = green, B11 = SWIR1.
      // No ÷ 10000 needed: a normalised difference is the same in digital numbers or reflectance.
      return img.updateMask(img.select('cs_cdf').gte(0.6)).normalizedDifference(['B3', 'B11']).rename('MNDWI');
    }).median().clip(aoi);   // median of the window: robust to leftover cloud and shadow
}
var wetMNDWI = mndwi('2024-03-01', '2024-04-15');   // late wet season, 1 Mar – 14 Apr (end date exclusive; cloud permitting)
var dryMNDWI = mndwi('2024-09-15', '2024-11-01');   // late dry season, 15 Sep – 31 Oct (end date exclusive)
// Threshold 0 is a common starting value — test others (see the Otsu EXT below). selfMask hides non-water.
var wetWater = wetMNDWI.gt(0).selfMask();
var dryWater = dryMNDWI.gt(0).selfMask();
Map.addLayer(wetWater, {palette: '#6baed6'}, 'Water (MNDWI>0) 1 Mar–14 Apr 2024');
Map.addLayer(dryWater, {palette: '#08306b'}, 'Water (MNDWI>0) 15 Sep–31 Oct 2024');

// reduceRegion arguments given by position: reducer, geometry, scale (20 m = B11 pixel size), crs (null = default),
// crsTransform (null), bestEffort (false), maxPixels (1e11), tileScale (4).
var wetArea = areaKm2.updateMask(wetWater).reduceRegion(ee.Reducer.sum(), aoi, 20, null, null, false, 1e11, 4);
var dryArea = areaKm2.updateMask(dryWater).reduceRegion(ee.Reducer.sum(), aoi, 20, null, null, false, 1e11, 4);
print('Open water km², late wet vs late dry 2024', wetArea, dryArea);   // each prints as {area: km²}

// ---------- 6 Export ----------
// The yearly JRC area table (including nodata_km2) as a CSV in Google Drive. Start it in the Tasks tab.
Export.table.toDrive({collection: waterSeries, description: 'Prac08c_JRC_water_area_' + RUN_TAG, folder: 'GEE_NT'});

// Q: Which parts of the floodplain are permanent vs seasonal water? Relate this to the paperbark swamps and billabongs.
// Q: MNDWI under-detects water beneath emergent vegetation (sedges, water lilies). How would this bias the wet-season area?
// Q: Look at transition classes near the coast of the Mary River. What do "new permanent" or "lost" classes suggest? (Hint: saltwater intrusion.)
// EXT: Optical sensors miss vegetated wetlands. Add Sentinel-1 VH (Prac 08a) and compare inundation extents.
// EXT: Calibrate the MNDWI threshold with Otsu's method instead of 0, and report the area sensitivity.
```

</details>

<details>
<summary><strong>prac08d_mangrove_dynamics.js</strong> (230 lines)</summary>

```javascript
/**** Prac 08d — Mangrove dynamics: the 2015–16 Gulf of Carpentaria dieback (Limmen Bight, NT)
 * Context: ~7,400 ha of mangroves died along ~1,000 km of coast between the Roper River (NT) and Karumba (Qld)
 * over summer 2015–16; the NT lost ~5,500 ha (Duke et al. 2017). Drought, heat and a temporary sea-level drop
 * during a strong El Niño are the likely causes.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how much mangrove died in the 2015–16 event near Limmen Bight, and has any of it recovered?
 *   Builds one dry-season (Jun–Oct) median NDVI image per year (2014–2024) from Landsat 8/9, inside the
 *   2000 mangrove extent. It flags dieback as a large NDVI drop from 2015 to 2017, then checks NDVI in 2024.
 *   Change is measured with ONE consistent record (Landsat NDVI). The 2000 (Giri) and 2021 (WorldCover) mangrove
 *   maps were made with different sensors, pixel sizes and methods, so the script reports how far they AGREE,
 *   not the difference between them as a change in area.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) EDIT line: USE_MY_TILE (section 1): false = teaching example, true = your tile (AT4 mangrove option, coastal
 *       tiles only). Optional: YEAR_BEFORE, YEAR_AFTER, RECOVERY_YEAR (section 1) and the thresholds (section 4).
 *   (3) Click Run.
 *   (4) Read the Console (chart and areas in ha), turn layers on/off in the Map's Layers list,
 *       and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Console: a chart of mean dry-season NDVI per year inside the 2000 mangroves; mangrove areas (ha) in the
 *   2000 and 2021 maps; their agreement (ha mapped by both, by Giri only, by WorldCover only); dieback area
 *   2015→2017 (ha); dieback area that is green again by 2024 (ha).
 *   Map: Mangroves 2000, Mangroves 2021 (off), Map agreement (off), dNDVI 2015→2017, Dieback (magenta),
 *   Recovered by 2024 (off).
 *
 * DATA:
 *   - LANDSAT/MANGROVE_FORESTS — Giri et al. (2011) global mangrove map, 30 m, circa 2000.
 *   - ESA/WorldCover/v200 — ESA WorldCover land cover, 10 m, 2021 (class 95 = mangroves).
 *   - LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 surface reflectance,
 *     30 m, 2013–present (used here for 2014–2024).
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08, Activity 8.6 (AT4 option (d), mangrove change, coastal tiles only).
 *
 * KEY GEE IDEAS:
 *   - Cloud masking with QA bits (bitwiseAnd) and applying Collection 2 scale factors.
 *   - map() over an ImageCollection, and building a new collection from a list of years.
 *   - Masks (updateMask, selfMask) to restrict analysis to mangroves.
 *   - reduceRegion with pixelArea() to turn a mask into an area in hectares.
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
// ---------- 1 Study area ----------
// A rectangle (west, south, east, north in decimal degrees) around the NT section of the dieback.
// All filtering and statistics below use this area of interest (aoi).
// RUN ON: false = the teaching example (Limmen Bight); true = your own 20 km tile (the AT4 mangrove option, coastal
// tiles only: run the tile check in prac08c first). Nothing else needs editing to switch.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile
var TEACHING_AREA = ee.Geometry.Rectangle([135.30, -15.60, 136.60, -14.60]);   // Roper River mouth to Limmen Bight & beyond
var aoi = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Roper River mouth to Limmen Bight');
Map.centerObject(aoi, USE_MY_TILE ? 12 : 9);   // zoom 9 shows the whole teaching coastline; 12 shows a 20 km tile
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';
// Years compared: the 2015–16 Gulf dieback by default. For your tile you may choose other years and say why.
// All three must lie in 2014–2024 (the years of the annual composites) with YEAR_BEFORE < YEAR_AFTER < RECOVERY_YEAR.
var YEAR_BEFORE = 2015, YEAR_AFTER = 2017, RECOVERY_YEAR = 2024;   // <-- EDIT (optional)
var PERIOD = YEAR_BEFORE + '→' + YEAR_AFTER;
if (!(2014 <= YEAR_BEFORE && YEAR_BEFORE < YEAR_AFTER && YEAR_AFTER < RECOVERY_YEAR && RECOVERY_YEAR <= 2024)) {
  print('⚠ Years must satisfy 2014 ≤ YEAR_BEFORE < YEAR_AFTER < RECOVERY_YEAR ≤ 2024. Fix them in section 1.');
}

// ---------- 2 Data ----------
// Two independently made mangrove maps (c. 2000 and 2021) plus Landsat 8/9 for yearly NDVI.
// Using a mask from BEFORE the dieback (2000) means dead mangroves are still inside the area we measure.
// Limitation: mangroves that established after 2000 are outside the mask, so they are not analysed.
// Pre-dieback mangrove extent: Giri et al. (2011), Landsat 2000
// The collection is stored as tiles: filterBounds keeps tiles touching the aoi, mosaic() joins them into one image,
// and selfMask() hides the 0 (not mangrove) pixels so only mangroves remain.
var mangrove2000 = ee.ImageCollection('LANDSAT/MANGROVE_FORESTS').mosaic().clip(aoi).selfMask();   // whole collection: never empty, even where a tile has no mangroves
// Post-dieback reference: ESA WorldCover 2021, class 95 = mangroves
// eq(95) makes a 1/0 image (1 where the class is mangrove); selfMask() then hides the 0s.
var mangrove2021 = ee.ImageCollection('ESA/WorldCover/v200').first().clip(aoi).eq(95).selfMask();
// Optional: Global Mangrove Watch v3 in the GEE community catalogue (check path at gee-community-catalog.org)

// prep(): cloud-mask one Landsat Collection 2 image and convert its digital numbers to surface reflectance.
function prep(img) {
  var qa = img.select('QA_PIXEL');   // QA_PIXEL holds per-pixel quality flags as bits
  // Bit 1 = dilated cloud, bit 3 = cloud, bit 4 = cloud shadow. (1 << 3) is 8 and (1 << 4) is 16; a result of 0 means
  // the flag is NOT set. Keep pixels where all three flags are off (clear sky).
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  // Collection 2 Level-2 scale factor (0.0000275) and offset (-0.2) convert the stored integers to reflectance (0–1).
  var sr = img.select('SR_B.').multiply(0.0000275).add(-0.2);   // 'SR_B.' is a regex: all optical SR_B1 … SR_B7 bands
  return img.addBands(sr, null, true).updateMask(mask);   // true = overwrite the original bands with the scaled ones
}
// Merge Landsat 8 and 9 (same sensor design) to get more clear observations per year.
// filterBounds keeps only scenes that overlap the aoi; map() runs the function on every image in the collection.
var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
  .filterBounds(aoi).map(function(img) {
    var p = prep(img);
    // NDVI = (NIR − Red) / (NIR + Red); on Landsat 8/9 NIR is SR_B5 and Red is SR_B4. Unitless, −1 to 1.
    return p.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDVI')
      .copyProperties(img, ['system:time_start']);   // keep the date so we can filter by year later
  });

// ---------- 3 Processing: annual dry-season NDVI inside the 2000 mangrove mask ----------
// One image per year: the median NDVI of all clear Jun–Oct scenes. The dry season has fewer clouds and
// steadier canopy, so years are comparable. The median ignores leftover cloud or haze better than the mean.
var years = ee.List.sequence(2014, 2024);   // server-side list of years 2014 … 2024
var annual = ee.ImageCollection.fromImages(years.map(function(y) {
  y = ee.Number(y);   // list items arrive as generic objects; cast to a number before use
  return l8.filter(ee.Filter.calendarRange(y, y, 'year'))   // scenes from this year only
    .filter(ee.Filter.calendarRange(6, 10, 'month')).median()   // June to October (dry season), then per-pixel median
    .updateMask(mangrove2000).set('year', y)   // keep only pixels that were mangrove in 2000; tag the year
    .set('system:time_start', ee.Date.fromYMD(y, 8, 1).millis());   // a mid-season date (1 Aug) so charts can plot it
}));

// ---------- 4 Analysis ----------
// Chart the mangrove NDVI over time, then map dieback (2015→2017 drop) and recovery (green again by 2024),
// and convert each mask to an area in hectares.
// series(): for each image, average (mean reducer) NDVI over the aoi at 90 m (aggregated from 30 m Landsat resolution for speed).
print(ui.Chart.image.series(annual, aoi, ee.Reducer.mean(), 90)
  .setOptions({title: 'Mean dry-season NDVI within 2000 mangrove extent', pointSize: 4}));

// Pull single years out of the annual collection: YEAR_BEFORE (default 2015), YEAR_AFTER (2017) and RECOVERY_YEAR (2024).
var ndvi2015 = annual.filter(ee.Filter.eq('year', YEAR_BEFORE)).first();   // names kept from the teaching example:
var ndvi2017 = annual.filter(ee.Filter.eq('year', YEAR_AFTER)).first();    // "2015" = YEAR_BEFORE, "2017" = YEAR_AFTER,
var ndvi2024 = annual.filter(ee.Filter.eq('year', RECOVERY_YEAR)).first(); // "2024" = RECOVERY_YEAR
var dNDVI = ndvi2017.subtract(ndvi2015).rename('dNDVI');   // negative = canopy lost greenness between YEAR_BEFORE and YEAR_AFTER
// Dieback rule: NDVI fell by more than 0.2 from YEAR_BEFORE to YEAR_AFTER AND YEAR_AFTER NDVI is below 0.3 (sparse or dead canopy).
// These are starting values — test others and see how the area changes.
var dieback = dNDVI.lt(-0.2).and(ndvi2017.lt(0.3)).selfMask();   // teaching thresholds — test them
// Recovery: a dieback pixel whose RECOVERY_YEAR NDVI is above 0.45 (a starting value for "green canopy again" — test others).
var recovery = dieback.and(ndvi2024.gt(0.45)).selfMask();

// pixelArea() gives each pixel's area in m²; dividing by 1e4 (10,000 m² per ha) gives hectares.
var areaHa = ee.Image.pixelArea().divide(1e4);
// sumHa(): add up the hectares of all unmasked pixels in a mask.
function sumHa(mask) {
  // scale: 30 = work at Landsat's 30 m pixels. maxPixels: raise the default cap so large areas don't fail.
  // tileScale: 4 splits the job into smaller pieces to avoid memory errors (slower but safer).
  return areaHa.updateMask(mask).reduceRegion({reducer: ee.Reducer.sum(), geometry: aoi,
    scale: 30, maxPixels: 1e11, tileScale: 4}).get('area');   // pixelArea's band is named 'area'
}
// print() sends each server-side result to the Console once it has been computed.
var m2000 = ee.Number(sumHa(mangrove2000));   // 0 where the area has no mangroves
print('Mangrove area 2000 (Giri), ha', m2000);
print('Mangrove status', ee.Algorithms.If(m2000.lt(50),
  'Under 50 ha of mangrove in this area: the mangrove option does not suit it. Choose another AT4 option (prac08c tile check).',
  'OK: enough mangrove for the analysis.'));
print('Mangrove area 2021 (WorldCover), ha', sumHa(mangrove2021));
// Map agreement at 30 m (WorldCover's 10 m pixels are counted as mangrove in a 30 m cell if any of them is).
// The two maps differ in sensor, pixel size, date and method, so 'Giri only' and 'WorldCover only' mix real
// change with mapping differences. Do NOT report (2021 area − 2000 area) as mangrove loss or gain.
var wc30 = ee.ImageCollection('ESA/WorldCover/v200').first().eq(95)
  .reduceResolution({reducer: ee.Reducer.max(), maxPixels: 16}).reproject(ee.Projection('EPSG:4326').atScale(30));
var giri = mangrove2000.unmask(0).gt(0), wc = wc30.unmask(0).gt(0);
var agree = giri.multiply(1).add(wc.multiply(2)).selfMask().clip(aoi);   // 1 = Giri only, 2 = WorldCover only, 3 = both
print('Map agreement (ha): mapped by both maps', sumHa(agree.eq(3).selfMask()));
print('Map agreement (ha): Giri 2000 only', sumHa(agree.eq(1).selfMask()));
print('Map agreement (ha): WorldCover 2021 only', sumHa(agree.eq(2).selfMask()));
print('Dieback ' + PERIOD + ' (NDVI rule), ha', sumHa(dieback));
print('Of which NDVI > 0.45 by ' + RECOVERY_YEAR + ', ha', sumHa(recovery));

// ---------- 5 Visualise ----------
// Add layers to the Map. The last argument false means "added but switched off" — tick it in the Layers list.
Map.addLayer(mangrove2000, {palette: '#1b7837'}, 'Mangroves 2000 (Giri)');
Map.addLayer(mangrove2021, {palette: '#a6dba0'}, 'Mangroves 2021 (WorldCover)', false);
// Agreement colours: dark green = both maps; orange = Giri 2000 only; blue = WorldCover 2021 only.
Map.addLayer(agree, {min: 1, max: 3, palette: ['#e08214', '#4393c3', '#1b7837']}, 'Map agreement (both / Giri only / WorldCover only)', false);
// dNDVI colours: dark red = large NDVI loss, white = little change, blue = NDVI gain.
Map.addLayer(dNDVI, {min: -0.5, max: 0.2, palette: ['#67001f', '#f4a582', '#f7f7f7', '#4393c3']}, 'dNDVI ' + PERIOD);
Map.addLayer(dieback, {palette: '#ff00ff'}, 'Dieback (NDVI rule)');
Map.addLayer(recovery, {palette: '#00ff00'}, 'Recovered by ' + RECOVERY_YEAR, false);

// ---------- 6 Export ----------
// Save dNDVI and a 0/1 dieback band as a GeoTIFF to Google Drive (start it in the Tasks tab).
// unmask(0) turns masked (no dieback) pixels into 0 so the band is a full 0/1 layer; float() gives both bands one type.
// folder: Drive folder name. scale: 30 m. crs: 'EPSG:32753' = WGS 84 / UTM zone 53S (metres), which covers the teaching
// coast; your Daly tile uses 'EPSG:3577' (Australian Albers, metres), as in the other pracs.
Export.image.toDrive({image: dNDVI.addBands(dieback.unmask(0).rename('dieback')).float(),
  description: 'Prac08d_mangrove_dieback_' + RUN_TAG, folder: 'GEE_NT', region: aoi, scale: 30,
  crs: USE_MY_TILE ? 'EPSG:3577' : 'EPSG:32753', maxPixels: 1e11});

// Q: Where along the coast is dieback concentrated: the seaward fringe or the landward edge next to saltpans? Why?
// Q: Compare the Giri 2000 and WorldCover 2021 maps using the agreement areas. List reasons (other than real change)
// they differ. Hint: think about pixel size (30 m vs 10 m), mapping method and accuracy, and image dates and tides.
// Q: An NDVI drop can also come from tidal water or haze in the composite. How would you confirm that a dieback
// pixel is dead mangrove (for example, very high-resolution imagery, or NDVI staying low for several years)?
// Q: Is there evidence of recovery by 2024?
// EXT: Rainfall (CHIRPS) and sea-level data are drivers. Build a monthly NDVI series 2013–2018 and align it with CHIRPS anomalies (Prac 03a).
// EXT: Separate dieback (dead standing stems, NDVI drop) from erosion/shoreline retreat (land→water) using MNDWI.
// EXT: Repeat with Global Mangrove Watch v3 and quantify how the choice of baseline map changes the dieback estimate.
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 07](prac07-fire-regime-burn-severity-frequency-and-seasonality.md) · [Prac 09 →](prac09-species-distribution-modelling-gouldian-finch.md)
