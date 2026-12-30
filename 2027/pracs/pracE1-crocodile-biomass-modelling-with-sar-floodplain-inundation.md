[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 09](prac09-species-distribution-modelling-gouldian-finch.md) · [Extension E2 →](pracE2-urban-sprawl-detection-with-sentinel-1.md)

# Extension E1: Crocodile biomass modelling with SAR floodplain inundation

**When:** Optional extension (not timetabled in 2027; materials stay here for you to work through on your own). The data come from Learnline only (restricted). · **Script:** [`pracE1_crocodile_biomass.js`](../scripts/pracE1_crocodile_biomass.js) · **ULOs:** 2, 3 

> **Before you start.**
>
> 1. Open the script in the Code Editor: paste it from this page's [Full scripts](#full-scripts) section (or from [`scripts/`](../scripts)) into a new script (set-up help: [Getting the scripts into the Code Editor](../README.md#getting-the-scripts-into-the-code-editor)).
> 2. Click **Save** (or **Save as**) and save it in your **Owner** repository (under **Scripts → Owner**; only you can edit it, and its version history helps show that the work is yours).
> 3. Set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top of the script (the line marked `<-- EDIT HERE`) to the same number you used in `prac00`. The Console then prints `MY ALLOCATION — student` with your number.
> 4. The script has a `USE_MY_TILE` switch (block `RUN ON: the teaching example, or MY TILE`). In this prac "my tile" means your **focal river system** (`MY_CROC_RIVER`). Leave it `false` for the class example (Adelaide); set it to `true` for your own river system.
> 5. This script needs restricted data that **you** upload as your own assets (Activity E1.0) and one edit, `ROOT`. It will not run until both are done.

**Also available in:** Python [`pracE1_crocodile_biomass.py`](../alternatives/python/pracE1_crocodile_biomass.py) · R [`pracE1_crocodile_biomass.R`](../alternatives/r/pracE1_crocodile_biomass.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Test whether wet-season floodplain inundation explains crocodile biomass, using 46 river-year survey records from eight NT tidal rivers.

**Acknowledgements:** Google Earth Engine developers and team; UN-SPIDER ([Recommended Practice: flood mapping with Sentinel-1 in GEE](https://un-spider.org/advisory-support/recommended-practices/recommended-practice-google-earth-engine-flood-mapping/step-by-step)), whose scripts were adapted for this prac; Tim Palmer (methodology and original GEE code); Cameron Baker (crocodile data).

## 1. Concept notes

### 1.1 SAR recap

This prac applies the Sentinel-1 flood-mapping concepts from **Prac 08**: specular reflection from calm water (dark), double-bounce from flooded vegetation (bright), the VH polarisation, a single orbit pass, speckle filtering, and ratio change detection. Revise the SAR fundamentals table in Prac 08 before starting.

### 1.2 Crocodiles, floodplains and landscape ecology

Until protection in 1971, estuarine crocodiles in the NT were declining because of over-exploitation and habitat loss. Numbers and biomass in tidal rivers have since increased greatly (Fukuda et al., 2011), but **rivers differ in carrying capacity** for reasons not fully understood. Floodplains provide habitat for growth and reproduction, and floodplain swamp vegetation is key nesting habitat (Fukuda & Cuff, 2013). The extent and duration of wet-season inundation may therefore explain differences in crocodile biomass **between rivers** and **between years**.

**Hypothesis:** crocodile biomass per km of river increases with the area of floodplain inundated in the wet season before the dry-season survey.

```math
B_{r,t}=\beta_0+\beta_1F_{r,t}\;(+\,u_r)+\varepsilon_{r,t}\qquad F_{r,t}=\text{floodplain inundation for river } r \text{ in the wet season before survey year } t
```

Here u\_r is a river-specific effect (ENV506), which captures each river's unmeasured carrying capacity.

### 1.3 Data you will upload

1. **`croc-biomass-data.csv`** (download from **Learnline**; restricted data: never post it publicly, for example in a public repository, and share it only with your markers): 46 dry-season spotlight-survey records for eight NT tidal rivers, 2009–2022. Records per river: Adelaide 14, Mary 7, Daly 6, and 3–4 each for Liverpool, Tomkinson, Blyth, Cadell and Glyde.
2. **`flooded_areas_shapefiles.zip`** (download from **Learnline**; restricted): flooded-area polygons for the six river systems, namely Adelaide, Mary, Daly, Glyde, Liverpool (also used for the Tomkinson) and Blyth (also used for the Cadell). With the default `ZONE_TYPE = 'hull'`, each river's **floodplain zone** is the convex hull of its polygons (the tightest outline with no inward bends that encloses them all). Hull zone sizes are about 3,400 km² (Adelaide), 3,000 (Daly), 2,000 (Mary and Glyde), 1,300 (Blyth/Cadell) and 600 (Liverpool/Tomkinson).

| CSV column | Meaning |
| --- | --- |
| `River` | Adelaide, Mary, Daly, Liverpool, Tomkinson, Blyth, Cadell, Glyde |
| `Year` | Survey year |
| `Distance_surveyed` | River length surveyed (km) |
| `Crocodiles_seen` | Non-hatchling crocodiles sighted |
| `Total_biomass` | Estimated total biomass (kg) |
| `Abundance` | Relative density (crocodiles per km, as supplied) |
| `Biomass_km` | Biomass per km of river (kg/km): **the response variable** |

Your **focal river system** (`MY_CROC_RIVER` from `prac00`) is all rivers that share its flooded-area polygons: the Liverpool system is Liverpool + Tomkinson, the Blyth system is Blyth + Cadell, and Adelaide, Mary, Daly and Glyde are one river each.

Two floodplain metrics are computed for each river-year (for `metric_year` = survey `Year` − `LAG_YEARS`; with the default `LAG_YEARS = 0` that is the survey year):

- **JRC seasonal water** (Landsat-based, optical, 1984–2021): the area of seasonal water within each river's floodplain zone. Empty (null) for metric years after 2021.
- **Sentinel-1 peak inundation** (SAR, from 2016): the darkest VH from January–April of the metric year against a September–October baseline of the year before, using the Part A method. Empty (null) before 2016 or when either period has no scenes.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Inundation | Sentinel-1 VH wet-season vs dry-season baseline change | Dark radar returns mark open water through cloud; a baseline removes permanently dark surfaces | Optical water indices (cloud-limited in the wet season) | Twele et al. (2016); UN-SPIDER (n.d.) |
| Comparator | JRC Global Surface Water seasonal water | Independent long-term water record to check the radar results | None | Pekel et al. (2016) |
| Response data | Spotlight survey biomass per river and year | Standardised NT survey method, so years and rivers are comparable | Counts not converted to biomass | Fukuda et al. (2011); Fukuda, Saalfeld, et al. (2013) |
| Statistics | Linear regression (pooled and per river); river fixed effects or mixed models in R/Python | Pooling increases n; river terms stop differences between rivers posing as a flood effect | Correlation only | Bolker et al. (2009) |
| SAR processing | One relative orbit; linear power for averaging; 3 × 3 boxcar on each image before compositing; minimum patch size | Same viewing angle before and after; unbiased averages; less speckle and no low bias in the wet-season minimum; fewer one-pixel false floods | Speckle filters (Lee) | Flores-Anderson et al. (2019) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

Keep a **results log** (a document or spreadsheet) open while you work. Every "Record" step says what to copy into it.

**Activity E1.0 – Upload the data yourself (20 min).**

1. Download `croc-biomass-data.csv` and `flooded_areas_shapefiles.zip` from Learnline. **Unzip the zip on your computer.** It contains a folder `flooded_areas_shapefiles` with six sub-folders, one per river system. Do not upload the Learnline zip itself: Earth Engine accepts only one shapefile per zip, and this zip holds six.
2. In the Code Editor open the **Assets** tab (left panel) → **NEW** → **CSV file (.csv)**. Choose `croc-biomass-data.csv`. Make the end of the asset ID exactly `croc-biomass-data`. The file has no coordinates, so leave the geometry/latitude/longitude settings empty. Click the button that starts the upload (**OK** or **UPLOAD**, depending on the Code Editor version).
3. **NEW** → **Shape files**. From **one** sub-folder select these five files together: `.shp`, `.shx`, `.dbf`, `.prj` and `.cpg` (skip the optional `.fix` index file). Make the end of the asset ID exactly the name in the right-hand column, then click **UPLOAD**. Repeat for all six:

   | Sub-folder | Asset name (as in `FLOOD_ASSETS` in the script) |
   | --- | --- |
   | `Adelaide_river_shapefile` | `flooded_Adelaide_river` |
   | `Mary_river_shapefile` | `flooded_Mary_river` |
   | `Daly_river_shapefile` | `flooded_Daly_river` |
   | `Glyde_river_shapefile` | `flooded_Glyde_river` |
   | `Liverpool_Tomkinson_river_shapefile` | `flooded_Liverpool_river` |
   | `Blyth_Cadell_river_shapefile` | `flooded_Blyth_river` |

4. Open the **Tasks** tab and wait until all seven upload tasks have finished (blue = done; red = failed, click it to read why). Then click **Refresh** in the Assets tab.
5. Click `croc-biomass-data` in the Assets tab. In the window that opens, copy the **Table ID** (for example `projects/my-project/assets/croc-biomass-data`).
6. In the script, section `0 Parameters: EDIT ROOT`, replace the text inside the quotes of `ROOT` with everything up to and including `assets/`, for example `'projects/my-project/assets/'`. **Keep the trailing slash.** If you put the assets in a sub-folder, include it (`'projects/my-project/assets/pracE1/'`). If your Table ID starts with `users/` (an older, legacy account), use that form, for example `'users/yourname/'`.
7. **Keep these assets private.** Never make them public or post them anywhere. The assessments README allows you to share them **only with markers**; share with no one else.
8. Click **Run**. **Check:** the Console line `B2: Croc records (expect 46)` shows 46, and `B1: Floodplain zones (km²) — note shared zones` lists eight rivers, with identical km² for Liverpool and Tomkinson and for Blyth and Cadell. With `ZONE_TYPE = 'hull'` the sizes should be close to those in section 1.3. "Asset not found" means `ROOT` or an asset name is wrong.
9. Check that `Year` was read as a number: click `B2: First record (click to expand)` and look at its properties, then read `B2: Year data type (must not be String)`. **Check:** it does not say `String`. (Section B2 also turns `Year` into a whole number, e.g. 2017.0 → 2017, but it cannot convert text; if it says `String`, delete the asset and upload the CSV again.)

**Part A – Sentinel-1 flood-mapping workflow (one wet season; class example Adelaide River, Sep–Oct 2018 vs Feb–Mar 2019).**

The method, as in the script's `oneOrbit()`, `boxcar()` and `floodMap()` functions: Sentinel-1 IW, DESCENDING pass, 10 m, VH (linear σ⁰ from `COPERNICUS/S1_GRD_FLOAT`, as in Prac 08), from the one relative orbit seen most often in the wet season, so baseline and wet season share one viewing angle (if that orbit covers only part of a floodplain zone, the flooded area is for that part only: check that the VH layers cover the whole zone). Every image first gets a 3 × 3 boxcar mean (smoothing before combining avoids the low bias of taking the minimum of speckled images). The dry-season baseline is then the per-pixel median of September–October of `PART_A_YEAR` − 1 (floodplain driest); the wet season is the per-pixel minimum (darkest = most flooded) of February–March of `PART_A_YEAR`. Pixels that darken by at least `DROP_DB` = 3 dB (linear wet ÷ baseline < 0.50) are flagged. Permanent water (JRC seasonality ≥ 10 months), patches of fewer than 8 connected pixels (0.08 ha at 10 m) and slopes above 5° (DEM-H) are removed.

1. Leave `USE_MY_TILE = false` and `PART_A_YEAR = 2019`. Click **Run**. **Check:** `Running on` shows `teaching example: Adelaide River`, and `A: Part A river, baseline year (Sep–Oct), wet-season year (Feb–Mar)` shows Adelaide, 2018, 2019.
2. Read `A: Sentinel-1 scenes in one relative orbit (baseline, wet season) — both must be above 0`. Record both numbers. **Check:** both are above 0. If either is 0, the Part A layers cannot be built: set `PART_A_YEAR` to another year between 2016 and 2022 and run again.
3. In the Layers list tick `A: VH dry baseline Sep–Oct (median, dB)` and `A: VH wet season Feb–Mar (darkest, dB)` (both are off by default). Switch between them: dark = smooth surfaces such as open water. **Check:** both layers cover the whole `A: Floodplain zone (Part A river)`; if part of the zone is blank, the one orbit used does not reach it, and the flooded area in step 5 is for the covered part only.
4. Tick `A: VH change 10·log10(wet/baseline) (dB)`. Blue = darker in the wet season (possible new water), red = brighter.
5. Look at `A: Flooded area (wet season)` (on by default) inside `A: Floodplain zone (Part A river)`. Read `A: Flooded area in the Part A zone (ha)` and **record** it (also for the optional group poster). **Check:** it is smaller than the Part A river's zone area in `B1: Floodplain zones (km²) — note shared zones` × 100 (km² → ha).
6. Set `DROP_DB` to 2, then 4 (block `Sentinel-1 flood-mapping settings`, below `POSTER SETTINGS`), run each time and **record** the flooded area. **Check:** the area with `DROP_DB = 2` is at least as large as with 3, and with 3 at least as large as with 4 (a smaller drop flags more pixels). Set `DROP_DB` back to 3.
7. **(your own river system)** Set `USE_MY_TILE = true` and run: Part A now maps your focal system's zone. You may set `PART_A_YEAR` to a survey year of your river (see the `Year` values in `B2: River × year table with floodplain metrics`), from 2016 to 2022. Repeat steps 2–5 and record the results with the river and years printed.

**Part B – Eight rivers, 2009–2022.**

Part B runs the same flood map for every record but at **30 m** (to keep 46 records × large zones fast), with a January–April wet season and a September–October baseline of the year before. At 30 m the 3 × 3 boxcar spans about 90 m and the 8-pixel minimum patch is 0.72 ha (0.08 ha at 10 m), so Part B areas are not directly comparable with Part A.

1. **B1 – Floodplain zones.** Tick `B1: All floodplain zones`. **Record** the zone areas from `B1: Floodplain zones (km²) — note shared zones`. Liverpool/Tomkinson and Blyth/Cadell share a zone; note what that means for the analysis.
2. **B2 – Build the river × year table.** Expand `B2: River × year table with floodplain metrics`. Each record has `metric_year`, `zone_km2`, `jrc_seasonal_ha` and `s1_peak_ha`. **Check:** `metric_year` = `Year` − `LAG_YEARS`; `jrc_seasonal_ha` is empty only for metric years after 2021; `s1_peak_ha` is empty for metric years before 2016.
3. **Export the table once (saves time).** In the **Tasks** tab click **RUN** next to `PracE1_croc_floodplain_table_hull_lag0_example` (CSV to your Google Drive folder `GEE_NT`, used for Python/R) and next to `PracE1_table_hull_lag0_example_to_asset` (a copy as your own asset `pracE1_table_hull_lag0`). The names change with the poster settings and with `USE_MY_TILE`. Both contain restricted data: keep them private. When the asset task is blue, set `TABLE_SOURCE = 'asset'` (section `POSTER SETTINGS`) and run again: B3 and B4 now load the table instead of recomputing it. **Check:** `B2: Table source and asset` shows `asset` and the path, and `B2: River × year table with floodplain metrics` still has 46 records. If you change `ZONE_TYPE` or `LAG_YEARS`, set `TABLE_SOURCE = 'compute'` again and export the new table. If the Console shows "Computation timed out" or "User memory limit exceeded", do this step and use `TABLE_SOURCE = 'asset'`.
4. **B3 – Explore and model.**
   1. Look at the charts `Biomass per km vs JRC seasonal floodplain water (by river)` and `Focal river system: biomass per km by survey year`.
   2. Read the four regression lines `B3: All rivers, JRC`, `B3: All rivers, Sentinel-1`, `B3: Focal system only, JRC` and `B3: Focal system only, Sentinel-1`. For each **record** n, the slope (`scale`, kg/km per ha), the intercept (`offset`), Pearson's r (`correlation`) and p (`p-value`). **Check:** the slope and r have the same sign; n for `B3: All rivers, JRC` is at most 46.
   3. Read `B3: Focal system records: all, with JRC, with Sentinel-1` and the warning lines below it. **Rule of thumb** (not a strict cut-off): a regression on fewer than about 6 records is not meaningful; describe those points instead of relying on the slope and p.
   4. **Interpreting B3.** These regressions show an *association*, not a cause, and the p-values are too optimistic:
      - Records from the same river in different years are not independent (14 come from the Adelaide alone), so the pooled regression counts more independent evidence than there is. River fixed effects (P3) partly address this.
      - Between rivers, inundation goes together with other differences (river size, salinity, nesting habitat, survey history), and biomass has been rising in most rivers since protection in 1971. Any of these can produce or hide a slope.
      - Many combinations are tested (two predictors, focal and all rivers, three zone types, three lags). With that many tests, one "significant" p-value can arise by chance. Report every combination you ran, not only the best one.
      - So write "biomass per km was higher where seasonal floodplain water was larger (r = …, n = …)", not "inundation increases crocodile biomass".
5. **B4 – Optical vs SAR.** Look at the chart `JRC seasonal water vs Sentinel-1 peak inundation (2016–2021)`, which shows the records that have both metrics.
6. **Your focal river system.** Set `USE_MY_TILE = true` and run. **Check:** `Running on` shows `my focal river system:` with your `MY_CROC_RIVER`, and `Focal river system` lists its rivers (two for Liverpool or Blyth). **Record** the focal lines of B3 (steps 4.2–4.3). The all-river lines do not change.

**Group poster (optional group exercise, not scheduled in 2027).** Each poster group tests one factor. All settings are in the script section `POSTER SETTINGS (P1–P4)`. Record every number with the settings used. Keep `USE_MY_TILE = false` for the poster.

- **P1 – Floodplain zone design.**
  1. Run with `ZONE_TYPE = 'hull'` (default), then `'polygons'` (the flooded polygons themselves), then `'buffer'` (the polygons plus `BUFFER_M = 1000` m). `'polygons'` and `'buffer'` take longer; if a run times out, use step 3 of Part B for that setting.
  2. For each run **record** the zone areas (B1) and the `B3: All rivers, JRC` and `B3: All rivers, Sentinel-1` results.
  3. **Check:** for every river, the `'polygons'` zone is not larger than the `'hull'` zone or the `'buffer'` zone, apart from small rounding (the polygons lie inside both).
- **P2 – JRC vs Sentinel-1 as the predictor.** Default settings. Compare `B3: All rivers, JRC` with `B3: All rivers, Sentinel-1`, and use the B4 chart. **Check:** note the different n: JRC covers metric years to 2021, Sentinel-1 from 2016.
- **P3 – Between-river vs within-river relationships.**
  1. Compare `B3: All rivers, JRC` (between rivers) with `B3: Focal system only, JRC` (within the Adelaide over time). To look at another system in class, replace `'Adelaide'` in the line `var FOCAL = ...` with `'Mary'` or `'Daly'` (keep the quotes) and run again.
  2. River fixed effects (a separate intercept for each river) need a multiple regression, which this script does not fit. Use the exported CSV (Part B step 3) in R or Python:
      - **R:** `d <- read.csv("PracE1_croc_floodplain_table_hull_lag0_example.csv")`, then `d <- subset(d, !is.na(jrc_seasonal_ha))`, `summary(lm(Biomass_km ~ jrc_seasonal_ha, d))` (pooled) and `summary(lm(Biomass_km ~ jrc_seasonal_ha + River, d))` (river fixed effects).
      - **Python:** `import pandas as pd, statsmodels.formula.api as smf`, `d = pd.read_csv("PracE1_croc_floodplain_table_hull_lag0_example.csv").dropna(subset=["jrc_seasonal_ha"])`, then `print(smf.ols("Biomass_km ~ jrc_seasonal_ha", d).fit().summary())` (pooled) and `print(smf.ols("Biomass_km ~ jrc_seasonal_ha + C(River)", d).fit().summary())` (river fixed effects).
      - **Check:** the pooled slope equals the `scale` of `B3: All rivers, JRC` (same records, same least-squares fit).
  3. Alternatively run the full Python or R version ([`pracE1_crocodile_biomass.py`](../alternatives/python/pracE1_crocodile_biomass.py), [`pracE1_crocodile_biomass.R`](../alternatives/r/pracE1_crocodile_biomass.R)) with the CSV and the unzipped `flooded_areas_shapefiles` folder next to it. It builds its own table (Sentinel-1 summed at 30 m, as in Part B of the Code Editor script) and fits the pooled model, river fixed effects and river random intercepts on JRC seasonal water in thousand ha (`flood_kha`), so its slopes are per 1,000 ha. Its Part A uses the same dry-season baseline (Sep–Oct 2018) and wet season (Feb–Mar 2019) as the Code Editor script.
- **P4 – Lags.** Run with `LAG_YEARS = 0`, `1` and `2` (inundation 0, 1 or 2 wet seasons before the survey). For each, **record** the four B3 regression lines. **Check:** in `B2: River × year table with floodplain metrics`, `metric_year` = `Year` − `LAG_YEARS`.

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for optional extra evidence in your AT4 oral (if you do the optional group poster, its Q&A is practice for the questions in your AT4 oral).

**Core**

1. Why is Sentinel-1 needed for wet-season floodplain mapping? Why use VH, one orbit pass, a boxcar filter, and a ratio rather than a difference?
2. Why is `Biomass_km` a better response than `Total_biomass`?
3. Why does zone design matter (the modifiable areal unit problem)? Should inundation be expressed in hectares or as a share of the zone?
4. Is biomass per km related to floodplain inundation across rivers? Within your focal system (the Adelaide in class) over time? Are the answers the same?
5. Why might the optical (JRC) and SAR (Sentinel-1) metrics disagree in the wet season?

**Extension (ENV506)**

1. Rivers differ in carrying capacity. Fit models with river fixed effects and with river random intercepts (poster recipe P3, Python or R), and explain how the floodplain effect changes. Relate this to the ecological fallacy (between-river vs within-river inference).
2. Test lags (`LAG_YEARS`, recipe P4). Recruitment and growth to surveyable size take years, so which lag fits best, and is it ecologically plausible?
3. Compare convex-hull zones with the flooded polygons themselves and a buffer around them (`ZONE_TYPE`, recipe P1), and quantify the sensitivity of the coefficients.
4. Add habitat composition (mangrove and paperbark-swamp extent from Prac 04 or Prac 08) as predictors, and discuss collinearity with floodplain area.
5. With n = 46 records across 8 rivers, unbalanced years and autocorrelation, what can and cannot be concluded? Recommend a monitoring design for the NT Government.

## 4. Link to summative assessment

- **Optional extension:** not required for any task. You may use the crocodile biomass model as extra evidence in your AT4 oral.

## 5. Reading

- UN-SPIDER. *Recommended Practice: Flood mapping and damage assessment using Sentinel-1 SAR data in Google Earth Engine*. https://un-spider.org/advisory-support/recommended-practices/recommended-practice-google-earth-engine-flood-mapping/step-by-step
- Flores-Anderson, A. I., Herndon, K. E., Thapa, R. B., & Cherrington, E. (Eds.). (2019). *The SAR handbook*. NASA SERVIR. https://doi.org/10.25966/nr2c-s697
- Pekel, J.-F., Cottam, A., Gorelick, N., & Belward, A. S. (2016). High-resolution mapping of global surface water and its long-term changes. *Nature, 540*, 418–422. https://doi.org/10.1038/nature20584
- Fukuda, Y., et al. (2011). Recovery of saltwater crocodiles following unregulated hunting in tidal rivers of the Northern Territory, Australia. *Journal of Wildlife Management, 75*(6), 1253–1266. https://doi.org/10.1002/jwmg.191
- Fukuda, Y., & Cuff, N. (2013). Vegetation communities as nesting habitat for the saltwater crocodile in the Northern Territory of Australia. *Herpetological Conservation and Biology, 8*(3). https://www.herpconbio.org/Volume\_8/Issue\_3/Fukuda\_Cuff\_2013.pdf
- Fukuda, Y., Saalfeld, K., et al. (2013). Standardised method of spotlight surveys for crocodiles in the tidal rivers of the Northern Territory, Australia. *Northern Territory Naturalist, 24*, 14–32. https://ntfieldnaturalists.org.au/site/assets/files/1331/ntn24\_14-32\_fukuda\_et\_al\_crocodile\_survey\_methods.pdf
- Crabbe, R. (2024). *Habitat mapping and crocodile biomass, Northern Territory, Australia* \[Data set\]. Zenodo. https://doi.org/10.5281/zenodo.13910706
- Twele, A., Cao, W., Plank, S., & Martinis, S. (2016). Sentinel-1-based flood mapping: A fully automated processing chain. *International Journal of Remote Sensing, 37*(13), 2990–3004. https://doi.org/10.1080/01431161.2016.1192304
- Bolker, B. M., Brooks, M. E., Clark, C. J., et al. (2009). Generalized linear mixed models: A practical guide for ecology and evolution. *Trends in Ecology & Evolution, 24*(3), 127–135. https://doi.org/10.1016/j.tree.2008.10.008

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>pracE1_crocodile_biomass.js</strong> (449 lines)</summary>

```javascript
/**** Extension E1 — Crocodile biomass modelling with SAR floodplain inundation (eight NT tidal rivers, 2009–2022)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Question: does wet-season floodplain inundation explain crocodile biomass per km of river,
 *           between rivers and between years?
 * Part A: Sentinel-1 flood-mapping workflow (one river, one wet season; teaching example: Adelaide River,
 *         dry-season baseline Sep–Oct 2018 vs wet season Feb–Mar 2019) — after UN-SPIDER.
 * Units: SAR statistics in linear σ⁰; dB for display only (see the SAR units convention below).
 * Part B: floodplain metrics (JRC optical, Sentinel-1 SAR) for every river × survey-year record → regression.
 *
 * !!! RESTRICTED DATA — READ THIS FIRST !!!
 *   The crocodile survey table and flooded-area shapefiles are NOT public. Download them from Learnline only.
 *   Do NOT post them publicly, make your assets public, or commit them to GitHub. Keep your assets private;
 *   the only people you may share them with are the unit's markers (assessments README).
 *   This script will not run until you have uploaded them as YOUR OWN assets and edited ROOT (section 0).
 *
 * DATA (restricted — download from Learnline; do NOT post publicly or commit to GitHub):
 *   croc-biomass-data.csv            River, Year, Distance_surveyed, Crocodiles_seen, Total_biomass, Abundance, Biomass_km
 *   flooded_areas_shapefiles.zip     flooded_<River>_river polygons for Adelaide, Mary, Daly, Glyde, Liverpool, Blyth
 * Activity E1.0: upload the CSV (no geometry columns) and the six shapefiles as assets, then edit ROOT.
 *
 * WHAT THIS SCRIPT DOES:
 *   Tests whether rivers (and years) with more wet-season floodplain inundation carry more crocodile biomass per km.
 *   Part A maps one wet-season flood with a Sentinel-1 dry-baseline/wet-season ratio. Part B measures flooded
 *   area for every river × survey year (JRC optical and Sentinel-1 SAR) and regresses Biomass_km on it,
 *   for all rivers pooled and for one focal river system (Adelaide in class; yours with USE_MY_TILE = true).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository. Set STUDENT_NUMBER in MY ALLOCATION (same number as prac00).
 *   (2) Upload the restricted data and EDIT ROOT (section 0), step by step:
 *       a. Download croc-biomass-data.csv and flooded_areas_shapefiles.zip from Learnline. Unzip the zip ON YOUR
 *          COMPUTER. It holds six sub-folders, one per river system. (Earth Engine accepts only ONE shapefile per
 *          zip, so do not upload the Learnline zip itself.)
 *       b. In the Code Editor, open the Assets tab (left panel) → NEW → "CSV file (.csv)". Choose the CSV and
 *          name the asset exactly  croc-biomass-data . Leave any geometry/lat-lon columns empty (it has none).
 *       c. NEW → "Shape files". From ONE river sub-folder select these five files together:
 *          .shp, .shx, .dbf, .prj and .cpg (the .fix file is an optional index and is not needed).
 *          Check the asset name is exactly as in FLOOD_ASSETS below. Repeat for all six:
 *          flooded_Adelaide_river, flooded_Mary_river, flooded_Daly_river, flooded_Liverpool_river,
 *          flooded_Blyth_river, flooded_Glyde_river.
 *       d. Watch the Tasks tab until every upload has finished (blue = done, red = failed — click to see why).
 *       e. Click one uploaded asset in the Assets tab. Copy its "Table ID", e.g. projects/my-project/assets/croc-biomass-data
 *       f. In ROOT, replace the text inside the quotes with everything up to and including "assets/" —
 *          e.g. 'projects/my-project/assets/'. Keep the trailing slash. If you put the assets in a sub-folder,
 *          include it too, e.g. 'projects/my-project/assets/pracE1/'. Older (legacy) accounts have IDs like
 *          users/yourname/croc-biomass-data: then ROOT is 'users/yourname/'.
 *       g. Keep your assets private: never make them public; share them only with markers if asked.
 *   (3) Click Run.
 *   (4) Read the Console (tables, charts and regression results), turn layers on/off in the Map's Layers list,
 *       and start the table exports in the Tasks tab.
 *   (5) Faster re-runs: run the PracE1_table_... export to an asset once (Tasks tab), then set
 *       TABLE_SOURCE = 'asset' in POSTER SETTINGS. B3 and B4 then load that table instead of recomputing it.
 *
 * WHAT YOU WILL SEE:
 *   Map (Part A): flooded-area polygons and floodplain zone of the Part A river; VH baseline, wet season and change
 *   (dB, off); flooded area (blue). Part B: all floodplain zones (off).
 *   Console: Part A river, years and scene counts; Part A flooded area (ha); zone areas (km²); record count,
 *   first record and Year type; the river × year table; charts (biomass vs JRC water by river; focal system biomass
 *   by year); regression slope/intercept and Pearson r, p (all rivers; focal system); a JRC vs Sentinel-1 chart.
 *
 * DATA (from the code):
 *   - Your uploaded assets: croc-biomass-data (table, 46 river × year records) and flooded_<River>_river polygons.
 *   - COPERNICUS/S1_GRD_FLOAT — linear σ⁰; Sentinel-1 C-band SAR, IW mode, 10 m, VH, descending pass (used 2015–2022).
 *   - JRC/GSW1_4/GlobalSurfaceWater ('seasonality') and JRC/GSW1_4/YearlyHistory ('waterClass') — 30 m, 1984–2021.
 *   - AU/GA/DEM_1SEC/v10/DEM-H — Geoscience Australia hydrologically enforced DEM, 1 arc-second (~30 m).
 *
 * LINKS: pracs/pracE1-crocodile-biomass-modelling-with-sar-floodplain-inundation.md
 *   Feeds Extension E1 (optional extension; extra evidence for AT4). Restricted data from Learnline.
 *
 * KEY GEE IDEAS:
 *   - Loading your own uploaded assets (FeatureCollection from an asset path).
 *   - map() over a FeatureCollection to add computed properties to every row (feature).
 *   - Server-side conditionals (ee.Algorithms.If) and null handling (Filter.notNull).
 *   - reduceRegion for areas, and reduceColumns (linearFit, pearsonsCorrelation) for statistics on a table.
 *
 * Acknowledgements: Google Earth Engine developers and team; UN-SPIDER Recommended Practice on Sentinel-1
 * flood mapping in GEE (adapted); Tim Palmer (methodology and original GEE code); Cameron Baker (crocodile data).
 * Q = core (ENV306 and ENV506).  EXT = ENV506 extension.  P1–P4 = poster groups (see POSTER SETTINGS).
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
// In this prac "your own tile" means your focal river system, MY_CROC_RIVER from MY ALLOCATION.
// The teaching example is the Adelaide. AREA (set in section 0, once the zones exist) = the focal system's floodplain zone.
var FOCAL = USE_MY_TILE ? MY_CROC_RIVER : 'Adelaide';
// Part A year Y: dry-season baseline = Sep–Oct of Y − 1; wet season = Feb–Mar of Y. 2019 is a survey year in the
// table. You may change it to another survey year from 2016 to 2022 (Sentinel-1 is used from 2016).
var PART_A_YEAR = 2019;
print('Running on', USE_MY_TILE ? 'my focal river system: ' + FOCAL : 'teaching example: ' + FOCAL + ' River');

// ---------- 0 Parameters: EDIT ROOT ----------
// The ONLY line you must edit is ROOT. Every asset path below is built as ROOT + asset name, so if ROOT is wrong
// you will see "Asset not found" or "not found" errors in the Console. See HOW TO USE IT step (2) above.
// EDIT ROOT: e.g. 'projects/my-project/assets/' — copy from your asset's ID, keep the trailing slash.
var ROOT = 'projects/YOUR_PROJECT/assets/';           // your asset folder (with trailing slash)
var CROC_ASSET = ROOT + 'croc-biomass-data';   // the uploaded CSV must have exactly this asset name
// River name → flooded-area asset. Names must match your uploaded asset names exactly (case-sensitive).
var FLOOD_ASSETS = {
  Adelaide:  ROOT + 'flooded_Adelaide_river',
  Mary:      ROOT + 'flooded_Mary_river',
  Daly:      ROOT + 'flooded_Daly_river',
  Liverpool: ROOT + 'flooded_Liverpool_river',
  Tomkinson: ROOT + 'flooded_Liverpool_river',   // Tomkinson shares the Liverpool floodplain zone
  Blyth:     ROOT + 'flooded_Blyth_river',
  Cadell:    ROOT + 'flooded_Blyth_river',       // Cadell shares the Blyth floodplain zone
  Glyde:     ROOT + 'flooded_Glyde_river'
};
var RIVERS = Object.keys(FLOOD_ASSETS);   // client-side list of the eight river names
// Focal river system = every river that uses the focal river's flooded-area asset in FLOOD_ASSETS:
// Liverpool system = Liverpool + Tomkinson; Blyth system = Blyth + Cadell; Adelaide, Mary, Daly, Glyde = one river each.
var FOCAL_RIVERS = RIVERS.filter(function(r) { return FLOOD_ASSETS[r] === FLOOD_ASSETS[FOCAL]; });
print('Focal river system', FOCAL, 'rivers in it', FOCAL_RIVERS);

// ---------- POSTER SETTINGS (P1–P4) — keep the defaults unless your poster group's recipe says otherwise ----------
// P1 zone design: how each river's floodplain zone is drawn from its flooded-area polygons.
var ZONE_TYPE = 'hull';   // 'hull' = convex hull (default) | 'polygons' = the polygons themselves | 'buffer' = polygons + BUFFER_M
var BUFFER_M = 1000;      // buffer width in metres around the polygons (used only when ZONE_TYPE = 'buffer')
// P4 lag: measure inundation this many wet seasons BEFORE the survey year (0 = the wet season of the survey year).
var LAG_YEARS = 0;        // 0, 1 or 2
// P2 (JRC vs Sentinel-1) and P3 (all rivers pooled vs focal system) need no setting: B3 prints all of these models.
// Table source for B3–B4: 'compute' = build the river × year table now (slow);
// 'asset' = load the copy you exported once with the PracE1_table_..._to_asset task (fast). The asset name includes
// ZONE_TYPE and LAG_YEARS, so each combination of poster settings needs its own export.
var TABLE_SOURCE = 'compute';   // 'compute' | 'asset'
if (['hull', 'polygons', 'buffer'].indexOf(ZONE_TYPE) < 0) { throw new Error("ZONE_TYPE must be 'hull', 'polygons' or 'buffer'"); }
if ([0, 1, 2].indexOf(LAG_YEARS) < 0) { throw new Error('LAG_YEARS must be 0, 1 or 2'); }
if (['compute', 'asset'].indexOf(TABLE_SOURCE) < 0) { throw new Error("TABLE_SOURCE must be 'compute' or 'asset'"); }
var SETTINGS_TAG = ZONE_TYPE + (ZONE_TYPE === 'buffer' ? BUFFER_M + 'm' : '') + '_lag' + LAG_YEARS;   // e.g. hull_lag0
var TABLE_ASSET = ROOT + 'pracE1_table_' + SETTINGS_TAG;
print('Poster settings: ZONE_TYPE, BUFFER_M, LAG_YEARS, TABLE_SOURCE', ZONE_TYPE, BUFFER_M, LAG_YEARS, TABLE_SOURCE);

// Sentinel-1 flood-mapping settings (Part A; reused in Part B)
// VH (cross-polarised) separates open water from vegetation well. One pass direction (descending) AND one relative
// orbit (see oneOrbit() below) keep the viewing geometry the same in before and after images, so changes reflect
// the ground, not the satellite.
var BAND = 'VH', PASS = 'DESCENDING', KERNEL = 3;   // boxcar window size in pixels (3 × 3)
var DROP_DB = 3;           // flood = VH darkens by at least 3 dB: linear after ÷ before < dbToLin(−3) = 0.50
// DROP_DB is a starting value — test others (Part A question).
var PERM_MONTHS = 10;      // JRC seasonality ≥ this = permanent water (removed)
var MAX_SLOPE = 5;         // degrees
// MAX_SLOPE: floods sit on flat ground; steeper pixels are removed (dark radar shadow on slopes can look like water).
var MIN_CONNECTED = 8;     // pixels
// MIN_CONNECTED: flood patches smaller than 8 connected pixels are treated as speckle noise and removed.
// Pixel size matters: at 10 m (Part A) 8 pixels = 0.08 ha and the 3 × 3 boxcar spans 30 m; at 30 m (Part B)
// 8 pixels = 0.72 ha and the boxcar spans about 90 m.

// Floodplain zone of each river, drawn as set by ZONE_TYPE (P1):
//   'hull'     convexHull(100) wraps all the polygons in one outer boundary (100 = allowed error in metres).
//   'polygons' union(100) merges the polygons themselves into one geometry.
//   'buffer'   the merged polygons widened by BUFFER_M metres. ('polygons' and 'buffer' are slower to compute.)
// This builds a client-side JS object: river name → zone geometry.
function makeZone(fc) {
  if (ZONE_TYPE === 'polygons') { return fc.union(100).geometry(); }
  if (ZONE_TYPE === 'buffer') { return fc.union(100).geometry().buffer(BUFFER_M, 100); }
  return fc.geometry().convexHull(100);
}
var ZONES = {};
RIVERS.forEach(function(r) {
  ZONES[r] = makeZone(ee.FeatureCollection(FLOOD_ASSETS[r]));
});
var AREA = ZONES[FOCAL];   // the focal system's floodplain zone (Part A and the focal maps)

var dem = ee.Image('AU/GA/DEM_1SEC/v10/DEM-H').select('elevation');   // elevation in metres, ~30 m pixels
var slope = ee.Terrain.slope(dem);   // slope in degrees, compared with MAX_SLOPE
// JRC 'seasonality' = number of months per year with water (0–12). ≥ 10 months = permanent water (rivers, lakes).
// We remove it so only NEW floodwater is counted. unmask(0) fills no-data with 0 (not permanent) so masks don't spread.
var permanent = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('seasonality').gte(PERM_MONTHS).unmask(0);
var haImg = ee.Image.pixelArea().divide(1e4);   // pixel area in m² ÷ 10,000 = hectares

// ---------- SAR units convention (ENV306/506) ----------
// COPERNICUS/S1_GRD_FLOAT stores backscatter (σ⁰) as LINEAR power (its twin, COPERNICUS/S1_GRD, stores the same
// values in dB). So the data arrive in linear units: averages, medians of composites, ratios, filters, thresholds and
// all statistics are computed in LINEAR power units; dB is used ONLY for display (map layers, chart axes).
// Thresholds quoted in dB in the literature are converted to linear with dbToLin().
// Why: dB is a log scale. The mean of dB values is not the dB of the mean power, so statistics in dB are biased.
// Rule of thumb: −3 dB ≈ half the power (×0.5); −10 dB = one tenth (×0.1).
function toDb(img) { return ee.Image(img).log10().multiply(10); }                                                    // display only
function dbToLin(x) { return Math.pow(10, x / 10); }   // client-side number conversion, e.g. dbToLin(-3) ≈ 0.50

// Sentinel-1 collection: each filter keeps only images that match, so every image is comparable.
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD_FLOAT')
  .filter(ee.Filter.eq('instrumentMode', 'IW'))   // Interferometric Wide swath, the standard mode over land
  .filter(ee.Filter.eq('orbitProperties_pass', PASS))   // one pass direction only (see BAND/PASS above)
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', BAND))   // image must include VH
  .filter(ee.Filter.eq('resolution_meters', 10))   // 10 m pixels
  .select(BAND);
// The collection is already in linear σ⁰ (S1_GRD_FLOAT), so no dB-to-linear conversion is needed.

// boxcar(): 3 × 3 mean on LINEAR σ⁰ to reduce speckle (averaging must be done in linear power). It is applied to
// EACH image before the images are combined: the per-pixel minimum of unsmoothed images picks the darkest speckle
// value, which is biased low (more images = lower minimum) and would look like flooding where nothing changed.
function boxcar(img) {
  var r = (KERNEL - 1) / 2;   // radius 1 pixel either side of centre = a 3 × 3 window
  return img.focalMean({radius: r, kernelType: 'square', units: 'pixels'})
    .copyProperties(img, ['system:time_start', 'relativeOrbitNumber_start']);
}
// oneOrbit(): keep only the relative orbit seen most often in the wet-season images, in BOTH periods, so before and
// after share one viewing angle. Returns [baseline, wet] collections, smoothed image by image.
// Limitation: if that orbit's swath covers only part of a floodplain zone, the flooded area is for that part only.
// Check that the Part A VH layers cover the whole zone; if they do not, say so when you report the area.
function oneOrbit(base, wet) {
  var orbits = wet.aggregate_array('relativeOrbitNumber_start');
  var orbit = ee.Number(ee.Algorithms.If(orbits.size().gt(0), orbits.reduce(ee.Reducer.mode()), -1)).int();   // −1 = no wet images; int() so it matches the integer property
  var f = ee.Filter.eq('relativeOrbitNumber_start', orbit);
  return [base.filter(f).map(boxcar), wet.filter(f).map(boxcar)];
}
// Flood map from two smoothed linear-σ⁰ images (UN-SPIDER workflow, linear-unit ratio)
// Steps: ratio after/before → threshold → remove permanent water, tiny patches and slopes.
function floodMap(b, a) {
  // Change ratio in linear units: open water is specular and dark, so after ÷ before falls well below 1.
  // (A ratio of dB values is not a ratio of backscatter, so always divide linear values.)
  var ratio = a.divide(b);
  var flood = ratio.lt(dbToLin(-DROP_DB))   // 1 where backscatter fell by at least DROP_DB dB
    .where(permanent, 0)   // set permanent water to 0 (not a flood)
    .selfMask();   // hide the 0s
  // connectedPixelCount(9, true) counts each patch's size (up to 9, 8-neighbour connection); keep patches ≥ 8 pixels.
  flood = flood.updateMask(flood.connectedPixelCount(MIN_CONNECTED + 1, true).gte(MIN_CONNECTED));
  flood = flood.updateMask(slope.lte(MAX_SLOPE));   // keep flat ground only
  return flood.rename('flood');
}
// areaHa(): total hectares of unmasked pixels in a region.
// scale = pixel size in metres for the sum (10 m in Part A; 30 m in Part B to keep many rivers × years fast).
// The whole flood map (boxcar and patch rule too) is computed at this scale.
// maxPixels raises the default cap; tileScale: 8 splits the job into smaller pieces to avoid memory errors.
function areaHa(maskImg, region, scale) {
  return ee.Number(haImg.updateMask(maskImg).reduceRegion({
    reducer: ee.Reducer.sum(), geometry: region, scale: scale, maxPixels: 1e11, tileScale: 8
  }).get('area'));   // pixelArea's band is named 'area'
}

// ======================= Part A — one wet-season flood map (the focal river system) =======================
// One worked flood map, using the same idea as Part B: a dry-season baseline (Sep–Oct of PART_A_YEAR − 1, floodplain
// driest) against the wet season (Feb–Mar of PART_A_YEAR). Teaching example: Adelaide, Sep–Oct 2018 vs Feb–Mar 2019.
// Inspect each layer in turn to see how the ratio and the clean-up steps build the final flood map.
Map.centerObject(AREA, 9);
// style() draws vectors: outline colour, and fill colour as hex RRGGBBAA (the last two digits are transparency).
Map.addLayer(ee.FeatureCollection(FLOOD_ASSETS[FOCAL]).style({color: '#08519c', fillColor: '6baed655'}), {}, 'A: Flooded-area polygons (Part A river)');
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'black', fillColor: '00000000'}), {}, 'A: Floodplain zone (Part A river)');

// filterBounds keeps scenes over the zone; filterDate keeps the period (the end date is exclusive).
var baseColA = s1.filterBounds(AREA).filterDate(ee.Date.fromYMD(PART_A_YEAR - 1, 9, 1), ee.Date.fromYMD(PART_A_YEAR - 1, 11, 1));
var wetColA  = s1.filterBounds(AREA).filterDate(ee.Date.fromYMD(PART_A_YEAR, 2, 1), ee.Date.fromYMD(PART_A_YEAR, 4, 1));
var pairA = oneOrbit(baseColA, wetColA);   // one relative orbit, each image smoothed
baseColA = ee.ImageCollection(pairA[0]); wetColA = ee.ImageCollection(pairA[1]);
print('A: Part A river, baseline year (Sep–Oct), wet-season year (Feb–Mar)', FOCAL, PART_A_YEAR - 1, PART_A_YEAR);
print('A: Sentinel-1 scenes in one relative orbit (baseline, wet season) — both must be above 0', baseColA.size(), wetColA.size());
// Baseline = per-pixel median (typical dry state); wet season = per-pixel minimum (darkest = most flooded moment),
// exactly as in Part B (which uses Jan–Apr for the wet season). Both stay in linear σ⁰.
var beforeA = baseColA.median().clip(AREA);
var afterA  = wetColA.min().clip(AREA);
// Display in dB (−25 to −10 dB): dark = smooth surfaces such as open water. Data stay linear for the analysis.
Map.addLayer(toDb(beforeA), {min: -25, max: -10}, 'A: VH dry baseline Sep–Oct (median, dB)', false);
Map.addLayer(toDb(afterA),  {min: -25, max: -10}, 'A: VH wet season Feb–Mar (darkest, dB)', false);
// Change in dB = 10·log10 of the linear ratio. Blue = darker in the wet season (possible new water), red = brighter.
Map.addLayer(toDb(afterA.divide(beforeA)), {min: -8, max: 8, palette: ['#08519c', '#ffffff', '#a50f15']}, 'A: VH change 10·log10(wet/baseline) (dB)', false);
var floodA = floodMap(beforeA, afterA).clip(AREA);
Map.addLayer(floodA, {palette: '#2171b5'}, 'A: Flooded area (wet season)');
print('A: Flooded area in the Part A zone (ha)', areaHa(floodA, AREA, 10));   // 10 m = Sentinel-1 pixel size
// Q: Some published scripts divide dB values and test > 1.25. Show with before = −15 dB that this equals a 3.75 dB drop, but with
//    before = −10 dB only a 2.5 dB drop. Why is a ratio of linear σ⁰ (a fixed dB drop) the physically consistent choice?
// Q: Vary DROP_DB (2, 3, 4). How much does the flooded area change, and which other settings matter most?

// ======================= Part B — eight rivers, 2009–2022 =======================
// Repeat the measurement for every river × survey-year record, then test the inundation–biomass relationship.

// ---------- B1 Floodplain zones ----------
// Turn the zones into a FeatureCollection (one feature per river) and report each zone's area.
// area(100) returns m² (100 m allowed error); ÷ 1e6 = km².
var zoneFc = ee.FeatureCollection(RIVERS.map(function(r) {
  return ee.Feature(ZONES[r], {River: r, zone_km2: ZONES[r].area(100).divide(1e6)});
}));
// select(..., null, false) prints only these properties and drops the geometry, so the Console table is easy to read.
print('B1: Floodplain zones (km²) — note shared zones', zoneFc.select(['River', 'zone_km2'], null, false));
Map.addLayer(zoneFc.style({color: 'black', fillColor: '00000000', width: 1}), {}, 'B1: All floodplain zones', false);

// ---------- B2 Survey table + floodplain metrics ----------
// Load your uploaded survey table and add two inundation metrics to every row:
// JRC seasonal water (optical) and Sentinel-1 peak inundation (SAR, linear σ⁰).
// Load your uploaded table (this line fails if ROOT or the asset name is wrong).
// The CSV from Learnline starts with an invisible byte-order mark (BOM), so after upload its first column is often
// named '\uFEFFRiver' rather than 'River'. This map() copies it into a clean 'River' property either way;
// without it, f.get('River') is null and B2 fails with "String: Parameter 'input' is required and may not be null".
var croc = ee.FeatureCollection(CROC_ASSET).map(function(f) {
  var hasRiver = f.propertyNames().contains('River');
  return f.set('River', ee.Algorithms.If(hasRiver, f.get('River'), f.get('\uFEFFRiver')));
});
print('B2: Croc records (expect 46)', croc.size(), 'properties', croc.first().propertyNames());
// Check the upload: expand the first record to see its values, and check that Year was read as a number.
print('B2: First record (click to expand)', croc.first());
print('B2: Year data type (must not be String)', ee.Algorithms.ObjectType(croc.first().get('Year')));

// Copy the client-side ZONES object into a server-side ee.Dictionary so it can be looked up inside map() below.
var zoneDict = ee.Dictionary(RIVERS.reduce(function(d, r) { d[r] = ZONES[r]; return d; }, {}));
var jrcYearly = ee.ImageCollection('JRC/GSW1_4/YearlyHistory');   // waterClass: 1 not water, 2 seasonal, 3 permanent

// addMetrics(): runs on the server for each survey record f (one river in one year) and returns it with new properties.
// The metrics are measured for metric_year = survey Year − LAG_YEARS (P4 setting; 0 = the survey year itself).
function addMetrics(f) {
  var river = ee.String(f.get('River'));
  // Make Year a whole number however it was ingested (e.g. 2017 or 2017.0): format as text, then parse back.
  var year = ee.Number.parse(ee.String(ee.Number(f.get('Year')).format('%d'))).int();
  var my = year.subtract(LAG_YEARS);   // metric year (wet season measured)
  var zone = ee.Geometry(zoneDict.get(river));   // this river's floodplain zone

  // JRC seasonal water (optical, 1984–2021) for the calendar year my
  var jy = my.min(2021);   // JRC ends in 2021; cap the year so the image lookup always finds an image
  var jImg = jrcYearly.filter(ee.Filter.calendarRange(jy, jy, 'year')).first();
  // ee.Algorithms.If is a server-side if/else: metric years after 2021 get null (no JRC data), others get seasonal water (ha).
  var jrcHa = ee.Algorithms.If(my.gt(2021), null,
    areaHa(ee.Image(jImg).select('waterClass').eq(2), zone, 30));   // class 2 = seasonal water; 30 m = JRC pixels

  // Sentinel-1 peak inundation: darkest VH Jan–Apr of the metric year vs Sep–Oct baseline of the year before
  var ys = my.max(2016);   // this workflow uses Sentinel-1 from 2016 on; earlier years get null below
  // Baseline: Sep–Oct of the previous year (late dry season, floodplain driest). End date (1 Nov) is exclusive.
  var base = s1.filterBounds(zone).filterDate(ee.Date.fromYMD(ys.subtract(1), 9, 1), ee.Date.fromYMD(ys.subtract(1), 11, 1));
  // Wet season: Jan–Apr of the metric year. End date (1 May) is exclusive.
  var wet  = s1.filterBounds(zone).filterDate(ee.Date.fromYMD(ys, 1, 1), ee.Date.fromYMD(ys, 5, 1));
  var pair = oneOrbit(base, wet);   // one relative orbit in both periods, each image smoothed
  base = ee.ImageCollection(pair[0]); wet = ee.ImageCollection(pair[1]);
  // Null if before 2016 or if either period has no images. Otherwise compare the baseline median (typical dry state)
  // with the per-pixel minimum of the wet season (darkest = most flooded moment). Both are in linear σ⁰.
  // Computed at 30 m (not 10 m) to keep 46 records × large zones fast: see MIN_CONNECTED above for what that changes.
  var s1Ha = ee.Algorithms.If(my.lt(2016), null,
    ee.Algorithms.If(base.size().eq(0).or(wet.size().eq(0)), null,
      areaHa(floodMap(base.median(), wet.min()), zone, 30)));

  return f.set({Year: year, metric_year: my, zone_km2: zone.area(100).divide(1e6),
                jrc_seasonal_ha: jrcHa, s1_peak_ha: s1Ha});
}

var table;
var RUN_TAG = SETTINGS_TAG + '_' + (USE_MY_TILE ? 'mytile' : 'example');   // export names: letters, digits, _ only
if (TABLE_SOURCE === 'compute') {
  table = croc.map(addMetrics);   // map() applies addMetrics to every record
  // Export 1: the table as CSV to Google Drive (for Python/R, e.g. river fixed effects). selectors = columns, in order.
  // Export 2: the same table as an Earth Engine asset (TABLE_ASSET), so later runs can set TABLE_SOURCE = 'asset'.
  // Both contain restricted survey data — keep them private, like the original.
  Export.table.toDrive({collection: table, description: 'PracE1_croc_floodplain_table_' + RUN_TAG, folder: 'GEE_NT',
    selectors: ['River', 'Year', 'metric_year', 'Distance_surveyed', 'Crocodiles_seen', 'Total_biomass', 'Abundance',
                'Biomass_km', 'zone_km2', 'jrc_seasonal_ha', 's1_peak_ha']});
  Export.table.toAsset({collection: table, description: 'PracE1_table_' + RUN_TAG + '_to_asset', assetId: TABLE_ASSET});
} else {
  table = ee.FeatureCollection(TABLE_ASSET);   // fails with "not found" until the _to_asset export has finished
}
print('B2: Table source and asset', TABLE_SOURCE, TABLE_ASSET);
print('B2: River × year table with floodplain metrics', table);

// ---------- B3 Explore and model ----------
// Plot biomass per km against inundation, then fit simple linear regressions (all rivers pooled, and focal system only).
// Drop records with no metric (null) first, otherwise charts and reducers fail or mislead.
var jrcOk = table.filter(ee.Filter.notNull(['jrc_seasonal_ha']));
var s1Ok = table.filter(ee.Filter.notNull(['s1_peak_ha']));
// groups(): one coloured series per River, so you can see between-river and within-river patterns.
print(ui.Chart.feature.groups(jrcOk, 'jrc_seasonal_ha', 'Biomass_km', 'River').setChartType('ScatterChart')
  .setOptions({title: 'Biomass per km vs JRC seasonal floodplain water (by river)', pointSize: 5,
               hAxis: {title: 'Seasonal water in zone (ha)'}, vAxis: {title: 'Biomass (kg/km)'}}));
// Focal river system (FOCAL_RIVERS): one series per river, by survey year.
var focalTable = table.filter(ee.Filter.inList('River', FOCAL_RIVERS));
print(ui.Chart.feature.groups(focalTable.sort('Year'), 'Year', 'Biomass_km', 'River').setChartType('ScatterChart')
  .setOptions({title: 'Focal river system: biomass per km by survey year', pointSize: 5,
               hAxis: {title: 'Survey year'}, vAxis: {title: 'Biomass (kg/km)'}}));

// regress(): least-squares fit of Biomass_km on one inundation metric, plus Pearson correlation.
// linearFit returns 'scale' (slope, kg/km per ha) and 'offset' (intercept). pearsonsCorrelation returns r and p-value.
// Read these as associations, not causes. Records from one river in different years are not independent, so the
// p-values are too small; and many combinations are tested (zones, lags, predictors), so report all of them.
function regress(fc, xName, label) {
  var fit = fc.reduceColumns(ee.Reducer.linearFit(), [xName, 'Biomass_km']);   // [x, y] column order matters
  var cor = fc.reduceColumns(ee.Reducer.pearsonsCorrelation(), [xName, 'Biomass_km']);
  print(label + ' (n = ', fc.size(), ') slope, intercept:', fit, 'Pearson r and two-sided p:', cor);
}
regress(jrcOk, 'jrc_seasonal_ha', 'B3: All rivers, JRC');
regress(s1Ok, 's1_peak_ha', 'B3: All rivers, Sentinel-1');
// Focal system: few records. Rule of thumb (not a strict cut-off): a regression on fewer than about 6 records is
// not meaningful — describe the points instead of relying on the slope and p.
var focalJrc = jrcOk.filter(ee.Filter.inList('River', FOCAL_RIVERS));
var focalS1 = s1Ok.filter(ee.Filter.inList('River', FOCAL_RIVERS));
print('B3: Focal system records: all, with JRC, with Sentinel-1', focalTable.size(), focalJrc.size(), focalS1.size());
print(ee.Algorithms.If(focalJrc.size().lt(6),
  'B3 WARNING: fewer than 6 focal records with JRC. Rule of thumb: a regression on so few records is not meaningful.',
  'B3: focal records with JRC: 6 or more (rule-of-thumb minimum for a regression).'));
print(ee.Algorithms.If(focalS1.size().lt(6),
  'B3 WARNING: fewer than 6 focal records with Sentinel-1. Rule of thumb: a regression on so few records is not meaningful.',
  'B3: focal records with Sentinel-1: 6 or more (rule-of-thumb minimum for a regression).'));
regress(focalJrc, 'jrc_seasonal_ha', 'B3: Focal system only, JRC');
regress(focalS1, 's1_peak_ha', 'B3: Focal system only, Sentinel-1');

// ---------- B4 Optical vs SAR ----------
// Compare the two inundation metrics where both exist (metric years 2016–2021). Points far from the trendline show disagreement.
var both = table.filter(ee.Filter.notNull(['jrc_seasonal_ha', 's1_peak_ha']));
print(ui.Chart.feature.byFeature(both, 'jrc_seasonal_ha', 's1_peak_ha').setChartType('ScatterChart')
  .setOptions({title: 'JRC seasonal water vs Sentinel-1 peak inundation (2016–2021)', pointSize: 5, trendlines: {0: {}},
               hAxis: {title: 'JRC (ha)'}, vAxis: {title: 'Sentinel-1 (ha)'}}));

// Q: Why is Sentinel-1 needed in the wet season? Why VH, one pass, a boxcar filter, and a ratio rather than a difference?
// Q: Why is Biomass_km a better response than Total_biomass?
// Q: Is the relationship the same between rivers (pooled) and within your focal system over time? Why might they differ?
// Q: Liverpool/Tomkinson and Blyth/Cadell share a zone. What does that do to the independence of the records?
// Q: Why might JRC (optical) and Sentinel-1 (SAR) disagree in the wet season?
// Hint: think about cloud cover, water under vegetation canopy, and wind-roughened water surfaces.
// EXT (P3): Fit river fixed effects and river random intercepts on the exported table (Python/R). How does the slope change?
// EXT (P4): Set LAG_YEARS to 1 and 2. Which lag fits best, and is it plausible?
// EXT (P1): Set ZONE_TYPE to 'polygons' and 'buffer'; quantify coefficient sensitivity.
// EXT: Express inundation as a share of zone area (ha / zone_km2) and compare. Which is defensible, and why (MAUP)?
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [← Prac 09](prac09-species-distribution-modelling-gouldian-finch.md) · [Extension E2 →](pracE2-urban-sprawl-detection-with-sentinel-1.md)
