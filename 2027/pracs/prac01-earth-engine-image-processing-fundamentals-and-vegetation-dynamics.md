[Home](../README.md) · [Schedule](../schedule-2027.md) · [Prac 02 →](prac02-monitoring-vegetation-condition-trends-and-seasonality.md)

# Prac 01: Earth Engine, image processing fundamentals and vegetation dynamics

**When:** [Week 1](../weeks/week01.md) lab (Wed 21 Jul; Activities 1.1–1.2) and [Week 2](../weeks/week02.md) lab (Wed 28 Jul; Activity 1.0 (`prac00`), after the Week 2 lecture, then Activity 1.3) · **Scripts:** [`prac00_my_study_tile.js`](../scripts/prac00_my_study_tile.js), [`prac01a_gee_basics.js`](../scripts/prac01a_gee_basics.js), [`prac01b_image_processing_fundamentals.js`](../scripts/prac01b_image_processing_fundamentals.js), [`prac01c_vegetation_dynamics_ndvi_evi.js`](../scripts/prac01c_vegetation_dynamics_ndvi_evi.js) · **ULOs:** 1, 2 

> **Before you start.**
>
> 1. Set up Earth Engine and your `GEE_NT` Drive folder as in [Getting the scripts into the Code Editor](../README.md#getting-the-scripts-into-the-code-editor).
> 2. Open each script in the Code Editor: paste it from this page's [Full scripts](#full-scripts) section (or from [`scripts/`](../scripts)) into a new script.
> 3. Click **Save** (or **Save as**) into your **Owner** repository (**Scripts → Owner**, named `users/<your username>/...`): only you can edit it, and its version history helps show that the work is yours. Never edit the course (Reader) copy.
> 4. Set `STUDENT_NUMBER` in the `MY ALLOCATION` block near the top of the script (the line marked `<-- EDIT HERE`) to your digits only, the same number you use in `prac00`. The Console then prints `MY ALLOCATION — student` with your number and tile. If it prints a warning starting `⚠ STUDENT_NUMBER is still the example`, you have not changed it.

**Also available in:** Python [`prac01_basics_image_processing_vegetation.py`](../alternatives/python/prac01_basics_image_processing_vegetation.py) · R [`prac01_basics_image_processing_vegetation.R`](../alternatives/r/prac01_basics_image_processing_vegetation.R) · QGIS [recipe](../alternatives/qgis/README.md). The Code Editor remains the main environment.

**Purpose.** Get started in Earth Engine, learn the principles of image management, registration, enhancement and transformation, meet the three sensor families, and receive your personal study tile.

> **Read first (about 20 min).** Before you start, read these summary notes in the *Article review reading list and summary notes* (Learnline, and [reference/article-review-notes.md](../reference/article-review-notes.md)):
>
> - **1.1 Foody (2023)**, *Remote sensing in landscape ecology*
> - **1.3 Skidmore et al. (2021)**, *Priority list of biodiversity metrics to observe from space*
>
> **Carry these ideas into the prac:**
>
> - Remote sensing is a foundation of landscape ecology and a major source of data on landscape **pattern**; the grain (pixel size) and extent you choose should match the question (Foody).
> - Analysis-ready data and Earth Engine make analysis easy, but specialist steps such as scaling, cloud masking and registration still decide whether the data are right (Foody).
> - Satellites measure **ecosystem structure** and **ecosystem function** well; they do not measure species or genes directly (Skidmore). Keep asking what each image can and cannot tell an ecologist.

## 1. Concept notes

### 1.1 Landscape ecology in one page

Landscape ecology studies how **spatial pattern** affects **ecological process**, and how process creates pattern, across **scales** (Turner & Gardner, 2015).

| Concept | Meaning | NT example |
| --- | --- | --- |
| Pattern–process | Spatial arrangement shapes flows of organisms, water, fire and nutrients | Patchy early dry season burns break up the fuel and limit the spread of large late dry season fires |
| Scale: grain and extent | Grain is the finest unit (pixel size); extent is the total area or period studied | 10 m Sentinel-2 vs 250 m MODIS give different answers about the same savanna |
| Hierarchy | Processes at broad scales constrain finer ones | The rainfall gradient (Darwin about 1,700 mm to Alice Springs about 300 mm) constrains woody cover |
| Patch–corridor–matrix | Habitat patches, linear connectors, and the dominant background | Riparian monsoon forest corridors in a savanna matrix |
| Heterogeneity | Spatial variability of the landscape | Floodplain–woodland mosaic of the Mary River |
| Disturbance regime | Frequency, intensity, timing and extent of disturbance | Fire every 1–3 years across much of the Top End |

These concepts are relevant to management because decisions on clearing, burning, water allocation and protected areas are all spatial. Remote sensing measures pattern, and modelling links that pattern to process.

### 1.2 Three families of remote sensing data

| Family | How it works | Strengths | Limitations | In this unit |
| --- | --- | --- | --- | --- |
| **Optical** (passive) | Measures reflected sunlight in visible to shortwave-infrared bands | Spectral detail (chlorophyll, water, char); long archive (Landsat since 1972; surface reflectance from 1982) | Blocked by cloud and smoke, which is a big problem in the NT wet season | Landsat, Sentinel-2, MODIS |
| **SAR** (active microwave) | Sends microwave pulses and records the backscatter | Works day and night through cloud; sensitive to structure, roughness and moisture | Speckle; geometric distortions; harder to interpret | Sentinel-1 (C-band), ALOS PALSAR-2 (L-band) |
| **Lidar** (active laser) | Times laser pulses to measure 3-D structure | Direct canopy height and vertical profile | Sparse footprints from space; airborne surveys are costly | GEDI |

### 1.3 Image processing principles (ULO 2)

- **Image management:** storage, metadata, collections, versions and quality tiers. In GEE, an `ImageCollection` is filtered by place, date and properties such as `CLOUD_COVER` or `GEOMETRIC_RMSE_MODEL`. Landsat Collection 2 **Tier 1** scenes meet geometric tolerances; Tier 2 scenes do not.
- **Rectification:** correcting geometric distortions and fitting the image to a map projection.
  - *Orthorectification* removes terrain and sensor effects using a DEM and ground control. Landsat C2 L1TP and Sentinel-2 L2A are delivered already orthorectified.
  - *Georeferencing* assigns map coordinates.
  - *Reprojection* resamples to a new coordinate reference system (for example, GDA2020 / MGA zone 52, EPSG:7852).
- **Registration:** aligning two images to each other. Multi-sensor and multi-date analysis needs sub-pixel co-registration. GEE's `displacement()`, `displace()` and `register()` estimate and correct the offsets.
- **Enhancement:** improves *display*, not data. Examples are linear and percentile stretches, histogram equalisation, false-colour composites, density slicing, and spatial filters (low-pass, median, high-pass, edge detection). Always analyse unstretched reflectance.
- **Transformation:** re-expresses bands as new variables. Examples are band ratios and normalised differences (NDVI, NDWI, NBR), the tasseled cap (brightness, greenness, wetness) and principal components analysis (PCA).
- **Analysis and classification:** extracting information. Prac 04 covers supervised classification.

```math
\mathbf{PC} = \mathbf{E}^{\mathsf{T}}(\mathbf{x}-\bar{\mathbf{x}}) \quad\text{where the columns of } \mathbf{E} \text{ are eigenvectors of the band covariance matrix}
```

### 1.4 Earth Engine essentials

| Concept | Meaning |
| --- | --- |
| `ee.Image` / `ee.ImageCollection` | A raster with bands; a stack filtered by `filterBounds`, `filterDate` and `filter` |
| `map()` | Applies a function to every image (for example, cloud masking) |
| Reducers | Summarise over time (`median()`) or space (`reduceRegion`) |
| Scale | The pixel size the computation runs at, set by you |
| Client vs server | `ee.` objects are computed on Google's servers; `print`, `Map` and `Export` bring results back |

Scaling rules:

- Landsat C2 L2 reflectance = DN × 0.0000275 − 0.2, and surface temperature (K) = DN × 0.00341802 + 149.0.
- Sentinel-2 SR reflectance = DN / 10 000.
- MODIS NDVI = DN × 0.0001.

Cloud masking:

- Landsat: `QA_PIXEL` bits 1, 3 and 4.
- Sentinel-2: Cloud Score+ `cs_cdf` ≥ 0.6.

### 1.5 Vegetation indices and NT phenology

```math
\mathrm{NDVI}=\frac{\rho_{NIR}-\rho_{Red}}{\rho_{NIR}+\rho_{Red}} \qquad \mathrm{EVI}=2.5\,\frac{\rho_{NIR}-\rho_{Red}}{\rho_{NIR}+6\rho_{Red}-7.5\rho_{Blue}+1}
```

NDVI saturates over dense canopy and is affected by the soil background. EVI reduces both effects. In Top End savanna, the grass layer greens up with the first monsoon rains (Dec–Jan), peaks in Feb–Mar and cures through the dry season (May–Oct). The eucalypt overstorey stays largely evergreen.

### Why these methods

Every key step in this prac uses a method chosen for a reason. The table gives the reason in one line, the main alternative, and a reference you can find and cite (full details in section 5). Use the same pattern when you report results: *I used [method] because [reason for these data and this question] (Author, year); its main limitation here is [limitation].*

| Step | Method used here | Why this method | Main alternative | Reference |
|---|---|---|---|---|
| Data access and processing | Google Earth Engine: server-side processing of public archives | Runs whole Landsat/Sentinel archives without downloading them | Desktop GIS or Python on downloaded scenes | Gorelick et al. (2017) |
| Cloud masking | Landsat: QA_PIXEL cloud and shadow bits; Sentinel-2: Cloud Score+ `cs_cdf` ≥ 0.6 | Per-pixel quality flags supplied with each product; Cloud Score+ gives a continuous clear-sky score so the threshold can be tuned | Sentinel-2 QA60 or SCL masks (often miss thin cloud and shadow) | Crawford et al. (2023); Pasquarella et al. (2023) |
| Compositing | Per-pixel median of all clear images in a window | Robust to leftover cloud, shadow and single odd dates | Medoid or greenest-pixel composites | Flood (2013) |
| Vegetation index | NDVI and EVI | NDVI is the long-standing greenness index; EVI saturates less in dense canopy and reduces soil and atmosphere effects | SAVI, NIRv | Tucker (1979); Huete et al. (2002) |
| Band reduction | Principal component analysis (eigen-decomposition of the band covariance) | Packs correlated bands into a few uncorrelated components | Pick bands by hand; tasseled cap | Byrne et al. (1980); Richards (2022) |
| Edge detection | Laplacian, Sobel and Canny edge detectors | Compares simple gradient filters with Canny, which adds smoothing and gives thin, connected edges | Digitising boundaries by hand | Canny (1986); Richards (2022) |

**Your turn:** in your results log, write that one-sentence justification, with a reference, for each method you use in an assessment. Assessors look for it.

## 2. Practical activities

Keep a **results log** (a document or spreadsheet) open while you work. Every "Record" step says what to copy into it.

**Activity 1.0 – Your study tile (`prac00`). Do this in the Week 2 lab, after the Week 2 lecture.** It comes first on this page because Activity 1.3 step 5 and every later prac use the tile it gives you; Activities 1.1–1.3 steps 1–4 do not need it.

1. Open [`prac00_my_study_tile.js`](../scripts/prac00_my_study_tile.js), save it in your Owner repository, set `STUDENT_NUMBER` (section 0, the line marked `<-- EDIT HERE`) and click **Run**.
2. Read the Console. Record in your results log: `Your TILE_ID (label every figure with it and your student ID)`, `Change-detection years (Prac 05): YEAR_A, YEAR_B`, `Focus year (Pracs 02–03)`, `Clearing period (Prac 06)`, `Fire window (Prac 07)`, `Species (Prac 09, AT4)` (your species for Prac 09 and AT4 option (e)), and the three lines for the Extension E1–E3 settings (`AlphaEarth years (Extension E3)`, `Focal river system (Extension E1)`, `Urban site and years (Extension E2)`).
3. On the map, find the red layer `'MY TILE'` inside the blue `'Daly catchment (HydroATLAS level 5)'` outline.
4. **Your tile profile: what covers the ground (section 4b of `prac00`).** Tiles differ: most of the Daly is savanna woodland, but some tiles hold floodplain, rivers, cropland or towns, and a few reach the coast. Record this profile in your results log; you will use it all semester.
   - Read `Tile profile 1: land cover in your tile, ESA WorldCover 2021 (…)` (a table of `class_name`, `area_ha` and `percent`, largest first) and the chart `Your tile: % of area by WorldCover class (2021)`. Record every class above 1 %.
   - Record `Tile profile 2: dominant surface type (largest class)`, `Tile profile 3: area where water was seen at least once, 1984–2021 (ha, JRC)` and `Tile profile 4: mangrove area c. 2000 (ha, Giri)`.
   - Turn on `Tile profile: WorldCover 2021 land cover` and `Tile profile: water seen 1984–2021 (JRC)`, and compare them with the satellite basemap (`HYBRID`). Use the **Inspector** to click five places (for example woodland, open grass, a river, a cleared paddock or a road) and note whether WorldCover's class looks right. WorldCover is another map, not ground truth: in NT savanna the tree, shrub and grass classes often blur, so say where you think it is wrong.
   - In two or three sentences in your results log, describe your tile: the dominant surface type, the other main types and where they are (for example "riparian forest along the river in the north-east"), water features, and land use (roads, clearing, cropland, towns). This is the start of the study-area section of **AT1** (Introduction and study area).
   - Note which surfaces your tile **lacks** too (for example no floodplain, no mangroves). Later pracs use radar, lidar, surface-water and mangrove methods, and part 4 of your AT4 oral uses the one option your tile permits; your profile shows which are likely (the Prac 08 tile check confirms it).
   - Check: the `percent` values add up to about 100, and `area_ha` adds up to about 40,000 ha (a 20 km tile).
5. **Data coverage (section 5 of `prac00`).** In the Layers list turn on `'S2 orbit 131 tiles'` (orange), `'S2 orbit 31 tiles'` (purple) and `'L8 tiles'` (yellow). Record whether your red tile lies where two Sentinel-2 (or two Landsat) tile outlines overlap: overlapping tiles can repeat the same date, which matters when you count scenes or build composites later. Section 6 of the script describes an optional edit that repeats this for your tile only.
6. **Check:** the TILE_ID has the form `DALY-` plus three digits, and every script from `prac01a` on prints the same TILE_ID after `MY ALLOCATION — student` when you set the same `STUDENT_NUMBER`.

**Activity 1.1 – GEE basics (`prac01a`).**

1. Open `prac01a`, set `STUDENT_NUMBER`, click **Run**.
2. Console: read `Number of Landsat scenes` and `Number of Sentinel-2 scenes` and record both. **Check:** both are more than 0 (0 means no images were found and the composites below will be empty).
3. Map: look at `'Landsat 8/9 true colour'`, `'Sentinel-2 true colour'` and `'NDVI'` in turn (layers cover each other: untick the others to see one). Open the **Inspector** tab and, with `'NDVI'` ticked (the Inspector reports the layers that are switched on), click each place below. Record its NDVI value and the lon/lat the Inspector shows.
   - **CBD:** the yellow `'Darwin CBD point'`.
   - **Mangroves:** the dense, very dark green bands along the tidal creeks and shores of Darwin Harbour. To find them, switch the basemap to **Satellite** (top right of the map) and untick the image layers for a moment.
   - **Savanna:** open woodland inside the circle, away from buildings and the harbour: grey-green speckled tree cover on pale or brown ground.

   **Check:** every NDVI value lies between −1 and 1.
4. Console: read `NDVI mean and SD (Darwin, 2024 dry season)` and record `NDVI_mean` and `NDVI_stdDev`. **Check:** `NDVI_mean` lies between −1 and 1 and `NDVI_stdDev` is more than 0.
5. Console: look at the chart `NDVI histogram, Darwin 20 km buffer`. **Check:** the bars lie between −1 and 1.
6. Tasks tab: click **RUN** next to `Prac01a_NDVI_Darwin_2024`. **Check:** a GeoTIFF with that name appears in your `GEE_NT` Drive folder when the task finishes.

> **Reading link (notes 1.1, Foody 2023).** Steps 1–4 of Activity 1.1 use the "analysis-ready" data Foody describes, yet scaling and cloud masking are exactly the specialist steps he says do not disappear: leave out the Collection 2 scale factor and every NDVI value is wrong.

**Activity 1.2 – Image processing fundamentals (`prac01b`).** Most layers start switched off; their names start with the section letter (A–E).

1. **Management (section A).** Open `prac01b`, set `STUDENT_NUMBER`, click **Run**. Record `Landsat 9 scenes in 2024`, `Tier 2 scenes (excluded from analysis)`, the values printed by `Path/row`, and `Geometric RMSE (model, m)`. Expand `Clearest scene metadata` → properties and record `CLOUD_COVER` and `DATE_ACQUIRED`. **Check:** `Landsat 9 scenes in 2024` is more than 0 and the clearest scene's `CLOUD_COVER` is below 5 (the script only keeps scenes under 5 %).
2. **Rectification and registration (section B).** Read `Native projection of SR_B4` and `B: Reprojected image — CRS and pixel size` and record both CRS codes. Read `Mean Landsat→S2 offset (m)` and record `offset_m`. Turn on `'B: L9 vs S2 offset (m)'` (white = small offset, red = large) and `'B: L9 red registered to S2'`. **Check:** `offset_m` is in metres and cannot be negative; the reprojected image reports `EPSG:7852`.
3. **Enhancement (section C).** Compare `'C: No stretch (0–1)'`, `'C: Linear stretch 0–0.3'`, `'C: 2–98% stretch'`, `'C: Histogram-equalised false colour (NIR-R-G)'`, `'C: False colour NIR-R-G'`, `'C: SWIR2-NIR-R'` and `'C: NDVI pseudocolour'`. Record which one best separates floodplain, mangrove and savanna. **Check:** in `2nd/98th percentiles` each `_p2` value is smaller than the matching `_p98` value.
4. **Filtering (section D).** Compare `'D: Low-pass 5×5 mean'`, `'D: Median 5×5'`, `'D: High-pass Laplacian'`, `'D: Sobel edges'` and `'D: Canny edges'` (zoom in to a road or river edge). Record one place where Sobel and Canny agree and one where they differ. **Check:** Canny shows thin red lines only (1 = edge; non-edge pixels are hidden).
5. **Transformation (section E).** Turn on `'E: NDWI (blue = open water)'`, `'E: NBR (red = recent burns)'`, `'E: Tasseled cap (B-G-W)'` and `'E: PCA 1-2-3'` (PCA runs while `RUN_PCA = true`, the default at the top of the script). In the Console read `Eigenvalues (variance per PC)`, `Proportion of variance` and `Eigenvectors (rows = PCs, cols = bands)`. Record the first value of `Proportion of variance` × 100 (the % of variance in PC1) and the PC1 and PC2 eigenvector rows. **Check:** the six `Proportion of variance` values add up to 1 and the first (PC1) is the largest. Finally, in the Tasks tab click **RUN** next to `Prac01b_TC_PCA`.

> **Reading link (notes 1.1, Foody 2023).** Steps 2–3 of Activity 1.2 are more examples of specialist knowledge. A one-pixel offset between Landsat and Sentinel-2 would show up as false change along every edge, and a stretch changes only the display, never the data you analyse.

**Activity 1.3 – Vegetation dynamics (`prac01c`).**

1. Open `prac01c`, set `STUDENT_NUMBER`, leave `USE_MY_TILE = false` (in the block `RUN ON: the teaching example, or MY TILE`) and click **Run**. **Check:** the Console prints `Running on` followed by `teaching example: Howard Springs, Douglas-Daly, Alice Springs`.
2. Console: chart `MODIS NDVI 2001–2025` (one line per site) and chart `NDVI seasonal cycle (2001–2025 mean)`. From the seasonal cycle, record the peak and lowest NDVI months for each site and compare Howard Springs with concept note 1.5. **Check:** the first chart has three lines, one per site name; the seasonal-cycle chart has 12 points (months 1–12) per site.
3. Console: charts `Howard Springs: NDVI vs EVI` and `Sentinel-2 EVI 2018–2025`. Record which index (NDVI or EVI) has the larger values at Howard Springs. **Check:** `Sentinel-2 images used in the EVI chart (a chart fails above 5000)` is below 5000.
4. Map: compare `'NDVI wet season Jan–Mar 2024'` and `'NDVI dry season May–Sep 2024'` (untick the dry-season layer to see the wet one). Record where the biggest wet–dry difference is.
5. **Your tile (assessment work: can be finished after class).** Set `USE_MY_TILE = true` and click **Run**. The Console prints `Running on` with your TILE_ID, the map shows `'My tile outline'`, and every chart except `Howard Springs: NDVI vs EVI` gets an extra line, `My tile centre` (the centre point of your tile). Record your tile's peak and lowest NDVI months from `NDVI seasonal cycle (2001–2025 mean)` and compare them with Howard Springs. Click **RUN** next to `Prac01c_MODIS_NDVI_EVI_sites_mytile` in the Tasks tab to save the table. Note that `My tile centre` is one 250 m MODIS pixel at the centre of your tile, not the whole 20 km tile: say so when you use it in AT1, and use your Prac 02 maps for the whole tile. **Check:** the red `'Sites'` point for `My tile centre` sits in the middle of `'My tile outline'`.

> **Reading link (notes 1.3, Skidmore et al. 2021).** The NDVI and EVI curves in Activity 1.3 measure ecosystem function (productivity and phenology), one of the classes Skidmore ranks as most feasible from space. For each curve, note what it tells you about the ecosystem and what it cannot tell you, such as which species are present.

**Key code** (copied from section 2 of [`prac01a_gee_basics.js`](../scripts/prac01a_gee_basics.js); run the full script for the complete workflow):

```javascript
function prepLandsat(img) {
  var qa = img.select('QA_PIXEL');   // quality band: each bit (0/1 flag) records one condition for the pixel
  // bit 1 dilated cloud, 3 cloud, 4 cloud shadow
  // 1 << n is the number with only bit n switched on. bitwiseAnd(...).eq(0) is true where that flag is OFF (clear).
  var mask = qa.bitwiseAnd(1 << 1).eq(0)
    .and(qa.bitwiseAnd(1 << 3).eq(0))
    .and(qa.bitwiseAnd(1 << 4).eq(0));   // keep a pixel only if it is not dilated cloud, cloud or shadow
  // Landsat stores reflectance as integers; multiply by 0.0000275 and add −0.2 to get reflectance (about 0–1).
  var sr = img.select('SR_B.').multiply(0.0000275).add(-0.2);   // 'SR_B.' = every band named SR_B + one character
  return img.addBands(sr, null, true).updateMask(mask)   // true = overwrite the original bands with the scaled ones
    .select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'],
            ['blue', 'green', 'red', 'nir', 'swir1', 'swir2']);   // rename to common names shared with Sentinel-2
}
```

## 3. Challenge questions (knowledge check)

Write your answers, and every number you report, in your results log. These questions are not submitted or marked on their own; they prepare you for AT1.

**Core (ENV306 and ENV506)**

1. Define grain and extent. How would moving from 10 m to 250 m pixels change the patchiness you observe in a savanna?
2. Give one strength and one limitation each for optical, SAR and lidar data in the NT wet season.
3. Explain the difference between orthorectification, georeferencing and co-registration.
4. Why should quantitative analysis use unstretched reflectance rather than an enhanced image?
5. What share of variance does PC1 hold in your scene, and what does it represent physically?
6. When is peak greenness at Howard Springs, and why is the Alice Springs signal flatter and more irregular?

**Extension (ENV506)**

1. Report the residual offset after `register()` and discuss the consequences for 10 m change detection.
2. Compare covariance-based and correlation-based (standardised) PCA for this scene, and justify a choice.
3. Tasseled cap coefficients were derived for top-of-atmosphere reflectance. Evaluate the error of applying them to surface reflectance.
4. Using one paper from the reading list, critique how the choice of grain affects a published NT phenology result.

## 4. Link to summative assessment

- **AT1 (report, due Week 3):** your tile map and tile profile for the study area (Activity 1.0, steps 3–4, `prac00`) and the NDVI or EVI time series at your tile centre (Activity 1.3 step 5; one 250 m pixel, so state that it is a point record).
- **All tasks:** run `prac00` for your tile, years and settings, and label every figure with your student ID and tile ID.

## 5. Reading

- Turner, M. G., & Gardner, R. H. (2015). *Landscape ecology in theory and practice* (2nd ed.). Springer. https://doi.org/10.1007/978-1-4939-2794-4
- Cardille, J. A., Crowley, M. A., Saah, D., & Clinton, N. E. (Eds.). (2024). *Cloud-based remote sensing with Google Earth Engine*. Springer (open access). https://doi.org/10.1007/978-3-031-26588-4
- Gorelick, N., et al. (2017). Google Earth Engine: Planetary-scale geospatial analysis for everyone. *Remote Sensing of Environment, 202*, 18–27. https://doi.org/10.1016/j.rse.2017.06.031
- Richards, J. A. (2022). *Remote sensing digital image analysis* (6th ed.). Springer. https://doi.org/10.1007/978-3-030-82327-6
- Pasquarella, V. J., Brown, C. F., Czerwinski, W., & Rucklidge, W. J. (2023). Comprehensive quality assessment of optical satellite imagery using weakly supervised video learning. In *2023 IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPRW)* (pp. 2125–2135). https://doi.org/10.1109/CVPRW59228.2023.00206 (Cloud Score+)
- Huete, A., et al. (2002). Overview of the radiometric and biophysical performance of the MODIS vegetation indices. *Remote Sensing of Environment, 83*, 195–213. https://doi.org/10.1016/S0034-4257(02)00096-2
- Ma, X., et al. (2013). Spatial patterns and temporal dynamics in savanna vegetation phenology across the North Australian Tropical Transect. *Remote Sensing of Environment, 139*, 97–115. https://doi.org/10.1016/j.rse.2013.07.030
- Hutley, L. B., et al. (2011). A sub-continental scale living laboratory: Spatial patterns of savanna vegetation over a rainfall gradient in northern Australia. *Agricultural and Forest Meteorology, 151*, 1417–1428. https://doi.org/10.1016/j.agrformet.2011.03.002
- Foody, G. M. (2023). Remote sensing in landscape ecology. *Landscape Ecology, 38*(11), 2711–2716. https://doi.org/10.1007/s10980-023-01753-4 (article review notes)
- Skidmore, A. K., et al. (2021). Priority list of biodiversity metrics to observe from space. *Nature Ecology & Evolution, 5*, 896–906. https://doi.org/10.1038/s41559-021-01451-x (article review notes)
- Crawford, C. J., Roy, D. P., Arab, S., et al. (2023). The 50-year Landsat collection 2 archive. *Science of Remote Sensing, 8*, 100103. https://doi.org/10.1016/j.srs.2023.100103
- Flood, N. (2013). Seasonal composite Landsat TM/ETM+ images using the medoid (a multi-dimensional median). *Remote Sensing, 5*(12), 6481–6500. https://doi.org/10.3390/rs5126481
- Tucker, C. J. (1979). Red and photographic infrared linear combinations for monitoring vegetation. *Remote Sensing of Environment, 8*(2), 127–150. https://doi.org/10.1016/0034-4257(79)90013-0
- Byrne, G. F., Crapper, P. F., & Mayo, K. K. (1980). Monitoring land-cover change by principal component analysis of multitemporal Landsat data. *Remote Sensing of Environment, 10*(3), 175–184. https://doi.org/10.1016/0034-4257(80)90021-8
- Canny, J. (1986). A computational approach to edge detection. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-8*(6), 679–698. https://doi.org/10.1109/TPAMI.1986.4767851

## Full scripts

Each script is copied here from [`scripts/`](../scripts) so this page has everything in one place. The `.js` file is the master copy: if the two ever differ, use the file. Click a heading to open the script, then use the copy button and paste it into a new script in the Code Editor.

<details>
<summary><strong>prac00_my_study_tile.js</strong> (327 lines)</summary>

```javascript
/**** Prac 00 — My study tile and years (run in the Week 2 lab: Prac 01, Activity 1.0, before any own-tile work)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Every student gets a personal 20 km tile in the Daly River catchment and personal years / sites for the
 * summative assessments. The values are reproducible from your student number, so markers can re-run this
 * script and check that your figures and numbers came from YOUR tile (all four assessment tasks).
 * Copy your outputs into your results log. Do not swap tiles or years without written approval.
 *
 * WHAT THIS SCRIPT DOES:
 *   Works out YOUR study area and YOUR years for the assessments. It splits the Daly River catchment (NT) into
 *   20 km × 20 km squares ("tiles"), then uses your student number to choose one tile, plus years, a species,
 *   a river and an urban site. Nothing is random: the same student number always gives the same answers.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository (Save as).
 *   (2) Edit ONE line only: STUDENT_NUMBER in section 0 (look for the line marked "EDIT HERE").
 *       (Section 6 suggests an optional extra edit for exploring data coverage on your tile.)
 *       Type your digits only — for s123456 type 123456. Do not change COHORT_SALT.
 *   (3) Click Run.
 *   (4) Read the Console (right panel) and copy every printed value into your results log.
 *       Turn layers on/off in the Map's Layers list.
 *   (5) Later scripts work out the same tile and years from your student number (their MY ALLOCATION block),
 *       so you do not need to export or paste anything. The "Prac00_my_tile" export in the Tasks tab is optional.
 *
 * WHAT YOU WILL SEE:
 *   Map: the Daly catchment outline (blue), the 20 km tile grid (grey, off by default), MY TILE (red), and the tile-profile
 *   layers (WorldCover 2021 land cover and water seen 1984–2021; both off by default).
 *   Console: number of tiles, your tile index and TILE_ID, your change-detection years, focus year, clearing period and fire window, and your species (Prac 09) and Extension E1–E3 settings,
 *   an allocation code for the staff master sheet, your tile profile (land cover by class with a chart, the dominant
 *   surface type, water and mangrove areas: section 4b) and your tile's corner coordinates.
 *
 * DATA:
 *   WWF/HydroATLAS/v1/Basins/level05 — HydroATLAS level-5 river basins (vector polygons, derived from ~15 arc-second
 *   (~500 m) elevation data; static, no time period). Only used to get the Daly catchment outline.
 *   ESA/WorldCover/v200 — ESA WorldCover land cover, 10 m, 2021 (tile profile, section 4b).
 *   JRC/GSW1_4/GlobalSurfaceWater ('occurrence') — 30 m, 1984–2021 (tile profile).
 *   LANDSAT/MANGROVE_FORESTS — Giri et al. (2011) mangroves, 30 m, c. 2000 (tile profile).
 *
 * LINKS:
 *   Prac page: pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md (Activity 1.0).
 *   Assessment: all tasks (AT1–AT4): your personal tile, years and settings.
 *
 * KEY GEE IDEAS:
 *   - FeatureCollection filtering with filterBounds (keep the basin that touches a point).
 *   - coveringGrid in a chosen projection (EPSG:3577 at 20 km) to make a regular tile grid.
 *   - Server-side ee.Number / ee.List maths: values are computed on Google's servers, then shown with print().
 *   - Exporting a feature to your Assets with Export.table.toAsset (start it in the Tasks tab).
 *   - Inspecting the data coverage of your tile, and where satellite image tiles overlap (sections 5–6).
 *
 * Q = core (ENV306 and ENV506).  EXT = ENV506 extension.
 ****/

// ---------- 0 EDIT: your student number (digits only, e.g. s123456 → 123456) ----------
// This is the ONLY line you need to change. Replace 123456 with your own student number (no "s", no quotes).
// Everything below is calculated from this number, so a typo here gives you someone else's tile.
var STUDENT_NUMBER = 123456;   // <-- EDIT HERE
var COHORT_SALT = 2027;   // staff: change each year so tiles and years rotate between cohorts
// COHORT_SALT ("salt" = an extra number mixed in) is set by staff. Students: leave it alone.
// Because it changes each year, the same student number gets a different tile in a different year.

// ---------- 1 Daly River catchment and the 20 km tile grid ----------
// Find the Daly River catchment, then cover it with a grid of 20 km squares. Only squares lying almost
// fully inside the catchment are kept, so every tile is a fair, complete study area.
// HydroATLAS level-5 basin containing the Daly River near Oolloo. Staff: check the outline each year.
var daly = ee.FeatureCollection('WWF/HydroATLAS/v1/Basins/level05')
  .filterBounds(ee.Geometry.Point([131.25, -14.07]));   // keep only the basin that contains this point (near Oolloo)
var dalyGeom = daly.geometry();   // turn the basin feature(s) into one geometry (an outline) we can measure against
var proj = ee.Projection('EPSG:3577').atScale(20000);   // GDA94 / Australian Albers, 20 km cells
// EPSG:3577 is an equal-area projection for Australia (units are metres), so every 20 km cell has the same area.
var gridAlbers = dalyGeom.coveringGrid(proj)   // make a grid of 20 km squares that covers the whole catchment
  .map(function(cell) {   // map() runs this function on every grid cell
    // inside = fraction of the cell's area that falls inside the catchment (0 = none, 1 = all).
    // The "100" values are the error margin (in metres) GEE may use when computing the shapes and areas.
    var inside = cell.geometry().intersection(dalyGeom, 100).area(100).divide(cell.geometry().area(100));
    return cell.set('inside', inside);   // store the fraction as a property of the cell
  })
  .filter(ee.Filter.gt('inside', 0.99))   // keep only cells more than 99% inside the catchment (drops edge cells)
  .sort('system:index');   // put the tiles in a fixed order, so "tile number 5" always means the same square

// The Australian Albers projection lets us confidently establish equal 20 km cells.
// However, our cells inherit the projected coordinate system describing a flattened surface covering Australia.
// To ensure our cells can be accurately positioned on the globe from corner coordinates we transform the grid to WGS84,
// a geographic coordinate system common across sensors (e.g. Landsat, Sentinel) using lat lon to describe the globe.
var grid = gridAlbers.map(function(cell){    // .map() to again apply the function to all grid cells
  // Each cell is returned with geometry set to the WGS 84 transform (i.e. 'EPSG:4326').
  // A tolerance of 10 (metres) is set to keep corners without adding extra points where edges curve to fit the globe. 
  return cell.setGeometry(cell.geometry().transform('EPSG:4326', 10));
}).sort('system:index'); // retain the order we specified earlier

var n = grid.size();   // how many tiles are available to choose from

// ---------- 2 Deterministic picks ----------
// "Deterministic" means: no randomness. The same student number always gives the same picks.
// The idea: multiply your student number by a fixed number, add the cohort salt, then take the remainder
// after dividing by the length of the list (that is what mod() does). The remainder is always between 0 and
// (length − 1), so it can be used as a position in the list. Example: list of 4 years, remainder 2 → the 3rd year.
// Each pick uses a different multiplier (k), so your tile, years and sites do not all move together.
function pick(list, k) {
  list = ee.List(list);   // make sure the list is a server-side ee.List
  // position = (STUDENT_NUMBER × k + COHORT_SALT) mod (number of items); then return the item at that position
  return list.get(ee.Number(STUDENT_NUMBER).multiply(k).add(COHORT_SALT).mod(list.length()));
}
// Your tile: same recipe, using the multiplier 7919 (a prime number, which spreads students across tiles).
var tileIndex = ee.Number(STUDENT_NUMBER).multiply(7919).add(COHORT_SALT).mod(n);   // a number from 0 to n − 1
var tile = ee.Feature(grid.toList(n).get(tileIndex));   // take the tile at that position in the sorted grid
var TILE = tile.geometry();   // your tile's square outline — later scripts call this TILE

// Your assessment years and sites. Each line picks one item from a list using pick(list, multiplier).
var focusYear = ee.Number(pick(ee.List.sequence(2005, 2024), 31));          // focus year
var changeGap = ee.Number(pick([5, 6, 7, 8], 17));   // number of years between your two change-detection dates
var changeYearA = ee.Number(pick(ee.List.sequence(2014, ee.Number(2024).subtract(changeGap)), 37));   // Landsat 8/9 era
// YEAR_A is chosen from 2014 up to (2024 − gap), so that YEAR_B = YEAR_A + gap is never later than 2024.
var changeYearB = changeYearA.add(changeGap);                                                               // ≤ 2024
// The lists below were changed in Dec 2026 so every personal period fits the data the pracs use:
//   clearing period 2019–2023 or 2020–2024 = Sentinel-2 surface-reflectance detection years (Prac 06; composites
//   to 2025) and Hansen GFC v1.12 loss years (to 2024);
//   fire windows end 2019–2020 = inside FireCCI51 (to Dec 2020) and contain 2019 or 2020, years with global Sentinel-2
//   surface reflectance for burn severity (Prac 07; ESA's global Level-2A production began Dec 2018);
//   AlphaEarth pairs lie in 2018–2024 (embeddings 2017–2024).
// Staff reproducing a 2026 allocation made before this change: the 2026 lists were
//   clearing [2016, 2017, 2018, 2019]; fire [2003, 2005, 2007, 2009, 2011, 2013];
//   AlphaEarth [[2017, 2024], [2018, 2024], [2017, 2023], [2019, 2024]] (same multipliers).
// If you change a list here, change it identically in tools/allocation_block.js and run tools/sync_allocation.py.
var clearingStart = ee.Number(pick([2019, 2020], 13));   // first year of your 5-year clearing period (2019–2023 or 2020–2024)
var fireStart = ee.Number(pick([2010, 2011], 11));   // first year of your 10-year fire window (ends 2019 or 2020)
var crocRiver = pick(['Adelaide', 'Mary', 'Daly', 'Liverpool', 'Blyth', 'Glyde'], 19);   // Extension E1 river system
var urbanSite = pick(['Palmerston', 'Darwin northern suburbs', 'Litchfield rural fringe', 'Katherine', 'Alice Springs', 'Nhulunbuy'], 23);
// Extension E2: urbanSite (above) is your town; urbanPair (below) is your [start year, end year].
var urbanPair = ee.List(pick([[2016, 2024], [2017, 2025], [2018, 2025], [2016, 2023]], 29));
// Prac 09 species (assessed in AT4): staff check Atlas of Living Australia record counts (and coordinate generalisation of
// sensitive species) before the cohort starts, and edit this list if needed.
var species = pick(['Gouldian finch (Erythrura gouldiae)', 'Partridge pigeon (Geophaps smithii)',
                    'Northern quoll (Dasyurus hallucatus)', 'Black-footed tree-rat (Mesembriomys gouldii)',
                    'Brush-tailed rabbit-rat (Conilurus penicillatus)', 'Red goshawk (Erythrotriorchis radiatus)'], 43);
var alphaPair = ee.List(pick([[2018, 2024], [2019, 2024], [2018, 2023], [2019, 2023]], 41));   // Extension E3 year pair

// ---------- 3 Print (copy these into your results log) ----------
// print() sends each value to the Console. The values are worked out on Google's servers, so they may take
// a few seconds to appear. Copy all of them into your results log.
print('Student number', STUDENT_NUMBER, 'cohort', COHORT_SALT);   // check this is YOUR number before copying anything
print('Tiles available in the Daly catchment', n);
print('Your tile index', tileIndex, 'tile centroid (lon, lat)', TILE.centroid(1).coordinates());   // centre point, degrees
print('Change-detection years (Prac 05): YEAR_A, YEAR_B', changeYearA, changeYearB);
print('Focus year (Pracs 02–03)', focusYear);
print('Clearing period (Prac 06)', clearingStart, '→', clearingStart.add(4));   // 5 years, inclusive
print('Fire window (Prac 07)', fireStart, '→', fireStart.add(9));   // 10 years, inclusive
print('Species (Prac 09, AT4)', species);
print('AlphaEarth years (Extension E3)', alphaPair);
print('Focal river system (Extension E1)', crocRiver);
print('Urban site and years (Extension E2)', urbanSite, urbanPair);
// TILE_ID is your tile index written with 3 digits, e.g. tile 7 → "DALY-007".
// Your AT2/AT3 group and the AT2 running order (posted by Fri 20 Aug) and your AT4 slot (booked by Fri 1 Oct) are in Learnline.
print('AT2/AT3 group and AT4 slot', 'see Learnline (groups by Fri 20 Aug; AT4 booking by Fri 1 Oct)');
var TILE_ID = ee.String('DALY-').cat(tileIndex.int().format('%03d'));
print('Your TILE_ID (label every figure with it and your student ID)', TILE_ID);
// Allocation code = tile index × 1000 + (last two digits of focus year) × 10 + change gap. Staff use it to check your allocation.
print('Allocation code (staff master sheet)', tileIndex.multiply(1000).add(focusYear.mod(100).multiply(10)).add(changeGap));

// ---------- 4 Map ----------
// Draw the catchment, the grid and your tile so you can see where you will be working.
Map.centerObject(TILE, 10);   // zoom to your tile (zoom level 10 ≈ the whole 20 km square on screen)
// style() draws outlines; fillColor '00000000' is fully transparent (the last two hex digits are opacity).
Map.addLayer(daly.style({color: '#08519c', fillColor: '00000000', width: 2}), {}, 'Daly catchment (HydroATLAS level 5)');
// The grid layer starts switched off (false); MY TILE has a light red, mostly see-through fill ('ff000022').
Map.addLayer(grid.style({color: '#999999', fillColor: '00000000', width: 1}), {}, '20 km tile grid', false);
Map.addLayer(ee.FeatureCollection([tile]).style({color: 'red', fillColor: 'ff000022', width: 3}), {}, 'MY TILE');
Map.setOptions('HYBRID');   // satellite basemap with labels

// ---------- 4b Your tile profile: what covers the ground? ----------
// Tiles differ: most of the Daly is savanna woodland, some tiles hold floodplain and river channels, a few reach the
// coast. Record this profile now: AT1 describes your tile with it, Prac 04 checks your own map against it, and it
// tells you early which AT4 options (part 4) your tile is likely to permit (confirmed by the Prac 08 tile check).
// ESA WorldCover 2021 is another map, not ground truth: check its classes against the satellite basemap.
var haImg = ee.Image.pixelArea().divide(1e4);   // pixel area in m² ÷ 10,000 = hectares
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map').clip(TILE);
var wcNames = ee.Dictionary({'10': 'Tree cover', '20': 'Shrubland', '30': 'Grassland', '40': 'Cropland', '50': 'Built-up',
  '60': 'Bare / sparse vegetation', '70': 'Snow and ice', '80': 'Permanent water', '90': 'Herbaceous wetland',
  '95': 'Mangroves', '100': 'Moss and lichen'});
// Sum the hectares of each WorldCover class in your tile (grouped reducer: band 1 holds the class code).
var wcGroups = ee.List(ee.Dictionary(haImg.addBands(wc).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}), geometry: TILE, scale: 10,
  maxPixels: 1e11, tileScale: 4})).get('groups'));
var tileHa = TILE.area(1).divide(1e4);   // about 40,000 ha for a 20 km tile
var profile = ee.FeatureCollection(wcGroups.map(function(g) {
  g = ee.Dictionary(g);
  var code = ee.Number(g.get('class')).int();
  var ha = ee.Number(g.get('sum'));
  return ee.Feature(null, {class_code: code, class_name: wcNames.get(code.format('%d')), area_ha: ha.round(),
                           percent: ha.divide(tileHa).multiply(1000).round().divide(10)});   // one decimal place
})).sort('area_ha', false);   // largest class first
print('Tile profile 1: land cover in your tile, ESA WorldCover 2021 (class_name, area_ha, percent; largest first)', profile);
print(ui.Chart.feature.byFeature(profile, 'class_name', 'percent').setChartType('ColumnChart')
  .setOptions({title: 'Your tile: % of area by WorldCover class (2021)', legend: {position: 'none'}, vAxis: {title: '% of tile'}}));
print('Tile profile 2: dominant surface type (largest class)', profile.first().get('class_name'));
// Water and mangroves matter for the AT4 options: water seen at least once by Landsat, 1984–2021 (JRC), and
// mangroves c. 2000 (Giri). Both are 0 on many tiles.
var everWater = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(0);
print('Tile profile 3: area where water was seen at least once, 1984–2021 (ha, JRC)', haImg.updateMask(everWater)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: TILE, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));
var mangroves = ee.ImageCollection('LANDSAT/MANGROVE_FORESTS').mosaic().gt(0);   // whole collection: never empty
print('Tile profile 4: mangrove area c. 2000 (ha, Giri)', haImg.updateMask(mangroves)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: TILE, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));
// Layers start switched off (false): tick them in the Layers list. Colours are the official WorldCover legend:
// dark green tree, orange shrub, yellow grass, pink crop, red built-up, grey bare, blue water, teal herbaceous wetland,
// bright green mangroves. remap() turns the codes 10…100 into 0…10 so each class gets one palette colour.
Map.addLayer(wc.remap([10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  {min: 0, max: 10, palette: ['006400', 'ffbb22', 'ffff4c', 'f096ff', 'fa0000', 'b4b4b4', 'f0f0f0', '0064c8', '0096a0', '00cf75', 'fae6a0']},
  'Tile profile: WorldCover 2021 land cover', false);
Map.addLayer(everWater.selfMask().clip(TILE), {palette: '#08519c'}, 'Tile profile: water seen 1984–2021 (JRC)', false);

// Later scripts recompute your tile from STUDENT_NUMBER, so nothing needs saving. The corners and export are optional extras.
print('Your tile corners (optional: lon, lat pairs to rebuild the tile with ee.Geometry.Polygon outside these scripts)', TILE.coordinates());
print('Note: 5 coordinates for 4 corners. The first is the same as the last, to close the tile polygon.');
// This export does not run by itself: open the Tasks tab and click RUN next to "Prac00_my_tile".
// It saves your tile as a table called "my_tile" in your Assets (optional: no prac script needs it).
Export.table.toAsset({collection: ee.FeatureCollection([tile]), description: 'Prac00_my_tile', assetId: 'my_tile'});

// ---------- 5 Inspect Data Coverage ----------

// Satellite imagery is acquired over multiple orbits and often delivered as individual tiles.
// To ensure full coverage, tiles often have areas of overlap which can hold exact duplicates of the neighbouring tile.
// These areas of overlap can cause issues for landscape-scale analysis.
// Knowing where they are and how they affect your site is the first step in solving these problems.
// The below code will highlight the geometric footprints of Landsat and Sentinel-2 imagery over the Daly.
// To prepare for your assessments, this helps you identify any problem areas for your TILE and the steps needed to correct them.

// We'll start with Sentinel-2, which delivers imagery based on the Military Grid Reference System (MGRS).

// Over a given year, we can be quite confident that all tiles will be imaged for a given region, here 2024 and the Daly catchment
var s2 = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED").filterBounds(daly).filterDate('2024-01-01', '2025-01-01');
// Metadata structures are reliably constant. To inspect metadata properties from a dataset we can inspect any random image
// or we can use the search bar at the top of your screen, select the dataset, and select the properties tab
// print the first image in the 2024 S2 dataset and inspect the metadata (click drop down arrow > properties)
print('First S2 image to inspect metadata:', s2.first());
// First we want to know how many different orbit paths occur over the Daly ('SENSING_ORBIT_NUMBER' value in metadata)
// aggregate_array collects one metadata property from every image into a list; distinct() keeps each value once
print('S2 orbits', s2.aggregate_array('SENSING_ORBIT_NUMBER').distinct()); // when written (2024 data): orbits 131 and 31
// We can also check which specific tiles cover the site
print('S2 tiles:', s2.aggregate_array('MGRS_TILE').distinct()); // when written: 16 S2 tiles cover the Daly (check your own output)

// MGRS is a fixed global grid, not a record of what each orbit imaged, so we check the tiles orbit by orbit
// We want to know the tiles that belong to orbit 131. We also want a list of them that we can use in later code
// ee.List() gives us a list to use later. Filter.eq() returns only images where 'SENSING_ORBIT_NUMBER' = 131
var tiles131 = ee.List(s2.filter(ee.Filter.eq('SENSING_ORBIT_NUMBER', 131))
// now we're only looking at imagery from orbit 131, we can aggregate for distinct MGRS_TILE labels
  .aggregate_array('MGRS_TILE').distinct());
// print the list to see which tiles belong to orbit 131
print('Orbit 131 tiles:', tiles131); // when written: 13 tiles for orbit 131

// Same steps as above, but for orbit 31
var tiles31 = ee.List(s2.filter(ee.Filter.eq('SENSING_ORBIT_NUMBER', 31))
  .aggregate_array('MGRS_TILE').distinct());
print('Orbit 31 tiles list:', tiles31); // when written: 6 tiles for orbit 31
// 13 + 6 = 19? If we had 16 total over the Daly we clearly have overlap

// See which tiles are in both orbits using the .inList() filter
var sharedTiles = tiles131.filter(ee.Filter.inList('item', tiles31));
print('Tiles in both orbit 131 and 31:', sharedTiles); // when written: 3 shared, which explains the 19

// To visualise tile boundaries we'll use the footprint geometry for each
// this function takes an orbit number as input and gives us a footprint polygon for each tile
function s2Footprint(orbit) {
  return function(mgrs_tile) {
    var image = s2
      .filter(ee.Filter.eq('SENSING_ORBIT_NUMBER', orbit))
      .filter(ee.Filter.eq('MGRS_TILE', mgrs_tile))
      .first();
    return ee.Feature(image.geometry());
  };
}
// Specify the output as a feature collection (collection of vectors not of images) and specify each orbit
var fp131 = ee.FeatureCollection(tiles131.map(s2Footprint(131)));
var fp31  = ee.FeatureCollection(tiles31.map(s2Footprint(31)));

// Add tile footprints from each S2 orbit to the map. Orbit 131 tiles are orange and orbit 31 tiles are purple
Map.addLayer(fp131.style({color: 'orange', fillColor: '00000000', width: 2}), {}, 'S2 orbit 131 tiles', false);
Map.addLayer(fp31.style({color: 'purple', fillColor: '00000000', width: 2}), {}, 'S2 orbit 31 tiles', false);

// You should be able to clearly see the tiles that require partial coverage from both orbits for full data coverage.
// You might also notice the overlap in orbit 131's easternmost tile rows.
// This is due to a shift in UTM zone (52 to 53) in the MGRS grid.
// If this seems annoying, that's only because it is!
// Bauer-Marschallinger & Falkner state in no uncertain terms just how wasteful the MGRS system is in their 2023 paper:
// "Wasting petabytes: A survey of the Sentinel-2 UTM tiling grid and its spatial overhead" 
//  ISPRS Journal of Photogrammetry and Remote Sensing, 202, 682–690. https://doi.org/10.1016/j.isprsjprs.2023.07.015
// The positive trade-off is that S2 imagery is delivered in constant tile geometries. 


// Landsat uses its own grid, the Worldwide Reference System (WRS-2), based on path and row.
// This is also a static grid but scenes can shift slightly.
// Using the same imagery footprint trick we can still get a good idea of general coverage.

// Because WRS is defined by a separate PATH and ROW value, it can be annoying to filter.
// To make life easier, we can give each tile a unique ID by combining both
// this function joins the WRS_PATH and WRS_ROW values (3 digits each, e.g. 104_069) into a single Tile_ID
function IDl8(image) {
  var path = ee.Number(image.get('WRS_PATH')).format('%03d');
  var row = ee.Number(image.get('WRS_ROW')).format('%03d');
  var ID = ee.String(path).cat('_').cat(row);
  return image.set({'Tile_ID': ID});
}
// Filter Landsat 8 imagery to the same year, site, and map the Tile_ID function over the images
var l8 = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2").filterBounds(daly).filterDate('2024-01-01', '2025-01-01').map(IDl8);
// Check out original WRS values and the Tile_ID value we added to the metadata
print('First L8 image to inspect metadata:', l8.first());
// Check how many tiles we have and their names - NOTE: Orbit is WRS_PATH so we don't need to filter to orbit for Landsat
var l8tiles = ee.List(l8.aggregate_array('Tile_ID').distinct());
print('L8 tiles', l8tiles);

// To visualise tile boundaries we'll use the footprint geometry for each image
// this function takes a single Tile_ID and returns the footprint of the first image for that tile
function l8Footprint(wrs_tile) {
  var image = l8
    .filter(ee.Filter.eq('Tile_ID', wrs_tile))
    .first();
  return ee.Feature(image.geometry(), {Tile_ID: wrs_tile});
}
// Map over the list of tile IDs
var l8fp = ee.FeatureCollection(l8tiles.map(l8Footprint));
Map.addLayer(l8fp.style({color: 'yellow', fillColor: '00000000', width: 2}), {}, 'L8 tiles', false);


// ---------- 6 Inspect YOUR TILE Coverage ---------- 
// How do potential tile overlaps affect YOUR TILE?
// Change .filterBounds(daly) to .filterBounds(TILE) in two places: where the variable s2 is defined (section 5,
// Sentinel-2) and where the variable l8 is defined (section 5, Landsat). Note: the variable is lowercase daly.
// Hit 'Run' after these changes and see how your tile is affected by data overlaps. 
// NOTE: you may get some errors or empty lists, specifically for Sentinel-2 orbits no longer relevant to your tile.
```

</details>

<details>
<summary><strong>prac01a_gee_basics.js</strong> (180 lines)</summary>

```javascript
/**** Prac 01a — Google Earth Engine basics (Northern Territory)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Learning goals: ee objects, filtering, cloud masking, scaling, reducers, charts, export.
 *
 * WHAT THIS SCRIPT DOES:
 *   Builds cloud-free dry-season 2024 images of a circle of 20 km radius around Darwin from Landsat 8/9 and Sentinel-2,
 *   calculates NDVI (a greenness index), summarises it with a mean and standard deviation, and exports it.
 *   It is a tour of the basic Earth Engine workflow: find data → clean it → combine it → summarise → export.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER (MY ALLOCATION block); nothing else needs editing. Later, try changing the buffer distance (section 1) or the dates (section 2) yourself.
 *   (3) Click Run.
 *   (4) Read the Console (right panel), turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map: NT boundary, Landsat 8/9 and Sentinel-2 true-colour composites, an NDVI layer (brown = bare, green = vegetated)
 *   and a yellow 'Darwin CBD point'.
 *   Console: number of Landsat and Sentinel-2 scenes, NDVI mean and SD, and an NDVI histogram chart.
 *   Checks: both scene counts must be more than 0; NDVI_mean must lie between −1 and 1 and NDVI_stdDev must be more than 0.
 *
 * DATA:
 *   FAO/GAUL/2015/level1 — state/territory boundaries (vector, 2015).
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 surface reflectance, 30 m; May–Sep 2024 used.
 *   COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m (10 m for the bands used in NDVI); May–Sep 2024 used.
 *   GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ per-pixel clear-sky score for Sentinel-2, 10 m.
 *
 * LINKS:
 *   Prac page: pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md
 *   Assessment: Prac 01 practice (AT1 uses prac00 and prac01c).
 *
 * KEY GEE IDEAS:
 *   - ImageCollection filtering (filterBounds, filterDate) and map() to apply a function to every image.
 *   - Cloud masking with bit flags (bitwiseAnd) and with Cloud Score+; scale factors to get reflectance.
 *   - Compositing (median) and reducers (reduceRegion with scale and maxPixels).
 *   - Lazy evaluation: nothing is computed until you print, display or export something.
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
// ---------- 1 Study area ----------
// Define where we are working: the NT boundary (for context) and a circle of 20 km radius around Darwin (for analysis).
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1')
  .filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));   // keep only the feature whose name is Northern Territory
var darwin = ee.Geometry.Point([130.8456, -12.4634]);   // [longitude, latitude] in degrees — GEE always uses lon first
var aoi = darwin.buffer(20000);           // 20 km buffer around Darwin
Map.centerObject(aoi, 10);   // zoom the map to the area of interest (aoi)
Map.addLayer(nt.style({color: 'black', fillColor: '00000000'}), {}, 'NT boundary');   // outline only, transparent fill

// ---------- 2 Data ----------
// Load two satellite collections for the same area and dates, remove clouds, and convert stored numbers
// to surface reflectance (0–1) so the two sensors can be compared.
// Landsat 8/9 Collection 2 Level 2 (surface reflectance). Scale: SR * 0.0000275 - 0.2
function prepLandsat(img) {
  var qa = img.select('QA_PIXEL');   // quality band: each bit (0/1 flag) records one condition for the pixel
  // bit 1 dilated cloud, 3 cloud, 4 cloud shadow
  // 1 << n is the number with only bit n switched on. bitwiseAnd(...).eq(0) is true where that flag is OFF (clear).
  var mask = qa.bitwiseAnd(1 << 1).eq(0)
    .and(qa.bitwiseAnd(1 << 3).eq(0))
    .and(qa.bitwiseAnd(1 << 4).eq(0));   // keep a pixel only if it is not dilated cloud, cloud or shadow
  // Landsat stores reflectance as integers; multiply by 0.0000275 and add −0.2 to get reflectance (about 0–1).
  var sr = img.select('SR_B.').multiply(0.0000275).add(-0.2);   // 'SR_B.' = every band named SR_B + one character
  return img.addBands(sr, null, true).updateMask(mask)   // true = overwrite the original bands with the scaled ones
    .select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'],
            ['blue', 'green', 'red', 'nir', 'swir1', 'swir2']);   // rename to common names shared with Sentinel-2
}
var landsat = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))   // combine Landsat 8 and 9 into one collection
  .filterBounds(aoi)   // keep only scenes that overlap the aoi
  .filterDate('2024-05-01', '2024-10-01')   // NT dry season = fewer clouds
  .map(prepLandsat);   // apply the cloud mask and scaling to every image
print('Number of Landsat scenes', landsat.size());

// Sentinel-2 with Cloud Score+ masking. Scale: reflectance / 10000
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(aoi)
  .filterDate('2024-05-01', '2024-10-01')
  .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band (cs_cdf) to each Sentinel-2 image
  .map(function(img) {
    // cs_cdf runs from 0 (cloudy) to 1 (clear). Keep pixels ≥ 0.6 — a starting value, test others (see EXT).
    return ee.Image(img.updateMask(img.select('cs_cdf').gte(0.6))
      .select(['B2', 'B3', 'B4', 'B8', 'B11', 'B12'],
              ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
      .divide(10000)   // Sentinel-2 stores reflectance × 10 000
      .copyProperties(img, ['system:time_start', 'MGRS_TILE']));   // keep the image date and tile ID (lost by the band maths above)
  });
print('Number of Sentinel-2 scenes', s2.size());

// ---------- 3 Processing ----------
// Combine each collection into one cloud-free image (a composite) and calculate NDVI.
// median() takes the middle value of each pixel through time; it ignores leftover cloud (too bright)
// and shadow (too dark) better than mean(). clip() trims the result to the aoi for display.
var lsComposite = landsat.median().clip(aoi);
var s2Composite = s2.median().clip(aoi);
// NDVI = (NIR − red) / (NIR + red). Unitless, −1 to 1; dense green vegetation is usually above about 0.6.
var ndvi = s2Composite.normalizedDifference(['nir', 'red']).rename('NDVI');

// ---------- 4 Analysis: reducers ----------
// A reducer turns many pixel values into a summary number. reduceRegion summarises all pixels inside a geometry.
var stats = ndvi.reduceRegion({
  // combine() calculates mean and SD in one pass; true = share inputs, giving outputs NDVI_mean and NDVI_stdDev
  reducer: ee.Reducer.mean().combine(ee.Reducer.stdDev(), null, true),
  // scale = pixel size (m) used for the calculation (10 m = Sentinel-2 native).
  // maxPixels raises GEE's default pixel limit so a large area does not fail.
  geometry: aoi, scale: 10, maxPixels: 1e10
});
print('NDVI mean and SD (Darwin, 2024 dry season)', stats);

// ---------- 5 Visualise ----------
// Add the composites and NDVI to the map, and chart the spread of NDVI values.
var rgb = {bands: ['red', 'green', 'blue'], min: 0, max: 0.3};   // stretch reflectance 0–0.3 to full brightness
Map.addLayer(lsComposite, rgb, 'Landsat 8/9 true colour');
Map.addLayer(s2Composite, rgb, 'Sentinel-2 true colour');
Map.addLayer(ndvi, {min: 0, max: 0.8, palette: ['#a6611a', '#f5f5f5', '#018571']}, 'NDVI');   // brown → white → green
// The point the 20 km-radius circle is built around (130.8456 E, 12.4634 S = Darwin city centre). Use it as your
// "CBD" Inspector check: click on or next to it with the Inspector tab open.
Map.addLayer(darwin, {color: 'yellow'}, 'Darwin CBD point');

// Histogram = how many pixels fall in each NDVI range. scale 30 m keeps it quick (coarser than the 10 m data).
print(ui.Chart.image.histogram({image: ndvi, region: aoi, scale: 30, maxPixels: 1e9})
  .setOptions({title: 'NDVI histogram, Darwin 20 km buffer'}));

// ---------- 6 Export ----------
// Save the NDVI image as a GeoTIFF in your Google Drive. Start it in the Tasks tab (click RUN).
Export.image.toDrive({
  // description = task and file name; folder = Drive folder (created if missing); crs = map projection of the output
  image: ndvi, description: 'Prac01a_NDVI_Darwin_2024', folder: 'GEE_NT',
  region: aoi, scale: 10, crs: 'EPSG:32752', maxPixels: 1e10   // UTM zone 52S
});

// Q: Why do we composite over May–September in the Top End?
// Q: Compare the number of Landsat and Sentinel-2 scenes. Why do they differ?
// Q: What happens to the NDVI mean if you set scale to 250? Why?
// EXT: Replace median() with qualityMosaic() on NDVI. Explain the difference and when each is preferable.
// EXT: Change the Cloud Score+ threshold (0.5, 0.6, 0.7) and quantify the effect on valid pixel counts.
```

</details>

<details>
<summary><strong>prac01b_image_processing_fundamentals.js</strong> (261 lines)</summary>

```javascript
/**** Prac 01b — Image processing fundamentals (Darwin & Adelaide River floodplain, NT)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Learning goals: image management, rectification and registration, enhancement, transformation.
 * Sections: A management · B rectification/registration · C enhancement · D filtering · E transformation
 *
 * WHAT THIS SCRIPT DOES:
 *   Walks through the classic image-processing steps on one clear Landsat 9 scene (2024) covering Darwin's
 *   rural area and the Adelaide River floodplain: checking scene metadata, measuring misregistration against
 *   Sentinel-2, contrast stretches, spatial filters, and transformations (indices, tasseled cap, PCA).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER (MY ALLOCATION block); nothing else needs editing. You can change the aoi rectangle or the year if you want to explore.
 *   (3) Click Run.
 *   (4) Read the Console (right panel), turn layers on/off in the Map's Layers list (most start off — the
 *       layer names start with the section letter A–E), and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map: Landsat–Sentinel-2 offset, stretched and equalised composites, false colour, NDVI pseudocolour,
 *   filtered images and edges, tasseled cap and PCA composites.
 *   Console: scene counts, cloud cover, path/row, scene metadata and projection, geometric RMSE, mean offset,
 *   2nd/98th percentiles, eigenvalues, proportion of variance and eigenvectors.
 *   Checks: 'Landsat 9 scenes in 2024' must be more than 0 and the clearest scene's CLOUD_COVER below 5; the offset
 *   (offset_m) is in metres and cannot be negative; with RUN_PCA = true, the six 'Proportion of variance' values add up to 1 and the first
 *   (PC1) is the largest, because eigen() lists the eigenvalues from largest to smallest.
 *
 * DATA:
 *   LANDSAT/LC09/C02/T1_L2 — Landsat 9 Collection 2 Tier 1 surface reflectance, 30 m; 2024.
 *   LANDSAT/LC09/C02/T2_L2 — Landsat 9 Tier 2 (counted only, not analysed); 2024.
 *   COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10 m red band; within ±10 days of the Landsat scene.
 *
 * LINKS:
 *   Prac page: pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md
 *   Assessment: Prac 01 practice (AT1 uses prac00 and prac01c).
 *
 * KEY GEE IDEAS:
 *   - Collection metadata: aggregate_array, filter on properties, sort, first().
 *   - Projections and scale: projection(), reproject(), resample(), and the scale argument of reducers.
 *   - Neighbourhood operations: convolve() with kernels, focal filters, edge detectors.
 *   - Array images (toArray, matrixMultiply) for tasseled cap and PCA.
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
// Rectangle corners are [west lon, south lat, east lon, north lat] in degrees.
var aoi = ee.Geometry.Rectangle([130.85, -12.75, 131.35, -12.35]);   // Darwin rural area to Adelaide River
// Section E3, principal components analysis (PCA): true = run it; false = skip it (saves Earth Engine compute).
var RUN_PCA = true;   // <-- optional EDIT
Map.centerObject(aoi, 10);

// ======================= A. IMAGE MANAGEMENT =======================
// Collections, metadata, tiers and processing levels.
// Find the Landsat 9 scenes for 2024, look at their metadata, and choose the clearest one to work with.
// filterDate end date is exclusive, so '2025-01-01' means "up to the end of 2024".
var l9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2').filterBounds(aoi).filterDate('2024-01-01', '2025-01-01');
print('Landsat 9 scenes in 2024', l9.size());
print('Cloud cover per scene (%)', l9.aggregate_array('CLOUD_COVER'));   // one value per scene, from scene metadata
print('Path/row', l9.aggregate_array('WRS_PATH').distinct(), l9.aggregate_array('WRS_ROW').distinct());   // WRS-2 grid position
// Keep scenes with < 5% cloud, sort clearest first, take the first. (If none qualify, scene is empty and later steps fail.)
var scene = l9.filter(ee.Filter.lt('CLOUD_COVER', 5)).sort('CLOUD_COVER').first();
print('Clearest scene metadata', scene);   // expand the properties in the Console to see date, sun angles, etc.
print('Native projection of SR_B4', scene.select('SR_B4').projection());   // the scene's own CRS (UTM) and 30 m grid
// Tier 1 = precise terrain-corrected (L1TP) with geometric RMSE within tolerance; Tier 2 = poorer geometry.
print('Geometric RMSE (model, m)', scene.get('GEOMETRIC_RMSE_MODEL'));   // positional error of the scene's geometric model
var t2 = ee.ImageCollection('LANDSAT/LC09/C02/T2_L2').filterBounds(aoi).filterDate('2024-01-01', '2025-01-01');
print('Tier 2 scenes (excluded from analysis)', t2.size());
// Q: Why does a scientific workflow normally use Tier 1 only?

// Scale to reflectance
// Stored integers × 0.0000275 − 0.2 = surface reflectance (about 0–1). No cloud mask here: we chose a clear scene.
var img = scene.select('SR_B.').multiply(0.0000275).add(-0.2)
  .select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'], ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
  .clip(aoi);

// ================ B. RECTIFICATION AND REGISTRATION ================
// Check how well Landsat 9 lines up with Sentinel-2, correct the offset, and show how to reproject to a map grid.
// Landsat C2 and Sentinel-2 L2A are already orthorectified (terrain-corrected with a DEM + ground control).
// Residual misregistration between sensors can still be several metres. Measure it:
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(aoi)
  .filterDate(scene.date().advance(-10, 'day'), scene.date().advance(10, 'day'))   // within ±10 days of the Landsat date
  .sort('CLOUDY_PIXEL_PERCENTAGE').first();   // least cloudy Sentinel-2 image in that window
// resample('bicubic') = smooth interpolation instead of nearest neighbour, needed for sub-pixel matching.
var s2Red = s2.select('B4').divide(10000).resample('bicubic');   // Sentinel-2 red, scaled to reflectance
var l9Red = img.select('red').resample('bicubic');
// displacement() finds how far each Landsat patch must shift to match Sentinel-2. maxOffset and patchWidth are in metres.
var displacement = l9Red.displacement({referenceImage: s2Red, maxOffset: 60, patchWidth: 300});
// dx and dy are the shifts in metres; hypot() = straight-line distance √(dx² + dy²).
var offsetM = displacement.select('dx').hypot(displacement.select('dy')).rename('offset_m');
// Positional arguments: reducer, geometry, scale (90 m), crs, crsTransform, bestEffort, maxPixels.
print('Mean Landsat→S2 offset (m)', offsetM.reduceRegion(ee.Reducer.mean(), aoi, 90, null, null, false, 1e9));
Map.addLayer(offsetM, {min: 0, max: 15, palette: ['white', 'red']}, 'B: L9 vs S2 offset (m)', false);
var l9Registered = l9Red.displace(displacement);   // or l9Red.register(s2Red, 60)
Map.addLayer(l9Registered, {min: 0, max: 0.3}, 'B: L9 red registered to S2', false);
// Reprojection = changing CRS / pixel grid (a form of rectification to a map grid)
// In GEE you rarely need reproject(): the Map and Export handle projections. Here we only print the result
// to show that the image now sits on a GDA2020 / MGA zone 52 grid with 30 m pixels. Set crs in Export instead.
var reprojected = img.reproject({crs: 'EPSG:7852', scale: 30});   // GDA2020 / MGA zone 52
print('B: Reprojected image — CRS and pixel size', reprojected.projection());
// Q: What is the difference between orthorectification, georeferencing and co-registration?

// ========================== C. ENHANCEMENT ==========================
// Enhancement changes how an image LOOKS (contrast and colour), not the data values used in analysis.
// Reflectance of most land surfaces is below 0.3, so a 0–1 display range looks dark and flat.
Map.addLayer(img, {bands: ['red', 'green', 'blue'], min: 0, max: 1}, 'C: No stretch (0–1)', false);
Map.addLayer(img, {bands: ['red', 'green', 'blue'], min: 0, max: 0.3}, 'C: Linear stretch 0–0.3');
// Percentile (2–98 %) stretch computed from the data
// Find the 2nd and 98th percentile of each band, then rescale so those values become 0 and 1.
// scale: 60 m (coarser than 30 m) makes the calculation faster; the percentiles barely change.
var pct = img.select(['red', 'green', 'blue']).reduceRegion({
  reducer: ee.Reducer.percentile([2, 98]), geometry: aoi, scale: 60, maxPixels: 1e9});
print('2nd/98th percentiles', pct);   // keys are named band_p2 and band_p98
var stretched = ee.Image.cat(   // cat() stacks the three stretched bands into one image
  img.select('red').unitScale(pct.getNumber('red_p2'), pct.getNumber('red_p98')),   // unitScale: p2 → 0, p98 → 1
  img.select('green').unitScale(pct.getNumber('green_p2'), pct.getNumber('green_p98')),
  img.select('blue').unitScale(pct.getNumber('blue_p2'), pct.getNumber('blue_p98')));
Map.addLayer(stretched, {min: 0, max: 1}, 'C: 2–98% stretch', false);
// Histogram equalisation via the cumulative distribution function (CDF)
// Each pixel value is replaced by the fraction of pixels at or below its value (the CDF), so values spread evenly from 0 to 1.
function equalize(image, band) {
  var hist = ee.Dictionary(image.select(band).reduceRegion({
    reducer: ee.Reducer.histogram({maxBuckets: 256}), geometry: aoi, scale: 60, maxPixels: 1e9}).get(band));
  var counts = ee.Array(hist.get('histogram'));   // number of pixels in each bucket
  var cdf = counts.accum(0).divide(counts.reduce(ee.Reducer.sum(), [0]).get([0]));   // running total ÷ total → 0 to 1
  return image.select(band).interpolate(hist.get('bucketMeans'), cdf.toList(), 'clamp');   // look up each value's CDF
}
var eq = ee.Image.cat(equalize(img, 'nir'), equalize(img, 'red'), equalize(img, 'green'));
Map.addLayer(eq, {min: 0, max: 1}, 'C: Histogram-equalised false colour (NIR-R-G)', false);
// Colour composites: false colour (vegetation red) and SWIR composite (moisture, burn scars)
Map.addLayer(img, {bands: ['nir', 'red', 'green'], min: 0, max: 0.4}, 'C: False colour NIR-R-G', false);
Map.addLayer(img, {bands: ['swir2', 'nir', 'red'], min: 0, max: 0.4}, 'C: SWIR2-NIR-R', false);
// Density slicing / pseudocolour
// A single band (NDVI) shown with a colour palette: water blue, bare tan, dense vegetation dark green.
var ndvi = img.normalizedDifference(['nir', 'red']).rename('NDVI');
Map.addLayer(ndvi, {min: -0.2, max: 0.8, palette: ['blue', 'white', 'tan', 'yellowgreen', 'darkgreen']}, 'C: NDVI pseudocolour', false);

// ======================= D. SPATIAL FILTERING =======================
// Filters replace each pixel with a value calculated from its neighbours (a moving window, or "kernel").
// Low-pass filters smooth; high-pass and edge filters highlight sharp changes such as roads, rivers and field edges.
var nir = img.select('nir');
// radius 2 pixels = a 5 × 5 window; normalize: true makes the weights sum to 1 (so it is a mean).
var lowPass = nir.convolve(ee.Kernel.square({radius: 2, units: 'pixels', normalize: true}));
var highPass = nir.convolve(ee.Kernel.laplacian8({normalize: false}));   // Laplacian: near 0 in flat areas, large at edges
var median = nir.focalMedian({radius: 2, units: 'pixels'});   // 5 × 5 median: smooths but keeps edges sharper than a mean
// Sobel edge filter: two 3 × 3 kernels written out in full with ee.Kernel.fixed(width, height, weights, x, y, normalize).
// x = 1, y = 1 puts the centre of the kernel on the pixel being calculated.
// sobelX measures the change from west to east (it finds north–south edges); sobelY the change from north to south.
var sobelX = ee.Kernel.fixed(3, 3, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], 1, 1, false);
var sobelY = ee.Kernel.fixed(3, 3, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], 1, 1, false);
// Edge strength = √(gx² + gy²) (hypot), so edges in every direction are positive and the sign does not matter.
var sobel = nir.convolve(sobelX).hypot(nir.convolve(sobelY)).rename('sobel');
// Canny edge detector: threshold = minimum gradient to count as an edge (a starting value — test others);
// sigma = amount of Gaussian smoothing first (in pixels). Output: 1 on an edge, 0 elsewhere.
var canny = ee.Algorithms.CannyEdgeDetector(nir, 0.05, 1);   // (image, threshold, sigma)
Map.addLayer(lowPass, {min: 0, max: 0.4}, 'D: Low-pass 5×5 mean', false);
Map.addLayer(highPass, {min: -0.05, max: 0.05}, 'D: High-pass Laplacian', false);
Map.addLayer(median, {min: 0, max: 0.4}, 'D: Median 5×5', false);
Map.addLayer(sobel, {min: 0, max: 0.3}, 'D: Sobel edges', false);
Map.addLayer(canny.selfMask(), {palette: ['red']}, 'D: Canny edges', false);   // selfMask hides non-edge (0) pixels

// ===================== E. IMAGE TRANSFORMATION =====================
// Transformations combine bands into new ones that highlight one property (water, burn, greenness) or
// squeeze the shared information in six bands into fewer, less correlated ones (tasseled cap, PCA).
// E1 Band ratios and indices
var ndwi = img.normalizedDifference(['green', 'nir']).rename('NDWI');   // McFeeters NDWI: open water > 0
var nbr = img.normalizedDifference(['nir', 'swir2']).rename('NBR');     // Normalised Burn Ratio: low over recent burns
Map.addLayer(ndwi, {min: -0.5, max: 0.5, palette: ['#8c510a', 'white', '#2166ac']}, 'E: NDWI (blue = open water)', false);
Map.addLayer(nbr, {min: -0.5, max: 0.8, palette: ['#d73027', 'white', '#1a9850']}, 'E: NBR (red = recent burns)', false);

// E2 Tasseled cap (Baig et al. 2014 coefficients for OLI; derived for TOA reflectance —
// applied to SR here for teaching; note the caveat in your report)
// Each row is a set of weights for the 6 bands (blue, green, red, nir, swir1, swir2).
var coeffs = ee.Array([
  [0.3029, 0.2786, 0.4733, 0.5599, 0.5080, 0.1872],     // brightness
  [-0.2941, -0.2430, -0.5424, 0.7276, 0.0713, -0.1608], // greenness
  [0.1511, 0.1973, 0.3283, 0.3407, -0.7117, -0.4559]    // wetness
]);
// Turn each pixel's 6 bands into a 6 × 1 column, multiply by the 3 × 6 weights → 3 × 1, then back to 3 named bands.
var tc = ee.Image(coeffs).matrixMultiply(img.toArray().toArray(1))
  .arrayProject([0]).arrayFlatten([['brightness', 'greenness', 'wetness']]);
Map.addLayer(tc, {bands: ['brightness', 'greenness', 'wetness'], min: [0, -0.1, -0.3], max: [0.6, 0.3, 0.1]},
  'E: Tasseled cap (B-G-W)', false);

// E3 Principal components analysis (runs only when RUN_PCA = true)
// PCA finds new axes (PCs) that capture the most variance across the six bands. PC1 holds the most.
if (RUN_PCA) {
  var bandNames = img.bandNames();
  var meanDict = img.reduceRegion({reducer: ee.Reducer.mean(), geometry: aoi, scale: 60, maxPixels: 1e9});
  var centered = img.subtract(ee.Image.constant(meanDict.values(bandNames)));   // subtract each band's mean
  var arrays = centered.toArray();   // one 6-value array per pixel
  var covar = arrays.reduceRegion({reducer: ee.Reducer.centeredCovariance(), geometry: aoi, scale: 60, maxPixels: 1e9});   // 6 × 6
  // eigen() returns a 6 × 7 array: column 0 = eigenvalues, columns 1–6 = eigenvectors (one row per PC).
  // The rows are sorted by eigenvalue, largest first, so row 1 is PC1.
  var eigens = ee.Array(covar.get('array')).eigen();
  var eigenValues = eigens.slice(1, 0, 1);
  var eigenVectors = eigens.slice(1, 1);
  // Project each pixel onto the eigenvectors to get its PC scores.
  var pcs = ee.Image(eigenVectors).matrixMultiply(arrays.toArray(1))
    .arrayProject([0]).arrayFlatten([['PC1', 'PC2', 'PC3', 'PC4', 'PC5', 'PC6']]);
  print('Eigenvalues (variance per PC)', eigenValues);
  print('Proportion of variance', eigenValues.divide(eigenValues.reduce(ee.Reducer.sum(), [0]).get([0, 0])));   // each ÷ total
  print('Eigenvectors (rows = PCs, cols = bands)', eigenVectors);
  Map.addLayer(pcs, {bands: ['PC1', 'PC2', 'PC3'], min: [-0.5, -0.15, -0.08], max: [0.5, 0.15, 0.08]}, 'E: PCA 1-2-3', false);
}

// ============================ Export ============================
// Save tasseled cap (3 bands), plus PC1–PC3 if RUN_PCA = true, as one GeoTIFF in Google Drive. Start it in the Tasks tab.
// float() gives every band the same data type (required for export); crs EPSG:7852 = GDA2020 / MGA zone 52.
Export.image.toDrive({image: RUN_PCA ? tc.addBands(pcs.select(['PC1', 'PC2', 'PC3'])).float() : tc.float(),
  description: RUN_PCA ? 'Prac01b_TC_PCA' : 'Prac01b_TC', folder: 'GEE_NT', region: aoi, scale: 30, crs: 'EPSG:7852', maxPixels: 1e10});

// Q: Which stretch best separates floodplain, mangrove and savanna? Why?
// Q: Compare low-pass, median and high-pass outputs. When would you use each?
// Q: (if RUN_PCA = true) What proportion of variance is in PC1? Interpret PC1 and PC2 from the eigenvectors.
// Q: Interpret greenness and wetness over the Adelaide River floodplain.
// EXT: Compare register() vs displacement() + displace(), and report residual offset after registration.
// EXT: Standardised PCA (correlation matrix) vs covariance PCA — which is appropriate here and why?
// EXT: Evaluate whether enhancement should ever be applied BEFORE quantitative analysis.
```

</details>

<details>
<summary><strong>prac01c_vegetation_dynamics_ndvi_evi.js</strong> (208 lines)</summary>

```javascript
/**** Prac 01c — NDVI and EVI time series (Northern Territory)
 * Sites: Howard Springs savanna (OzFlux tower), a cleared paddock in the Douglas–Daly, and Alice Springs (arid).
 * Data: MODIS MOD13Q1 (250 m, 16-day, Feb 2000 – Dec 2026: Terra stopped collecting new data on 1 Dec 2026; the
 * archive stays available) and Sentinel-2 (10 m, 2017–present).
 *
 * WHAT THIS SCRIPT DOES:
 *   Charts how vegetation greenness (NDVI and EVI) rises and falls through the wet and dry seasons at three NT
 *   sites — tropical savanna (Howard Springs), farmland (Douglas–Daly) and arid country (Alice Springs) —
 *   using 25 years of MODIS and recent Sentinel-2 data, and maps wet- vs dry-season NDVI across the NT.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER (MY ALLOCATION block). For your own tile set USE_MY_TILE = true (RUN ON block):
 *       every chart except 'Howard Springs: NDVI vs EVI', and the export, then also show a fourth site, 'My tile centre'. The first Q asks you to move
 *       the Douglas–Daly point (section 1, TEACHING_SITES).
 *   (3) Click Run.
 *   (4) Read the charts in the Console (right panel) — click the arrow icon on a chart to open it full size and
 *       download CSV. Turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Charts: MODIS NDVI 2001–2025 per site; NDVI vs EVI at Howard Springs; mean monthly NDVI cycle per site;
 *   Sentinel-2 EVI 2018–2025 for the Top End sites (all sites except Alice Springs, so 'My tile centre' is
 *   included when USE_MY_TILE = true).
 *   Map: site points ('Sites'; plus 'My tile outline' when USE_MY_TILE = true), and NT NDVI for the 2024 wet season (Jan–Mar) and dry season (May–Sep).
 *
 * DATA:
 *   MODIS/061/MOD13Q1 — MODIS Terra vegetation indices, 250 m, 16-day; 2001–2025 used.
 *   COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10 m; 2018–2025 used.
 *   GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ clear-sky score for Sentinel-2, 10 m.
 *   FAO/GAUL/2015/level1 — state/territory boundaries (vector, 2015).
 *
 * LINKS:
 *   Prac page: pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md
 *   Assessment: Prac 01; AT1 (NDVI or EVI time series at your tile centre, Activity 1.3 step 5).
 *
 * KEY GEE IDEAS:
 *   - map() over an ImageCollection to mask, scale and calculate indices for every image.
 *   - Time-series charts (ui.Chart.image.series / seriesByRegion) with a reducer and scale.
 *   - Calendar filters (calendarRange) to build a monthly climatology.
 *   - reduceRegions + flatten() to turn an image collection into a table for export.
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
// In this script AREA is the set of chart sites. true adds a fourth site, 'My tile centre' (the centre point of
// MY_TILE), to every chart except 'Howard Springs: NDVI vs EVI' and to the export; the three teaching sites stay
// so you can compare with them.

// ---------- 1 Study area ----------
// Three contrasting sites, stored as points with a "name" property (used to label chart lines).
var TEACHING_SITES = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Point([131.1501, -12.4952]), {name: 'Howard Springs savanna'}),   // [lon, lat]
  ee.Feature(ee.Geometry.Point([131.1900, -13.8300]), {name: 'Douglas-Daly farmland'}),
  ee.Feature(ee.Geometry.Point([133.8800, -23.7000]), {name: 'Alice Springs (arid)'})
]);
var MY_TILE_SITE = ee.Feature(MY_TILE.centroid(1), {name: 'My tile centre'});   // centre of your 20 km tile
var AREA = USE_MY_TILE ? TEACHING_SITES.merge(ee.FeatureCollection([MY_TILE_SITE])) : TEACHING_SITES;
var sites = AREA;   // every chart, map and export below uses "sites"
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Howard Springs, Douglas-Daly, Alice Springs');
Map.centerObject(sites, 6);
if (USE_MY_TILE) {
  Map.addLayer(ee.FeatureCollection([ee.Feature(MY_TILE)]).style({color: 'red', fillColor: '00000000', width: 2}),
    {}, 'My tile outline');
}
Map.addLayer(sites, {color: 'red'}, 'Sites');
// Q: Move the Douglas-Daly point onto a pivot or cleared paddock using the satellite basemap.
// Hint: click the map to read coordinates in the Inspector tab, then edit the numbers for 'Douglas-Daly farmland'
// in TEACHING_SITES above.

// ---------- 2 Data: MODIS ----------
// Load MODIS 16-day vegetation indices, drop poor-quality pixels and convert NDVI/EVI to real values.
var modis = ee.ImageCollection('MODIS/061/MOD13Q1')
  .filterDate('2001-01-01', '2026-01-01')   // start inclusive, end exclusive → 2001 to 2025
  .map(function(img) {
    // SummaryQA: 0 = good, 1 = marginal. Keep both, drop snow/cloud (2, 3).
    var qa = img.select('SummaryQA').lte(1);
    // MODIS stores NDVI and EVI × 10 000; multiply by 0.0001 to get values on the usual −1 to 1 scale.
    return img.select(['NDVI', 'EVI']).multiply(0.0001).updateMask(qa)
      .copyProperties(img, ['system:time_start']);   // keep the date so charts can plot against time
  });

// ---------- 3 MODIS charts ----------
// Chart the MODIS time series at each site. Each chart takes the mean of the pixels at the point (scale 250 m).
var chartNdvi = ui.Chart.image.seriesByRegion({
  // one line per site: seriesProperty 'name' labels the lines; xProperty sets the x-axis to the image date
  imageCollection: modis, regions: sites, reducer: ee.Reducer.mean(),
  band: 'NDVI', scale: 250, xProperty: 'system:time_start', seriesProperty: 'name'
}).setOptions({title: 'MODIS NDVI 2001–2025', vAxis: {title: 'NDVI', viewWindow: {min: 0, max: 0.9}},
               lineWidth: 1, pointSize: 0});
print(chartNdvi);

// NDVI and EVI on the same chart for one site, to compare the two indices.
var howard = sites.filter(ee.Filter.eq('name', 'Howard Springs savanna'));
print(ui.Chart.image.series(modis.select(['NDVI', 'EVI']), howard, ee.Reducer.mean(), 250)
  .setOptions({title: 'Howard Springs: NDVI vs EVI', lineWidth: 1, pointSize: 0}));

// Monthly climatology (mean seasonal cycle)
// For each month (1–12), average every image from that calendar month across all years → 12 images.
var months = ee.List.sequence(1, 12);
var clim = ee.ImageCollection.fromImages(months.map(function(m) {
  return modis.filter(ee.Filter.calendarRange(m, m, 'month')).mean()   // e.g. all Januaries 2001–2025
    .set('month', m);   // store the month number so the chart can use it on the x-axis
}));
print(ui.Chart.image.seriesByRegion({
  imageCollection: clim, regions: sites, reducer: ee.Reducer.mean(), band: 'NDVI',
  scale: 250, xProperty: 'month', seriesProperty: 'name'
}).setOptions({title: 'NDVI seasonal cycle (2001–2025 mean)', hAxis: {title: 'Month'}}));

// ---------- 4 Sentinel-2 EVI at 10 m ----------
// The same idea at much finer detail (10 m vs 250 m), but with a shorter record.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var topEndSites = sites.filter(ee.Filter.neq('name', 'Alice Springs (arid)'));   // the chart's sites
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(topEndSites)
  .filterDate('2018-01-01', '2026-01-01')
  // Scenes that are mostly cloud add nothing after masking; dropping them keeps the chart under Earth Engine's
  // 5,000-image limit for charts.
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 50))
  .linkCollection(csPlus, ['cs_cdf'])   // attach the Cloud Score+ band to each image
  .map(function(img) {
    // Keep pixels with cs_cdf ≥ 0.6 (0 = cloudy, 1 = clear) — a starting value, test others. ÷ 10 000 → reflectance.
    var r = img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000);
    // EVI uses the blue band to correct for haze and does not saturate as quickly as NDVI over dense vegetation.
    var evi = r.expression('2.5 * (N - R) / (N + 6 * R - 7.5 * B + 1)',
      {N: r.select('B8'), R: r.select('B4'), B: r.select('B2')}).rename('EVI');   // B8 = NIR, B4 = red, B2 = blue
    var ndvi = r.normalizedDifference(['B8', 'B4']).rename('NDVI');
    return ndvi.addBands(evi).copyProperties(img, ['system:time_start']);
  });
print(ui.Chart.image.seriesByRegion({
  // Alice Springs is left out (filter neq = "not equal") to keep the chart to the Top End sites.
  imageCollection: s2, regions: topEndSites,
  reducer: ee.Reducer.mean(), band: 'EVI', scale: 10, seriesProperty: 'name'
}).setOptions({title: 'Sentinel-2 EVI 2018–2025', pointSize: 2, lineWidth: 0}));   // points only: gaps are cloud
print('Sentinel-2 images used in the EVI chart (a chart fails above 5000)', s2.size());

// ---------- 5 Map: wet- and dry-season NDVI 2024 across the NT (MODIS) ----------
// Median of the 16-day images in each season; median ignores leftover cloud better than mean.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
var dry2024 = modis.filterDate('2024-05-01', '2024-10-01').select('NDVI').median().clip(nt);
var wet2024 = modis.filterDate('2024-01-01', '2024-04-01').select('NDVI').median().clip(nt);
var vis = {min: 0, max: 0.8, palette: ['#8c510a', '#d8b365', '#f6e8c3', '#c7eae5', '#5ab4ac', '#01665e']};   // brown → teal
Map.addLayer(wet2024, vis, 'NDVI wet season Jan–Mar 2024');
Map.addLayer(dry2024, vis, 'NDVI dry season May–Sep 2024');

// ---------- 6 Export ----------
// Make a table (CSV) with one row per site per MODIS date: mean NDVI and EVI plus a readable date.
// Start the export in the Tasks tab; the file goes to the GEE_NT folder in your Google Drive.
Export.table.toDrive({
  collection: modis.map(function(img) {
    return img.reduceRegions(sites, ee.Reducer.mean(), 250)   // mean value at each site for this image (250 m pixels)
      .map(function(f) { return f.set('date', img.date().format('YYYY-MM-dd')); });   // add the date as text
  }).flatten(),   // turn the collection of tables (one per image) into one long table
  description: 'Prac01c_MODIS_NDVI_EVI_sites_' + (USE_MY_TILE ? 'mytile' : 'example'), folder: 'GEE_NT', fileFormat: 'CSV'
});

// Q: Describe the seasonal cycle at Howard Springs. When is peak greenness, and why?
// Q: Why does the Douglas-Daly site show sharper peaks than the savanna?
// Q: Where does NDVI appear to saturate relative to EVI?
// EXT: Quantify the wet–dry amplitude per site per year and relate it to wet-season rainfall (Prac 03a).
// EXT: MODIS at 250 m mixes land covers. Compute S2 NDVI within one 250 m pixel and discuss sub-pixel heterogeneity.
```

</details>

---

[Home](../README.md) · [Schedule](../schedule-2027.md) · [Prac 02 →](prac02-monitoring-vegetation-condition-trends-and-seasonality.md)
