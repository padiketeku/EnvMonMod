# Extension E3 (R / rgee): validating AlphaEarth satellite embeddings
# R extra: learning curves with class::knn and ranger on embeddings pulled locally.
source("nt_common.R"); nt_init("YOUR-CLOUD-PROJECT")
library(ranger); library(class)

aoi <- ee$Geometry$Rectangle(c(130.80, -12.75, 131.30, -12.35))
emb <- ee$ImageCollection("GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL")
E <- function(y) emb$filterDate(paste0(y, "-01-01"), paste0(y + 1, "-01-01"))$filterBounds(aoi)$mosaic()$clip(aoi)
# Teaching example: 2018 vs 2024. For your allocation MY_ALPHA_PAIR ([2018, 2024], [2019, 2024], [2018, 2023] or
# [2019, 2023]) set YEAR_A, YEAR_B to your pair. AlphaEarth covers 2017–2024 only.
YEAR_A <- 2018L; YEAR_B <- 2024L   # <-- edit for your MY_ALPHA_PAIR
eB <- E(YEAR_B); eA <- E(YEAR_A); A <- sprintf("A%02d", 0:63)

wc <- ee$ImageCollection("ESA/WorldCover/v200")$first()$clip(aoi)
labels <- wc$remap(c(10L, 20L, 30L, 40L, 50L, 60L, 80L, 90L, 95L), c(0L, 1L, 1L, 2L, 3L, 4L, 5L, 1L, 0L))$rename("class")   # integers (L), as in the Python version: R numbers are otherwise sent as floats
s2 <- s2_sr(aoi, paste0(YEAR_B, "-05-01"), paste0(YEAR_B, "-10-01"))$median()$select(c("B2", "B3", "B4", "B5", "B6", "B7", "B8", "B11", "B12"))
pool <- na.omit(fc_df(eB$addBands(s2)$addBands(labels)$stratifiedSample(numPoints = 400L, classBand = "class",
                                                                         region = aoi, scale = 10, seed = 7L, tileScale = 4L)))
set.seed(9); te_i <- sample(nrow(pool), round(0.4 * nrow(pool))); te <- pool[te_i, ]; trp <- pool[-te_i, ]
trp <- trp[sample(nrow(trp)), ]   # shuffle, so slice_head(n) per class is a random n (as limit(n, "r") in the .js)
S2B <- c("B2", "B3", "B4", "B5", "B6", "B7", "B8", "B11", "B12")
curve <- do.call(rbind, lapply(c(5, 10, 25, 50, 100), function(n) {
  tr <- trp %>% group_by(class) %>% slice_head(n = n) %>% ungroup()
  accE <- mean(knn(tr[, A], te[, A], factor(tr$class), k = 3) == te$class)
  rf <- ranger(x = tr[, S2B], y = factor(tr$class), num.trees = 100, seed = 1)
  accS <- mean(predict(rf, te[, S2B])$predictions == te$class)
  data.frame(labels_per_class = n, embeddings_kNN = accE, s2_RF = accS)
}))
print(curve)
ggplot(tidyr::pivot_longer(curve, -labels_per_class), aes(labels_per_class, value, colour = name)) +
  geom_line() + geom_point() + scale_x_log10() + labs(y = "Overall accuracy", colour = NULL) + theme_minimal()

clusters <- eB$cluster(ee$Clusterer$wekaKMeans(8L)$train(eB$sample(region = aoi, scale = 10, numPixels = 5000L, seed = 1L)))
change <- eA$multiply(eB)$reduce("sum")
Map$centerObject(aoi, 11)
Map$addLayer(clusters$randomVisualizer(), list(), "k-means") +
  Map$addLayer(change, list(min = 0.3, max = 1, palette = c("red", "orange", "white")), paste("Similarity", YEAR_A, "vs", YEAR_B))
