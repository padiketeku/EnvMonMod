# Prac 08b (R / rgee): GEDI canopy height and optical–SAR–lidar fusion
# R extra: compare sensor sets with ranger and spatial-block cross-validation on the GEDI training table.
source("nt_common.R"); nt_init("YOUR-CLOUD-PROJECT")
library(ranger)
aoi <- ee$Geometry$Rectangle(c(131.15, -13.00, 131.90, -12.30))   # teaching example, as in the Code Editor: Adelaide and Mary River floodplains

qa <- function(img) img$updateMask(img$select("quality_flag")$eq(1))$updateMask(img$select("degrade_flag")$eq(0))$
  updateMask(img$select("sensitivity")$gt(0.95))
gedi <- ee$ImageCollection("LARSE/GEDI/GEDI02_A_002_MONTHLY")$filterBounds(aoi)$filterDate("2019-04-01", "2023-04-01")$
  map(qa)$select("rh98")$mosaic()$clip(aoi)$rename("height")

s2 <- s2_sr(aoi, "2021-05-01", "2021-10-01")$median()
opt <- s2$select(c("B2", "B3", "B4", "B5", "B8", "B11", "B12"))$addBands(s2$normalizedDifference(c("B8", "B4"))$rename("NDVI"))$
  addBands(s2$normalizedDifference(c("B8", "B11"))$rename("NDMI"))
s1 <- s1_grd(aoi, "2021-05-01", "2021-10-01")$median()
sarC <- s1$addBands(s1$select("VH")$divide(s1$select("VV"))$rename("VH_VV"))   # linear sigma0 and linear cross-pol ratio
pal <- ee$ImageCollection("JAXA/ALOS/PALSAR/YEARLY/SAR_EPOCH")$filterDate("2021-01-01", "2022-01-01")$first()
sarL <- pal$select(c("HH", "HV"))$pow(2)$multiply(10^-8.3)$rename(c("L_HH", "L_HV"))   # linear gamma0 = DN^2 * 10^-8.3
dem <- ee$Image("NASA/NASADEM_HGT/001")$select("elevation")
X <- opt$addBands(sarC)$addBands(sarL)$addBands(dem)$addBands(ee$Terrain$slope(dem))$clip(aoi)$float()

# Spatial-block cross-validation: footprints lie ~60 m apart along each GEDI track, so random folds (or the
# out-of-bag R²) put test footprints next to training ones and flatter the model. Folds here are 5 km blocks
# (Australian Albers x, y ÷ 5000), as in the .js (section 3); the out-of-bag R² is printed for comparison only.
xy <- ee$Image$pixelCoordinates(ee$Projection("EPSG:3577"))   # bands x, y in metres
tab <- na.omit(fc_df(X$addBands(gedi)$addBands(xy)$sample(region = aoi, scale = 25, numPixels = 20000L, seed = 1L, tileScale = 4L)))
block <- paste(floor(tab$x / 5000), floor(tab$y / 5000))
set.seed(1); ub <- unique(block); fold <- setNames(sample(rep(1:5, length.out = length(ub))), ub)[block]
sets <- list(optical = c("B2", "B3", "B4", "B5", "B8", "B11", "B12", "NDVI", "NDMI"), SAR = c("VV", "VH", "VH_VV", "L_HH", "L_HV"))
sets$all <- c(sets$optical, sets$SAR, "elevation", "slope")
block_r2 <- function(v) {   # mean R² over 5 folds, each fold = a set of whole 5 km blocks
  mean(sapply(1:5, function(k) {
    tr <- fold != k
    m <- ranger(x = tab[tr, v], y = tab$height[tr], num.trees = 200, min.node.size = 5, seed = 1)
    p <- predict(m, tab[!tr, v])$predictions; o <- tab$height[!tr]
    1 - sum((o - p)^2) / sum((o - mean(o))^2)
  }))
}
print(rbind(`R2, 5 km blocks` = sapply(sets, block_r2),
            `R2, out-of-bag (optimistic)` = sapply(sets, function(v) ranger(x = tab[, v], y = tab$height, num.trees = 200, min.node.size = 5, seed = 1)$r.squared)))

fc <- X$addBands(gedi)$sample(region = aoi, scale = 25, numPixels = 20000L, seed = 1L, tileScale = 4L)$filter(ee$Filter$notNull(list("height")))
rf <- ee$Classifier$smileRandomForest(200L, minLeafPopulation = 5L, seed = 1L)$setOutputMode("REGRESSION")$train(fc, "height", X$bandNames())
vis <- list(min = 0, max = 30, palette = c("#ffffcc", "#78c679", "#006837"))
Map$centerObject(aoi, 10)
Map$addLayer(X$classify(rf), vis, "Predicted canopy height (m)") + Map$addLayer(gedi, vis, "GEDI rh98")
