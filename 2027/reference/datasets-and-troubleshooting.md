[Home](../README.md)

# Datasets, troubleshooting and repository layout

## Datasets used

| Family | Theme | GEE ID | Resolution / period | Pracs |
| --- | --- | --- | --- | --- |
| Optical | Landsat 5/7/8/9 SR and ST | `LANDSAT/LT05`, `LE07`, `LC08`, `LC09/C02/T1_L2` | 30 m; 1984–present | 00–03, 05, 06, 08 |
| Optical | Sentinel-2 SR + Cloud Score+ | `COPERNICUS/S2_SR_HARMONIZED`, `GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED` | 10–20 m; 2017–present (the catalogue warns that 2017–2018 surface reflectance is not yet global; a staff test found 6–37 scenes per pixel over the Daly catchment in May–Sep 2018; always print scene counts) | 00, 01, 04, 06–08, E3 |
| Optical | MODIS VI, LST, ET, tree cover, burned area | `MODIS/061/MOD13Q1`, `MOD13A3`, `MOD11A2`, `MOD16A2GF` (gap-filled ET, 2000–2025; the non-gap-filled `MOD16A2` in Earth Engine starts only in 2021), `MOD44B`, `MCD64A1` | 250 m – 1 km | 01–03, 07, 09 |
| Optical | ESA FireCCI51 burned area | `ESA/CCI/FireCCI/5_1` | 250 m; 2001 – Dec 2020 (fire windows therefore end by 2020) | 07 (AT4) |
| SAR | Sentinel-1 GRD (C-band), linear σ⁰ | `COPERNICUS/S1_GRD_FLOAT` | 10 m; 2014–present | 08, E1, E2 |
| SAR | ALOS PALSAR-2 yearly mosaic (L-band) | `JAXA/ALOS/PALSAR/YEARLY/SAR_EPOCH` | 25 m; yearly 2015–2024 (Prac 08 uses 2021) | 08 |
| Lidar | GEDI L2A, L4A (monthly), L4B (gridded) | `LARSE/GEDI/GEDI02_A_002_MONTHLY`, `LARSE/GEDI/GEDI04_A_002_MONTHLY`, `LARSE/GEDI/GEDI04_B_002` | 25 m footprints; 1 km; 2019– | 08 |
| Foundation model | AlphaEarth satellite embeddings | `GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL` | 10 m; 2017–2024 | E3 |
| Land cover | ESA WorldCover; Dynamic World | `ESA/WorldCover/v200`; `GOOGLE/DYNAMICWORLD/V1` | 10 m; WorldCover 2021, Dynamic World 2015–present | 00, 04–06, 08, E2, E3 |
| Forest change | Hansen GFC | `UMD/hansen/global_forest_change_2024_v1_12` (check for newer) | 30 m; 2000–2024 | 06 |
| Built-up | GHSL built surface | `JRC/GHSL/P2023A/GHS_BUILT_S` | 100 m | E2 |
| Water and mangroves | JRC Global Surface Water; Giri 2000 mangroves | `JRC/GSW1_4/GlobalSurfaceWater`, `YearlyHistory`; `LANDSAT/MANGROVE_FORESTS` | 30 m; JRC 1984–2021, Giri c. 2000 | 00, 08, 09, E1, E2 |
| Climate | CHIRPS; TerraClimate; WorldClim | `UCSB-CHG/CHIRPS/PENTAD`; `IDAHO_EPSCOR/TERRACLIMATE`; `WORLDCLIM/V1/BIO` | 0.05°; \~4 km; 1 km | 02 (ENV506 challenge B), 03, 09 |
| Terrain and hydrology | NASADEM; HydroSHEDS and HydroATLAS basins; MERIT Hydro; DEM-H (Extension E1) | `NASA/NASADEM_HGT/001`; `WWF/HydroSHEDS/v1/Basins/hybas_5`, `WWF/HydroATLAS/v1/Basins/level05` (the Daly catchment for every tile); `MERIT/Hydro/v1_0_1`; `AU/GA/DEM_1SEC/v10/DEM-H` | 30–90 m; basins are vectors | Many |
| Learnline (restricted) | Crocodile survey data; river floodplain shapefiles | `croc-biomass-data.csv`; `flooded_areas_shapefiles.zip` | Table; vector | E1 |
| Uploaded by students | Gouldian finch occurrences | [Atlas of Living Australia](https://www.ala.org.au) | Points | 09 |

## Troubleshooting in the Code Editor

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `Computation timed out` / `User memory limit exceeded` | Too many pixels in `reduceRegion` or a chart | Coarser `scale`, `tileScale: 4`, smaller area (`USE_MY_TILE = true`), or `Export` (Extension E1: run the `PracE1_table_..._to_asset` export once, then set `TABLE_SOURCE = 'asset'`) |
| Blank or black layer | Data not scaled or wrong visualisation range | Apply scale factors; check with the Inspector; set `min` / `max` |
| Collection `size` is 0 | Wrong dates, bounds or property | `print(collection.size())` after each filter |
| Chart has no time axis | `system:time_start` lost in `map()` | `.copyProperties(img, ['system:time_start'])` |
| Cloud and smoke in Top End imagery | Wet-season or burning-season dates | Dry-season windows, Cloud Score+ ≥ 0.6, or SAR |
| SAR noisy or inconsistent | Speckle; mixed orbits | Boxcar or focal median; filter to one pass or relative orbit |
| GEDI layer mostly empty | Sparse footprints; strict filter | Zoom in; widen dates; check `sensitivity` |
| `Asset not found` | Wrong path or not shared | Copy the path from the Assets tab; share with markers only |
| ⚠ `STUDENT_NUMBER is still the example (123456)` | You have not edited the `MY ALLOCATION` block | Change `STUDENT_NUMBER` to your own number (the same as in `prac00`) and Run again |
| Results are for the teaching area, not your tile | `USE_MY_TILE` is still `false` | Set `var USE_MY_TILE = true;` and Run; check the `Running on` line |
| `Collection query aborted after accumulating over 5000 elements` | A chart or `print` given more than 5,000 features or images | Print `.size()` instead, chart a smaller area or shorter period, or export the table |
| Shapefile upload fails or only one river appears | Earth Engine takes one shapefile per upload | Unzip on your computer; upload each shapefile separately with its `.shp`, `.shx`, `.dbf`, `.prj` (and `.cpg`) files |
| CSV upload gives points in the wrong place or none | Coordinate columns not recognised | In the upload's **Advanced options**, set the X column to the longitude column and the Y column to the latitude column |
| Script runs but shows nothing new (Prac 08 lidar script `prac08b`, Prac 09) | Later sections are switched off by a mute marker, a line holding only `/*` | Delete the next `/*` marker line (one at a time, from the top; never the final `/* */` line), then Run. The prac page lists what each marker switches on |
| `prac04c`: `MY_REF_LABELS has … labels but the sample has … points` | Labels pasted from another sample, or the sample was exported again | Use the labels made for the sample in `SAMPLE_ASSET`; if you re-exported the sample, label the new one |
| `prac04c`: the labelling panel does not appear | `SAMPLE_ASSET` is empty, or its task has not finished | Run the `Prac04c_sample_…_mytile` task, wait until it is blue, paste the asset ID into `SAMPLE_ASSET` and Run |
| Export task fails or runs for hours | Large area or fine scale | Use your tile, a coarser `scale`, or export to an asset first and load it |

## Earth Engine compute quota (free projects)

Since 27 April 2026, every non-commercial Earth Engine Cloud project has a **monthly compute quota**, measured in EECU-hours (Earth Engine compute units). The free Community tier is **150 EECU-hours per month per project**. The quota covers both interactive work (clicking **Run**) and exports, and it **resets at the start of each calendar month** (midnight US Pacific time). If you use it all, Earth Engine still works, in a *restricted mode*: your scripts and exports still run, but more slowly. Source: [Earth Engine noncommercial tiers](https://developers.google.com/earth-engine/guides/noncommercial_tiers).

In the 2026 intensive many students reached the quota near the end, because two weeks of heavy work fell in one month. In the 2027 semester the work spreads over four months (July to October), so the quota resets three times during the unit. To make it last:

- **Run the teaching example once, then switch to your tile** (`USE_MY_TILE = true`). A 20 km tile is far smaller than most teaching areas.
- **Do not click Run after every small edit.** Make the changes you need, then run once.
- **Turn off map layers you are not looking at.** Visible layers are computed for every new view as you pan or zoom.
- **Export large results instead of printing or charting them**, and then load the exported asset (Extension E1 does this).
- **Optional sections cost compute too.** Leave optional switches (for example `RUN_PCA` in Prac 01b) and muted sections off unless you need them.
- If your scripts become very slow, check whether you are in restricted mode before changing your code: the Code Editor shows a quota message, and your project's usage is in the Google Cloud console. Tell your tutor if it affects assessment work.

Exploring beyond the pracs is encouraged; just plan heavy runs early in a month rather than in the days before a deadline.

## Core texts

- Turner, M. G., & Gardner, R. H. (2015). *Landscape ecology in theory and practice* (2nd ed.). Springer. https://doi.org/10.1007/978-1-4939-2794-4
- Cardille, J. A., et al. (Eds.). (2024). *Cloud-based remote sensing with Google Earth Engine*. Springer (open access). https://doi.org/10.1007/978-3-031-26588-4
- Richards, J. A. (2022). *Remote sensing digital image analysis* (6th ed.). Springer. https://doi.org/10.1007/978-3-030-82327-6
- Flores-Anderson, A. I., et al. (Eds.). (2019). *The SAR handbook*. NASA SERVIR. https://doi.org/10.25966/nr2c-s697
- Lodge, J. M., Howard, S., Bearman, M., Dawson, P., & Associates. (2023). *Assessment reform for the age of artificial intelligence*. TEQSA. https://www.teqsa.gov.au/sites/default/files/2023-09/assessment-reform-age-artificial-intelligence-discussion-paper.pdf

Prac-specific readings appear in section 5 of each prac, and together in [reference/reading-list.md](../reference/reading-list.md).

## GitHub repository layout (`EnvMonMod/2027/`)

| Path | Contents |
| --- | --- |
| `README.md` | Unit overview, ULOs, the learning sequence, prac index, Code Editor setup |
| `env306/`, `env506/` | The student versions: ENV306 (Pracs 01–09, the ENV306 assessment) and ENV506 (Pracs 01–09, Extensions E1–E3, ENV506 challenge code and the ENV506 assessment). Generated from the master pages below by `tools/levels/build_levels.py`; do not edit them directly |
| `schedule-2027.md` | The 2027 timetable (Semester 2: classes in Weeks 1–11, 21 Jul – 6 Oct; AT4 orals on 13 and 20 Oct) and assessment dates |
| `weeks/README.md`, `weeks/week01.md` – `week12.md` | The weekly guide: what to read, the lecture, the laboratory activities, what is due and a checklist for each week |
| `pracs/prac01-…md` – `pracE3-…md` | One page per prac: concept notes, activities, challenge questions, assessment link, reading |
| `scripts/prac00_…js` – `pracE3_…js` | Code Editor scripts (the main environment), including the personal tile allocator (`prac00`) |
| `alternatives/python/`, `alternatives/r/`, `alternatives/qgis/` | Optional Python (earthengine-api + geemap), R (rgee) and QGIS versions |
| `assessments/README.md` | The 2027 ENV506 assessment: four tasks, AT1–AT4, with rubrics (master copy; the ENV306 version in `env306/` is made from it with `tools/levels/assessment_306.py`) |
| `reference/` | Reading list; article review notes; datasets and troubleshooting |
| `tools/` | Staff tools: allocation and page sync, site and Ultra package builders, the ENV306/ENV506 builders (`tools/levels/`), staff test checklist |

Restricted data (crocodile survey CSV, floodplain shapefiles) are distributed via Learnline only and are never committed to the repository.
