# Shared helpers for the ENV306/506 R versions (rgee). The GEE Code Editor is the main environment;
# these R scripts are optional alternatives that mirror the scripts in `scripts/`.
# Setup (once): install.packages(c("rgee","sf","dplyr","tidyr","ggplot2","ranger","pROC","trend","class")); rgee::ee_install()
# Then in each script: source("nt_common.R"); nt_init("your-cloud-project")

suppressPackageStartupMessages({ library(rgee); library(sf); library(dplyr); library(ggplot2) })

nt_init <- function(project) {
  ee_Initialize(project = project, drive = TRUE)   # drive = TRUE enables ee_as_rast/ee_as_sf via Google Drive
}

nt_boundary <- function() {
  ee$FeatureCollection("FAO/GAUL/2015/level1")$filter(ee$Filter$eq("ADM1_NAME", "Northern Territory"))
}

# Landsat C2 L2: mask dilated cloud (bit 1 = 2), cloud (bit 3 = 8), shadow (bit 4 = 16); scale SR to reflectance
mask_scale_landsat <- function(img) {
  qa <- img$select("QA_PIXEL")
  m <- qa$bitwiseAnd(2)$eq(0)$And(qa$bitwiseAnd(8)$eq(0))$And(qa$bitwiseAnd(16)$eq(0))
  sr <- img$select("SR_B.")$multiply(0.0000275)$add(-0.2)
  img$addBands(sr, NULL, TRUE)$updateMask(m)
}

landsat89 <- function(aoi, start, end) {
  ee$ImageCollection("LANDSAT/LC08/C02/T1_L2")$merge(ee$ImageCollection("LANDSAT/LC09/C02/T1_L2"))$
    filterBounds(aoi)$filterDate(start, end)$map(mask_scale_landsat)$
    select(c("SR_B2", "SR_B3", "SR_B4", "SR_B5", "SR_B6", "SR_B7"),
           c("blue", "green", "red", "nir", "swir1", "swir2"))
}

s2_sr <- function(aoi, start, end, cs_threshold = 0.6) {
  cs <- ee$ImageCollection("GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED")
  ee$ImageCollection("COPERNICUS/S2_SR_HARMONIZED")$filterBounds(aoi)$filterDate(start, end)$
    linkCollection(cs, list("cs_cdf"))$
    map(function(img) {
      ee$Image(img$updateMask(img$select("cs_cdf")$gte(cs_threshold))$
        select(c("B2", "B3", "B4", "B5", "B6", "B7", "B8", "B8A", "B11", "B12"))$divide(10000)$
        copyProperties(img, list("system:time_start")))
    })
}

# SAR units: COPERNICUS/S1_GRD_FLOAT is stored as LINEAR sigma0 (COPERNICUS/S1_GRD holds the same values in dB).
# All statistics and computations use linear sigma0; dB is for display only. to_linear() is only needed for dB data.
to_linear <- function(img) {          # 10^(dB/10), keeps metadata (orbit, pass, date)
  img <- ee$Image(img)
  ee$Image(ee$Image(img$multiply(log(10) / 10)$exp()$copyProperties(img, list("system:time_start")))$copyProperties(img))
}
to_db <- function(img) ee$Image(img)$log10()$multiply(10)     # display only
db_to_lin <- function(x) 10^(x / 10)                           # thresholds quoted in dB -> linear

# Sentinel-1 IW GRD, VV + VH, returned in LINEAR sigma0
s1_grd <- function(aoi, start, end, pass = NULL) {
  col <- ee$ImageCollection("COPERNICUS/S1_GRD_FLOAT")$filterBounds(aoi)$filterDate(start, end)$
    filter(ee$Filter$eq("instrumentMode", "IW"))$
    filter(ee$Filter$listContains("transmitterReceiverPolarisation", "VH"))
  if (!is.null(pass)) col <- col$filter(ee$Filter$eq("orbitProperties_pass", pass))
  col$select(c("VV", "VH"))   # already linear sigma0
}

# Reduce each image over a geometry → data.frame (one row per image)
series_df <- function(collection, geometry, scale, reducer = ee$Reducer$mean(), prop = "system:time_start") {
  fc <- ee$FeatureCollection(collection$map(function(img) {
    ee$Feature(NULL, img$reduceRegion(reducer = reducer, geometry = geometry, scale = scale,
                                      maxPixels = 1e10, bestEffort = TRUE))$set("time", img$get(prop))
  }))
  feats <- fc$getInfo()$features
  df <- bind_rows(lapply(feats, function(f) as.data.frame(lapply(f$properties, function(v) if (is.null(v)) NA else v))))
  if (prop == "system:time_start") df$date <- as.POSIXct(df$time / 1000, origin = "1970-01-01", tz = "UTC")
  df
}

# FeatureCollection -> data.frame of properties. Fetched in pages of 5000 (getInfo() fails above 5000 features).
fc_df <- function(fc) {
  fc <- ee$FeatureCollection(fc)
  n <- fc$size()$getInfo()
  feats <- do.call(c, lapply(seq(0, max(n - 1, 0), by = 5000), function(off)
    ee$FeatureCollection(fc$toList(5000L, as.integer(off)))$getInfo()$features))
  bind_rows(lapply(feats, function(f) as.data.frame(lapply(f$properties, function(v) if (is.null(v)) NA else v))))
}

grouped_area <- function(area_img, class_img, geometry, scale, name = "class") {
  res <- area_img$addBands(class_img)$reduceRegion(
    reducer = ee$Reducer$sum()$group(groupField = 1L, groupName = name),
    geometry = geometry, scale = scale, maxPixels = 1e11, tileScale = 4L)$getInfo()
  bind_rows(lapply(res$groups, as.data.frame)) %>% rename(area = sum)
}

# ---------------------------------------------------------------------------------------------------------------
# MY ALLOCATION: the same picks as tools/allocation_block.js and scripts/prac00_my_study_tile.js (keep identical).
# Usage:  A <- my_allocation(123456); aoi <- A$tile; A$tile_id$getInfo(); A$focus_year
# ---------------------------------------------------------------------------------------------------------------
my_allocation <- function(student_number, cohort_salt = 2027) {
  n <- as.numeric(student_number)
  if (n == 123456) warning("student_number is still the example (123456); results are not for your tile.")
  pick <- function(lst, k) lst[[((n * k + cohort_salt) %% length(lst)) + 1]]
  gap <- pick(list(5, 6, 7, 8), 17)
  change_a <- pick(as.list(2014:(2024 - gap)), 37)
  daly <- ee$FeatureCollection("WWF/HydroATLAS/v1/Basins/level05")$
    filterBounds(ee$Geometry$Point(c(131.25, -14.07)))$geometry()
  grid <- daly$coveringGrid(ee$Projection("EPSG:3577")$atScale(20000))$
    map(ee_utils_pyfunc(function(cell) {
      g <- cell$geometry()
      cell$set("inside", g$intersection(daly, 100)$area(100)$divide(g$area(100)))
    }))$filter(ee$Filter$gt("inside", 0.99))$sort("system:index")$
    map(ee_utils_pyfunc(function(c) c$setGeometry(c$geometry()$transform("EPSG:4326", 10))))$sort("system:index")
  idx <- ee$Number(n)$multiply(7919L)$add(cohort_salt)$mod(grid$size())
  list(
    focus_year = pick(as.list(2005:2024), 31),
    change_year_a = change_a, change_year_b = change_a + gap,
    clearing_start = pick(list(2019, 2020), 13),
    fire_start = pick(list(2010, 2011), 11),
    croc_river = pick(list("Adelaide", "Mary", "Daly", "Liverpool", "Blyth", "Glyde"), 19),
    urban_site = pick(list("Palmerston", "Darwin northern suburbs", "Litchfield rural fringe", "Katherine",
                           "Alice Springs", "Nhulunbuy"), 23),
    urban_pair = pick(list(c(2016, 2024), c(2017, 2025), c(2018, 2025), c(2016, 2023)), 29),
    species = pick(list("Gouldian finch (Erythrura gouldiae)", "Partridge pigeon (Geophaps smithii)",
                        "Northern quoll (Dasyurus hallucatus)", "Black-footed tree-rat (Mesembriomys gouldii)",
                        "Brush-tailed rabbit-rat (Conilurus penicillatus)", "Red goshawk (Erythrotriorchis radiatus)"), 43),
    alpha_pair = pick(list(c(2018, 2024), c(2019, 2024), c(2018, 2023), c(2019, 2023)), 41),
    tile = ee$Feature(grid$toList(grid$size())$get(idx))$geometry(),
    tile_id = ee$String("DALY-")$cat(idx$int()$format("%03d"))
  )
}
