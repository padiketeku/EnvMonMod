# Staff test-run checklist (Code Editor) — fix-self-learning changes

None of the script changes on this branch has been run in Earth Engine (this includes the December 2026 corrections: end-exclusive date windows in every script, the Prac 08b Daly Waters point, the Prac 08c cloud threshold and the E3 similarity rescaling) and the 30 December 2026 methods changes (Prac 08b 5 km spatial-block split, per-image speckle smoothing in Prac 08a and Extension E1, one relative orbit in E1, the Prac 08d map-agreement section and the Prac 09 random background sample). Static checks only were possible:
`node --check` on every script (and on `prac08b` and `prac09` with each mute marker removed), a stand-in (mock) `ee` run of
every script with `USE_MY_TILE` false and true, `tools/sync_allocation.py --check`, `tools/sync_pages.py --check`,
and a check that every name quoted on the pages exists in the scripts. Run each item below once before students do.

Use a real student number (not 123456) in `STUDENT_NUMBER`, and note it with the results. For every script, run
first with `USE_MY_TILE = false`, then `true`. "Pass" means: no red error in the Console, and the stated condition holds.

- [ ] ENV306 (since 30 Dec 2026 on the shared Pracs 01–09): run `env306/scripts/prac00_my_study_tile.js` and the master `scripts/prac00_my_study_tile.js` with the same student number and confirm the tile, years, clearing period, fire window and species are identical (the ENV306 copy only drops the Extension E1–E3 settings). Open two ENV306 prac pages and the ENV306 assessment page on the site and confirm they show no ENV506 challenge code, extension questions or E1–E3 links.

- [ ] Code Editor repositories: `ENV306_2027` holds the 22 scripts of `env306/scripts` and `ENV506_2027` the 25 of `env506/scripts`, each shared only with its unit's students (steps in `tools/levels/README.md`); open one ENV306 script from the repository as a student and confirm there is no ENV506 challenge block in it.

## All scripts
- [ ] The Console prints `MY ALLOCATION — student <n> tile DALY-xxx`, and the tile ID is the same as `prac00` prints for that number.
- [ ] With `STUDENT_NUMBER = 123456` the ⚠ warning line prints.

## Prac 01
- [ ] `prac00` section 4b (tile profile), for several student numbers incl. a floodplain tile and one near the Daly mouth: `Tile profile 1` table prints with `percent` adding to about 100 and `area_ha` to about 40,000; the chart draws; `Tile profile 2`–`4` print numbers (0 is fine for water or mangroves); the two `Tile profile:` layers draw with the WorldCover colours. Note how long the run takes (the 10 m grouped sum is the slowest part).
- [ ] `prac01b`: layers `D: Sobel edges` and `D: Canny edges` draw.
- [ ] `prac01c`: `Sentinel-2 images used in the EVI chart …` is below 5000 and the chart draws; with `true`, three charts gain `My tile centre`, and the point sits inside `My tile outline`.

## Prac 02–03
- [ ] `prac02a` (true): `Size of AREA (km²)` ≈ 400. Also run with both ENV506 blocks uncommented (whole-NT run finishes?).
- [ ] `prac02b`: `Mean regression RMSE over AREA (NDVI units, 90 m), HARMONICS = 1` prints a number (no time-out) on the teaching area; clicking the map draws an observed-vs-fit chart.
- [ ] `prac03a` (true): `Target wet season (Oct–Apr)` = (MY_FOCUS_YEAR−1)/MY_FOCUS_YEAR; `Target season, mean over AREA …` prints four values.
- [ ] `prac03b`: teaching-example SPI-3 map looks as before; set `TEACHING_MONTH = 12` and check SPA3/SPA12 run; with a student whose MY_FOCUS_YEAR = 2024, note `TerraClimate PDSI images for TARGET month` (0 = Oct 2024 not yet in EE).
- [ ] `prac03c`: Part B charts show 2003–2024 (MOD16A2GF); `B: mean over AREA — ESI (Sep–Oct) and annual ET (mm), 2023` prints; ENV506-A runs with true.

## Prac 04–05
- [ ] `prac04a` (true): `Study area (ha)` ≈ 40,000; `Total mapped area (ha), RF` close to it; run task `Prac04a_RF_landcover_asset_mytile`.
- [ ] `prac04a`: draw FeatureCollections `tree` and `water` (property `class`), set `USE_MY_POLYGONS = true`: `Training labels from` says polygons; all four accuracy blocks print 7 × 7 matrices.
- [ ] Code Editor UI labels used on the Prac 04 and Extension E3 pages still match: Geometry Imports, + new layer, gear icon, Import as FeatureCollection, + Property, Draw a shape.
- [ ] `prac04c` (new, 30 Dec 2026), with the `prac04_landcover_mytile` asset: `1: Mapped area` sums ≈ 40,000 ha; `3: Points per map class` = 20 per class; task `Prac04c_sample_landcover_mytile` completes; with `SAMPLE_ASSET` set, the labelling panel opens, the cyan square is one 10 m pixel centred on the point, the buttons, `← Back` and `Print my labels` work, and a pasted partial label line resumes at the first unlabelled point. Label a full sample and check the results tables print and the estimated areas add up to the mapped total. Then repeat once with `MAP_SOURCE = 'change'` (asset from the new `prac05a` task `Prac05a_change_asset_mytile`; 30 m square) and `'clearing'` (asset `Prac06_clearing_patches_mytile`). Time the labelling for one student: the pages say about 1 hour (land cover) and 40 minutes (change, clearing). The estimator itself reproduces the worked example of Olofsson et al. (2014) exactly (tested offline).
- [ ] `prac04b` (defaults): both metric dictionaries include `mean_Shannon_H` (0–1.95), no time-out; then `LC_SOURCE = 'my_prac04_map'` with the asset from the step above.
- [ ] `prac04a` (true + `USE_MY_POLYGONS = true`): task `Prac04a_my_polygons_asset` appears; run it; the asset `prac04_my_polygons` has one feature per polygon with `class` 0–6.
- [ ] `prac05a` with `USE_MY_TRAINING = true` and that asset's Table ID: `Training data from` names the asset; polygons-per-class line matches; points per class > 0 for every drawn class; 7 × 7 hold-out matrix prints. With the placeholder ID still containing YOUR_PROJECT: the ⚠ line prints and WorldCover is used.
- [ ] `prac05a` (default): training points per class ≤ 300; purity filter does not time out; matrix 7 × 7; table draws; `Column total` row_total ≈ classified area ≈ tile area; persistence + gross change = 100; CSV has 9 columns in order.
- [ ] `prac05b` regrowth (both settings): layers `LandTrendr: regrowth onset year (change period)` and `… regrowth magnitude` draw; the table `LandTrendr disturbance and regrowth by year (ha), change period` has 5 rows, totals ≤ study area; spot-check a few regrowth pixels with the probe chart (set MY_PROBE) to confirm a rising fitted segment; CSV task `Prac05b_disturbance_regrowth_…` completes. END is now 2025: confirm the 2025 dry-season composite has images.
- [ ] `prac05b` (true): `Change period` = the student's clearing period; `Bi-temporal years` = the change-detection years in `prac05a`; probe chart draws; the 6-band export (`.toFloat()`) completes; run `Prac05b_CCDC_asset_mytile`, then set `CCDC_ASSET` and check the CCDC layers draw.

- [ ] Landsat cloud mask: `prac03c`, `prac05a`, `prac05b`, `prac06` and `prac08d` now mask QA_PIXEL bits 1 (dilated cloud), 3 (cloud) and 4 (shadow), as `prac01a`, `prac02b` and the Python/R helpers already did (`prac05a` used bits 0–4; the others bits 3–4). Areas and scene counts can differ slightly from 2026; check each teaching example still draws its composites.

## Prac 06–08 (Prac 08: `prac08a`–`b` in class; `prac08c`–`d` teaching examples and own-tile runs in the students' own time)
- [ ] `prac06`: Hansen v1.12 (`global_forest_change_2024_v1_12`) loads; teaching example loss years 2001–2024. With true, test one student with MY_CLEARING_START 2019 and one with 2020: Hansen years = START…START+4; composites START−1…START+5 (2025 composite must have scenes); every scene count > 0; `Study area (ha)` ≈ 40,000; the two `B: Share (%)` lines add to 100; `B: 10 largest patches` lon ≈ 130–133, lat ≈ −13 to −16. With false: note whether patch statistics time out.
- [ ] `prac07a` (true): fire year 2019 or 2020; `Pre / post check` OK; `4b: Sentinel-2 scenes per window` prints 4 counts; if any is 0, agreement/kappa prints the "not computed" message, not an error.
- [ ] `prac07b` (true): `Years analysed` = MY_FIRE_START … +9 (ends 2019/2020); fire-regime summary percentages 0–100; FireCCI chart ends at END.
- [ ] `prac08c`: `JRC no-data area per year (km²)` has one bar per year 1984–2021.
- [ ] `prac08c`: with Cloud Score+ now at `cs_cdf` ≥ 0.6 (was 0.5), `Open water km², late wet vs late dry 2024` prints two non-empty areas and the layers `Water (MNDWI>0) 1 Mar–14 Apr 2024` and `… 15 Sep–31 Oct 2024` draw (the late-wet window can be cloudy: note any empty result).
- [ ] `prac08a`: the Sentinel-1 collection now also requires a VH band (both VV and VH are selected); confirm the teaching example still finds before and flood-period scenes, and that the VV time-series chart runs Oct 2022 – Jun 2023 (end date now 1 Jul 2023, exclusive).
- [ ] `prac08c` (true), several tiles incl. one on the Daly floodplain and one near the mouth: the three `1b:` tile-check lines print (WorldCover groups, JRC water ha, Giri mangrove ha) and the export `Prac08c_JRC_water_area_mytile` runs. Tabulate the tile check for all tiles of the cohort and confirm every student's tile permits at least one AT4 option.
- [ ] `prac08d` (true): on a tile without mangroves, `Mangrove area 2000 (Giri), ha` is 0 and `Mangrove status` prints the "does not suit" message without an error; on a coastal tile (if any), the dieback lines print and the export uses EPSG:3577.
- [ ] `prac08a`: each image is now smoothed (50 m focal mean) before the mean (before) and minimum (after); confirm `Flooded area (km²)` for the teaching example is plausible against `VV flood period (dB)` and has no speckle-like scatter of single flood pixels.
- [ ] `prac08d` (false): the three `Map agreement (ha)` lines print and `mapped by both maps` + `Giri 2000 only` is within a few percent of `Mangrove area 2000 (Giri), ha`; the layer `Map agreement (both / Giri only / WorldCover only)` draws.
- [ ] `prac08a` (true): for MY_CLEARING_START 2019, dates 2022-09-01/2022-11-01 and 2023-02-01/2023-04-01 (for 2020, one year later); both image counts ≥ 1; pulse chart not empty. With false: one-orbit pulse chart still shows the Feb–Mar 2023 dip.
- [ ] `prac08b` (marker 1 deleted): the Daly Waters transect site (now 133.37 E, 16.25 S) returns footprints in `A: GEDI rh98 by site`.
- [ ] `prac08b`: delete all 9 markers; 16 band names; `GEDI footprints with predictors: train / test (5 km blocks)` prints, with test about 20–40 % of the total; six `…: RMSE (m), R²` lines (five on 5 km blocks, then `Optical + SAR + terrain, RANDOM split (optimistic, comparison only)`, which should show the lower RMSE); residual layer and histogram; section 6 table renders and `n_footprints` sum ≈ the total line. With true: train/test counts > 0 (a tile holds only about 16 blocks of 5 km, so check the test set is not empty).

## Extensions E1 and E2 (E1 needs the Learnline files uploaded as assets; keep them private)
- [ ] `pracE1` defaults: `A: Sentinel-1 scenes in one relative orbit (baseline, wet season) — both must be above 0` both > 0 (the orbit is the mode of the wet-season images; note it); `B2: Year data type` not String; `B2: Croc records (expect 46)` = 46; task `PracE1_table_hull_lag0_example_to_asset` completes; then `TABLE_SOURCE = 'asset'` and B3/B4 print.
- [ ] `pracE1` with `ZONE_TYPE = 'polygons'` and `'buffer'`: B1 completes without time-out.
- [ ] `pracE1` with a Liverpool or Blyth allocation (true): `Focal river system` lists 2 rivers; focal B3 lines print.
- [ ] `pracE2` (true), ideally for several pairs incl. 2016/2025 and Alice Springs/Nhulunbuy: `E2.1: dry-season scenes …` both > 0; `Descending S1 scenes per year` has no zeros; `Overall agreement (%)` = (code 0 + code 3) ÷ total × 100; the site rectangle covers the town.

## Prac 09 (assessed in AT4) and Extension E3
- [ ] `prac09` with a finch asset uploaded with X/Y set: `2: Status` starts with OK; fold `n_test_presences` sum = thinned presences; `5b:` lines print; each `MAXENT_FEATURES` value runs; `BACKGROUND = 'targetGroup'` works; `DROP_PREDICTORS` gives 10 predictors; `3: Background points (random)` is at most 5,000 and spread across the modelling region (not clustered in one corner).
- [ ] `prac09` with an asset uploaded WITHOUT X/Y: `2: Status` shows the re-upload message rather than an error.
- [ ] `prac09` with `USE_MY_SPECIES = true` for each of the six assigned species (ALA downloads as in Activity 9.1): `3: Thinned presences` ≥ 30 and `5b: Number of 1 km pixels with a suitability value in AREA` ≈ 400 for several Daly tiles; if a species falls below 30, change the species list in `prac00` and `tools/allocation_block.js` before Week 1, or note that affected students use the Gouldian finch.
- [ ] `pracE3`: with the reference vector now rescaled to unit length, `4: Similarity to reference point` is ≤ 1 everywhere and close to 1 at the reference point.
- [ ] `pracE3` (true): `Years` = MY_ALPHA_PAIR; Sentinel-2 scene count > 0; `5: AREA (ha)` ≈ 40,000. With two drawn point layers (`class` 0 and 3) and `USE_MY_POINTS = true`: `4b:` matrix and accuracy print; confirm a typed `class` value is stored as a number.

## Python / R alternatives (optional environments)
- [ ] Python `nt.my_allocation(n)["tile_id"].getInfo()` equals the `prac00` TILE_ID (year picks already match the Code Editor for 400 test numbers).
- [ ] R: `my_allocation(n)$tile_id$getInfo()` equals it too (R could not be run here at all).
- [ ] Python `prac08_water_floods_mangroves` (flood part) and R `prac08_lidar_gedi_canopy` run without the 5000-element error (paged table fetch).
- [ ] Python/R `pracE1` Part A prints scene counts > 0 and a Feb–Mar 2019 flooded area.
- [ ] Python `prac08_lidar_gedi_canopy`: the GroupKFold (5 km block) and the KFold (random) scores both print; R: the block CV and the out-of-bag R² both print.
