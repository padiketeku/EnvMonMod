# Alternative environments: Python, R and QGIS (optional)

The **Google Earth Engine Code Editor is the main environment** for ENV306/506. All teaching, demonstrations and Code Editor scripts ([`../scripts`](../scripts)) use it, and it is the default environment for assessment work. These alternatives give students options and let them combine Earth Engine with each language's statistics and GIS tools.

| Environment | Folder | Earth Engine access | What it adds | Best for |
| --- | --- | --- | --- | --- |
| **Python** | [`python/`](python) | `earthengine-api` + `geemap` (Jupyter / VS Code, `# %%` cells) | scikit-learn, statsmodels, scikit-image (Otsu), pymannkendall, GeoPandas | Data science careers; local ML and statistics |
| **R** | [`r/`](r) | `rgee` | ggplot2, sf, ranger, pROC, trend, landscapemetrics | Ecology and statistics students |
| **QGIS** | [`qgis/`](qgis) | Google Earth Engine plugin (Python console) + exported GeoTIFFs | Georeferencer, GRASS/SAGA tools (i.pca, i.tasscap, r.li), dzetsaka/SCP classification, Print Layout | Desktop GIS workflows; cartography |

Each Python and R file covers the **core activities** of one prac and mirrors the Code Editor logic. The Code Editor scripts remain the complete reference, including the extension (`// EXT:`) tasks.

## SAR units

Sentinel-1 (and ALOS PALSAR-2) backscatter is used as **linear σ⁰ for every computation and statistic** (composites, filters, ratios, CV, regression predictors, areas); dB is used only for display. `nt_common.py` / `nt_common.R` provide `to_linear`, `to_db` and `db_to_lin`, and `s1_grd()` loads `COPERNICUS/S1_GRD_FLOAT`, which is already linear σ⁰. In QGIS, export linear rasters and style them with a `10 * log10()` expression (Raster calculator) for viewing only.

## Setup

**Python**

```bash
pip install earthengine-api geemap pandas matplotlib scikit-learn statsmodels scikit-image pymannkendall geopandas
earthengine authenticate
```

Then, in each notebook or script: `import nt_common as nt; nt.init("YOUR-CLOUD-PROJECT")` (keep `nt_common.py` in the same folder).

**R**

```r
install.packages(c("rgee", "sf", "dplyr", "tidyr", "ggplot2", "ranger", "pROC", "trend", "class"))
rgee::ee_install()                       # creates the Python environment rgee needs (once)
source("nt_common.R"); nt_init("YOUR-CLOUD-PROJECT")
```

rgee depends on a working Python environment. If installation fails on a lab machine, use the Code Editor or the Python pathway instead.

**QGIS:** see [qgis/README.md](qgis/README.md).

## File map

| Prac | Python | R | QGIS |
| --- | --- | --- | --- |
| 01 | `prac01_basics_image_processing_vegetation.py` | `prac01_basics_image_processing_vegetation.R` | Georeferencer, i.pca, i.tasscap |
| 02 | `prac02_05_trends_seasonality_change.py` (Sen/MK, harmonics) | `prac02_05_trends_seasonality_change.R` | r.series |
| 03 | `prac03_climate_hydrology_drought.py` (rainfall, VCI/TCI/VHI, LST; MODIS ET is Code Editor only) | `prac03_climate_hydrology_drought.R` | Zonal statistics, Temporal Controller |
| 04 | `prac04_landcover_landscape_metrics.py` (the area-adjusted accuracy, `prac04c`, is Code Editor only: it uses an interactive labelling panel) | `prac04_landcover_landscape_metrics.R` | dzetsaka/SCP, r.li |
| 05 | `prac02_05_trends_seasonality_change.py` (LandTrendr disturbance); the transition matrix and the LandTrendr regrowth table are Code Editor only | `prac02_05_trends_seasonality_change.R` | Raster calculator, cross-tabulation |
| 06 | `prac06_land_clearing.py` | `prac06_land_clearing.R` | Polygonize, overlay |
| 07 | `prac07_fire_regime.py` (MCD64A1; the FireCCI51 comparison is Code Editor only) | `prac07_fire_regime.R` | Reclassify, zonal histogram |
| 08 | `prac08_water_floods_mangroves.py` (floods, surface water and mangroves) and `prac08_lidar_gedi_canopy.py` (lidar and fusion) | `prac08_water_floods_mangroves.R` and `prac08_lidar_gedi_canopy.R` | Flood map layout; sample raster values |
| 09 | `prac09_species_distribution_model.py` | `prac09_species_distribution_model.R` | Point cleaning, mapping |
| E1 | `pracE1_crocodile_biomass.py` | `pracE1_crocodile_biomass.R` | Convex hull, join, DataPlotly |
| E2 | `pracE2_urban_sprawl_sentinel1.py` | `pracE2_urban_sprawl_sentinel1.R` | Overlap analysis (LEI) |
| E3 | `pracE3_alphaearth_foundation_model.py` | `pracE3_alphaearth_foundation_model.R` | k-means for grids |

## Assessment evidence with alternative environments

You may do your analysis for AT1–AT4 in Python, R or QGIS. Your evidence must remain **re-runnable**:

- **Your tile and years:** the Python and R files run on the teaching examples. To use your own allocation, call the helper in `nt_common`, which reproduces the Code Editor's MY ALLOCATION block exactly (same lists, same multipliers, same 20 km grid):
  - Python: `A = nt.my_allocation(123456)` (your digits), then `aoi = A["tile"]`; `A["tile_id"].getInfo()` must equal the TILE_ID `prac00` printed. Years and settings are plain values: `A["focus_year"]`, `A["change_year_a"]`, `A["change_year_b"]`, `A["clearing_start"]`, `A["fire_start"]`, `A["croc_river"]`, `A["urban_site"]`, `A["urban_pair"]`, `A["species"]`, `A["alpha_pair"]`.
  - R: `A <- my_allocation(123456)`, then `aoi <- A$tile`; `A$tile_id$getInfo()` must equal your TILE_ID. The same names as Python, with `$`.
  - Then replace the script's area (`aoi`) and set the years where the script says `<-- edit` or names your allocation. If the TILE_ID does not match `prac00`, use the Code Editor results (the Python year picks were tested against the Code Editor block for 400 student numbers; the R helper and the server-side tile have not been run).
- **Python/R:** submit the notebook or script, with outputs, and its Git history or dated versions. Be ready to open and explain it in your AT4 oral. Markers may re-run the code with their own Earth Engine credentials.
- **QGIS:** submit the Earth Engine export script, and the Processing History or graphical model.
- The **presentation and oral tasks** (AT2 and AT4) are the same for everyone, whichever environment you use. In AT4 you open your saved code and explain one step, so bring the notebook or script you actually used.
