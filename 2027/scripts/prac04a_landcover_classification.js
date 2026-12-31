/**** Prac 04a — Land cover classification: Random Forest and SVM (Darwin–Litchfield, NT, or your Daly tile)
 * Predictors: Sentinel-2 dry + late-wet season composites, indices, terrain.
 * Reference labels: by default sampled from ESA WorldCover 2021 (a TEACHING SHORTCUT).
 * Better practice: digitise your own training polygons (section 2b, setting USE_MY_POLYGONS) or use field data.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how well can two machine-learning classifiers map land cover, and which inputs matter most? It builds
 *   Sentinel-2 composites for the 2021 dry and late-wet seasons plus terrain, samples 7-class labels, trains
 *   Random Forest (RF) and SVM, compares their accuracy on held-out points, and maps the classes and their areas.
 *   Teaching example: Darwin–Litchfield. With USE_MY_TILE = true the whole workflow runs on your own 20 km Daly tile.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Settings (RUN ON block, below MY ALLOCATION): USE_MY_TILE (false = teaching example, true = your tile) and
 *       USE_MY_POLYGONS (false = WorldCover sample, true = your own drawn polygons, section 2b). No asset paths to edit.
 *   (3) Click Run (the first run can take a minute or two).
 *   (4) Read accuracy tables and the importance chart in the Console (right panel), turn layers on/off in the Map's
 *       Layers list, and start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: Study area outline; S2 dry-season true colour; Reference (remapped WorldCover); SVM;
 *   Random Forest; plus a legend.
 *   Console: the area the script runs on; predictor band names; training/testing counts and points per class; for each
 *   classifier the confusion matrix, overall accuracy, kappa, producer's and user's accuracy and F1 (with
 *   USE_MY_POLYGONS = true also the WorldCover-trained RF for comparison); an RF variable importance chart;
 *   RF area per class (ha) with the study-area size for a self-check.
 *
 * DATA:
 *   COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m, Mar–Apr and May–Sep 2021.
 *   GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ per-pixel cloud scores for Sentinel-2 (band cs_cdf).
 *   NASA/NASADEM_HGT/001 — NASADEM elevation, 30 m (≈ 1 arc-second); slope derived from it.
 *   ESA/WorldCover/v200 — ESA WorldCover 2021 land cover, 10 m (used as reference labels).
 *
 * LINKS:
 *   Prac page: pracs/prac04-land-cover-mapping-and-landscape-metrics.md
 *   Assessment: Prac 04; AT2 and AT3, group topic B, and AT4 (run with USE_MY_TILE = true). Prac 05a builds its own WorldCover training points,
 *   so nothing from this script is needed for Prac 05a, unless you choose to train Prac 05a on your own polygons
 *   (optional export (c) in section 6).
 *
 * KEY GEE IDEAS:
 *   - Supervised classification: sample predictors at labelled points, train(), then classify() the image.
 *   - Accuracy assessment with errorMatrix() on an independent (held-out) test set.
 *   - Cloud masking with Cloud Score+ via linkCollection(), then a median composite.
 *   - Grouped reducers: area per class in one reduceRegion call.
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
var TEACHING_AREA = ee.Geometry.Rectangle([130.60, -13.10, 131.20, -12.40]);   // Darwin to Litchfield NP, about 65 × 78 km
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Darwin–Litchfield');
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // added to export names
// Year: the predictors are always from 2021, the year of the WorldCover labels, for the example and for your tile.
// Training labels: false = sampled from WorldCover (section 2a). true = your own polygons drawn on the Map (section 2b).
var USE_MY_POLYGONS = false;   // <-- EDIT: true once you have drawn your polygons (steps on the prac page)

// ---------- 1 Study area ----------
// AREA is either the Darwin–Litchfield rectangle or your 20 km tile (a 20 km tile is 400 km² = 40,000 ha).
// Its outline is drawn on top of the other layers in section 5 ('Study area outline').
Map.centerObject(AREA, USE_MY_TILE ? 12 : 10);
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// ---------- 2 Data: predictors ----------
// Predictors are the layers the classifier learns from: reflectance in two seasons, three indices per season, and terrain.
// Two seasons help separate classes that look alike in one season (e.g. grass is green in the wet, brown in the dry).
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
function s2Composite(start, end) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(AREA).filterDate(start, end)   // only scenes over the study area in the date window
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each Sentinel-2 image
    .map(function(img) {
      // cs_cdf runs 0 (cloudy) to 1 (clear). Keep pixels ≥ 0.6 — a starting value; test others.
      return img.updateMask(img.select('cs_cdf').gte(0.6))
        .select(['B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B11', 'B12']).divide(10000);   // ÷ 10000 → reflectance (0–1)
    }).median();   // per-pixel median of clear observations: removes leftover cloud and shadow outliers
}
var dry = s2Composite('2021-05-01', '2021-10-01');   // May–Sep (end date exclusive)
var wet = s2Composite('2021-03-01', '2021-05-01');   // late wet season: still green, fewer clouds than Jan

// Adds NDVI (greenness), MNDWI (open water) and NDBI (built-up/bare) and tags every band name with the season.
function addIndices(img, suffix) {
  var ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI' + suffix);     // (NIR − red) / (NIR + red)
  var mndwi = img.normalizedDifference(['B3', 'B11']).rename('MNDWI' + suffix);  // (green − SWIR) / (green + SWIR)
  var ndbi = img.normalizedDifference(['B11', 'B8']).rename('NDBI' + suffix);    // (SWIR − NIR) / (SWIR + NIR)
  return img.rename(img.bandNames().map(function(b) { return ee.String(b).cat(suffix); }))   // e.g. B4 → B4_dry
    .addBands([ndvi, mndwi, ndbi]);
}
var dem = ee.Image('NASA/NASADEM_HGT/001').select('elevation');   // metres above sea level
var slope = ee.Terrain.slope(dem);   // degrees
var predictors = addIndices(dry, '_dry').addBands(addIndices(wet, '_wet'))
  .addBands(dem).addBands(slope).clip(AREA);   // 26 bands in total
var bands = predictors.bandNames();
print('Predictor bands', bands);

Map.addLayer(dry.clip(AREA), {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.25}, 'S2 dry season 2021');   // true colour (red, green, blue)

// ---------- 2a Reference labels from ESA WorldCover (teaching shortcut) ----------
// Training needs labelled pixels. Here labels are borrowed from an existing global map, which is quick but means
// we measure agreement with WorldCover, not true accuracy (see the EXT question).
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().clip(AREA);   // v200 = the 2021 map (one image)
// Merge to 7 classes: 0 tree, 1 shrub/grass, 2 cropland, 3 built, 4 bare, 5 water, 6 mangrove (+ wetland herb -> 1)
// WorldCover codes: 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water, 90 herbaceous wetland, 95 mangrove.
// Codes not listed (e.g. 70 snow, 100 moss) become masked by remap().
var fromCodes = [10, 20, 30, 40, 50, 60, 80, 90, 95];
var toCodes   = [0,  1,  1,  2,  3,  4,  5,  1,  6];   // each position pairs with fromCodes above
var labels = wc.remap(fromCodes, toCodes).rename('class');
var classNames = ['Tree cover', 'Shrub/grass', 'Cropland', 'Built-up', 'Bare', 'Water', 'Mangrove'];   // index = class number
var CLASS_IDS = [0, 1, 2, 3, 4, 5, 6];   // fixes the row/column order of every error matrix (always 7 × 7)
var palette = ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75'];

// Stratified sampling takes up to 300 points PER class, so rare classes (built-up, mangrove) are not swamped by trees.
// A class that does not occur in the study area simply gets no points.
// scale 10 = Sentinel-2 pixel size; seed makes the sample repeatable; tileScale 4 splits the work to avoid memory errors.
// Two steps keep this quick (and stop the classified map timing out): (1) choose the points from the one-band
// label map, which is cheap; (2) read the 26 predictor values only at those points. Points where a predictor is
// masked (e.g. no clear image) are dropped by sampleRegions, so a class can end up with slightly fewer than 300.
var wcPoints = labels.stratifiedSample({
  numPoints: 300, classBand: 'class', region: AREA, scale: 10, seed: 42, geometries: true,
  tileScale: 4
});
var wcSamples = predictors.sampleRegions({collection: wcPoints, properties: ['class'], scale: 10,
  geometries: true, tileScale: 4})
  .randomColumn('rand', 7);   // adds a uniform random number 0–1 to each point (seed 7), used for the 70/30 split

// ---------- 2b Alternative: your own digitised polygons (USE_MY_POLYGONS = true) ----------
// Better practice: label polygons yourself from imagery or field visits. Draw them with the Map's geometry tools
// (step-by-step instructions are on the prac page) INSIDE the 'Study area outline': one geometry layer per class,
// imported as a FeatureCollection and named EXACTLY as listed here (you only need the classes present in your area):
//   tree = Tree cover (0)    shrubgrass = Shrub/grass (1)    cropland = Cropland (2)    built = Built-up (3)
//   bare = Bare (4)          water = Water (5)               mangrove = Mangrove (6)
// The script sets each polygon's 'class' from its layer name, so a missing or mistyped 'class' property cannot break it.
// typeof checks whether a layer with that name exists, so layers you have not drawn are skipped without an error.
var myLayers = [];   // pairs of [drawn layer, class number]
if (USE_MY_POLYGONS) {
  if (typeof tree !== 'undefined') myLayers.push([tree, 0]);
  if (typeof shrubgrass !== 'undefined') myLayers.push([shrubgrass, 1]);
  if (typeof cropland !== 'undefined') myLayers.push([cropland, 2]);
  if (typeof built !== 'undefined') myLayers.push([built, 3]);
  if (typeof bare !== 'undefined') myLayers.push([bare, 4]);
  if (typeof water !== 'undefined') myLayers.push([water, 5]);
  if (typeof mangrove !== 'undefined') myLayers.push([mangrove, 6]);
  if (myLayers.length === 0) {
    print('⚠ USE_MY_POLYGONS is true but no layer named tree, shrubgrass, cropland, built, bare, water or mangrove ' +
          'was found. Using the WorldCover sample instead.');
  }
}
var USING_MY_POLYGONS = myLayers.length > 0;   // true only if at least one drawn layer was found

var samples;
if (USING_MY_POLYGONS) {
  // Join all drawn layers into one collection, labelling every polygon with the class number of its layer.
  var myPolygons = ee.FeatureCollection([]);
  myLayers.forEach(function(pair) {   // client-side loop over the layers found above
    myPolygons = myPolygons.merge(ee.FeatureCollection(pair[0]).map(function(f) { return f.set('class', pair[1]); }));
  });
  // The random number is given to each POLYGON, so all pixels of one polygon end up either in training or in testing.
  // (Neighbouring pixels of one polygon are nearly identical; splitting them would make the test far too easy.)
  myPolygons = myPolygons.filterBounds(AREA).randomColumn('rand', 7);
  print('Your polygons per class (class number: count)', myPolygons.aggregate_histogram('class'));
  // Every 10 m pixel inside each polygon becomes a point carrying that polygon's 'class' and 'rand'.
  samples = predictors.sampleRegions({collection: myPolygons, properties: ['class', 'rand'], scale: 10,
    geometries: true, tileScale: 4});
} else {
  samples = wcSamples;
}

// 70/30 split: 70 % of points train the models, 30 % are held back to test them.
var train = samples.filter(ee.Filter.lt('rand', 0.7));
var test = samples.filter(ee.Filter.gte('rand', 0.7));
print('Training labels from', USING_MY_POLYGONS ? 'your drawn polygons (split 70/30 by polygon)'
                                                : 'WorldCover 2021 sample (split 70/30 by point)');
print('Training / testing points', train.size(), test.size());
print('Points per class (class number: count)', samples.aggregate_histogram('class'));

// ---------- 3 Classifiers ----------
// Two classifiers learn the link between predictor values and class labels from the training points.
// RF = many decision trees voting; SVM = finds boundaries between classes in predictor space.
var rf = ee.Classifier.smileRandomForest({numberOfTrees: 200, seed: 1})   // 200 trees: a starting value; test others
  .train({features: train, classProperty: 'class', inputProperties: bands});

// SVM is sensitive to scale: standardise predictors to z-scores (value − mean) / SD.
// Standardising puts every band on the same footing (z-score), so elevation in metres does not outweigh reflectance.
// The means and SDs come from the TRAINING points (standard practice: the test points play no part), which is also
// quick; computing them over the whole study area made the SVM map time out.
var means = ee.Image.constant(bands.map(function(b) { return train.aggregate_mean(b); })).rename(bands);
var sds = ee.Image.constant(bands.map(function(b) { return train.aggregate_total_sd(b); })).rename(bands);
var predictorsZ = predictors.subtract(means).divide(sds);   // z = (value − mean) / SD for every band
// Re-sample the standardised image at the same points, keeping each point's class and its 'rand' value,
// so the SVM uses the same 70/30 split as RF.
var samplesZ = predictorsZ.sampleRegions({
  collection: samples.select(['class', 'rand']), properties: ['class', 'rand'], scale: 10, tileScale: 4});
var trainZ = samplesZ.filter(ee.Filter.lt('rand', 0.7));
var testZ = samplesZ.filter(ee.Filter.gte('rand', 0.7));
// RBF kernel with gamma 0.05 and cost 10: starting values — test others (see the EXT on grid search).
var svm = ee.Classifier.libsvm({kernelType: 'RBF', gamma: 0.05, cost: 10})
  .train({features: trainZ, classProperty: 'class', inputProperties: bands});

// ---------- 4 Accuracy assessment ----------
// Each classifier predicts the class of the held-out test points; the error (confusion) matrix compares predicted
// with reference labels. The function prints the standard accuracy measures to the Console.
// CLASS_IDS fixes the order, so every matrix is 7 × 7 (rows and columns 0–6) even if a class has no test points.
function assess(classifier, testSet, name) {
  var cm = testSet.classify(classifier).errorMatrix('class', 'classification', CLASS_IDS);   // reference, predicted
  print(name + ' confusion matrix (rows = reference, cols = predicted)', cm);
  print(name + ' overall accuracy', cm.accuracy());   // proportion of test points correct (0–1)
  print(name + ' kappa', cm.kappa());   // agreement beyond what chance would give
  // per class: how much of the real class was found
  print(name + " producer's accuracy (1 - omission)", cm.producersAccuracy());
  print(name + " user's accuracy (1 - commission)", cm.consumersAccuracy());     // per class: how reliable the mapped class is
  print(name + ' F1 per class', cm.fscore());   // balance of producer's and user's accuracy
  return cm;
}
var cmRF = assess(rf, test, 'RF');
var cmSVM = assess(svm, testZ, 'SVM');   // the SVM is tested on the standardised test points

// Comparison (only with your own polygons): the same RF trained on the WorldCover sample, tested two ways.
// "WorldCover test points" = the accuracy you got with USE_MY_POLYGONS = false.
// "your polygon test points" = the same test points as 'RF' above, so these two can be compared directly.
if (USING_MY_POLYGONS) {
  var rfWC = ee.Classifier.smileRandomForest({numberOfTrees: 200, seed: 1})
    .train({features: wcSamples.filter(ee.Filter.lt('rand', 0.7)), classProperty: 'class', inputProperties: bands});
  assess(rfWC, wcSamples.filter(ee.Filter.gte('rand', 0.7)), 'RF-WorldCover (WorldCover test points)');
  assess(rfWC, test, 'RF-WorldCover (your polygon test points)');
}

// Variable importance: how much each predictor helped the RF trees split the classes. Turned into a table for charting.
var importance = ee.Dictionary(rf.explain().get('importance'));
var impFc = ee.FeatureCollection(importance.keys().map(function(k) {
  return ee.Feature(null, {band: k, importance: importance.get(k)});   // one row per band
})).sort('importance', false);   // most important first
print(ui.Chart.feature.byFeature(impFc, 'band', 'importance').setChartType('BarChart')
  .setOptions({title: 'Random Forest variable importance', legend: {position: 'none'}}));

// ---------- 5 Visualise ----------
// Show each classified map with the same colours as the reference so they are easy to compare (toggle in Layers).
var vis = {min: 0, max: 6, palette: palette};   // class 0–6 → the 7 colours
var classRF = predictors.classify(rf);   // classify every pixel in the study area
Map.addLayer(labels, vis, 'Reference: WorldCover (remapped)', false);
Map.addLayer(predictorsZ.classify(svm), vis, 'SVM', false);   // SVM must classify the standardised image
Map.addLayer(classRF, vis, 'Random Forest');
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)

// Legend
// A small panel in the bottom-left of the Map: one coloured box and class name per row.
var legend = ui.Panel({style: {position: 'bottom-left', padding: '6px'}});
classNames.forEach(function(n, i) {   // client-side loop over the JavaScript list
  legend.add(ui.Panel([ui.Label('', {backgroundColor: palette[i], padding: '8px', margin: '2px'}),
                       ui.Label(i + ' ' + n, {margin: '4px'})], ui.Panel.Layout.Flow('horizontal')));
});
Map.add(legend);

// Mapped area per class (ha)
// pixelArea() gives m² per pixel; ÷ 1e4 = hectares. The grouped reducer sums band 0 (area) for each value of band 1 (class).
// Your tile is counted at 10 m (the map's pixel size). The teaching example (~50 million 10 m pixels) is too large to
// classify within the Console's time limit, so it is counted at 30 m: the areas are close, not exact. For exact
// 10 m areas of a large area, export the map (section 6) and count its pixels.
var AREA_SCALE = USE_MY_TILE ? 10 : 30;   // metres
var areaByClass = ee.Image.pixelArea().divide(1e4).addBands(classRF).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}),
  geometry: AREA, scale: AREA_SCALE, maxPixels: 1e11, tileScale: 4});
// Turn the list of {class, sum} groups into a table with class names.
var areaTable = ee.FeatureCollection(ee.List(areaByClass.get('groups')).map(function(d) {
  d = ee.Dictionary(d);
  var c = ee.Number(d.get('class')).int();
  return ee.Feature(null, {'class': c, class_name: ee.List(classNames).get(c), area_ha: ee.Number(d.get('sum')).round()});
}));
print(ui.Chart.feature.byFeature(areaTable, 'class_name', ['area_ha']).setChartType('Table')
  .setOptions({title: 'Mapped area by class (ha), RF, counted at ' + AREA_SCALE + ' m'}));
// Self-check: this total should be close to 'Study area (ha)' printed in section 1; it is smaller where a
// predictor has no data (e.g. no clear Sentinel-2 image), because those pixels are not classified.
print('Total mapped area (ha), RF', areaTable.aggregate_sum('area_ha'));

// ---------- 6 Export ----------
// Start these in the Tasks tab.
// (a) The RF map as a GeoTIFF in the GEE_NT folder of your Google Drive.
// toByte() stores classes 0–6 compactly; EPSG:3577 = Australian Albers, an equal-area projection valid for the whole NT.
Export.image.toDrive({image: classRF.toByte(), description: 'Prac04a_RF_landcover_2021_' + RUN_TAG, folder: 'GEE_NT',
  region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});
// (b) Your tile only (USE_MY_TILE = true): the RF map as an Earth Engine asset named prac04_landcover_mytile.
// Optional input to Prac 04b (setting LC_SOURCE = 'my_prac04_map') for your landscape metrics.
// pyramidingPolicy 'mode' keeps class numbers intact when the map is viewed zoomed out.
if (USE_MY_TILE) {
  Export.image.toAsset({image: classRF.toByte(), description: 'Prac04a_RF_landcover_asset_mytile',
    assetId: 'prac04_landcover_mytile', region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11,
    pyramidingPolicy: {'.default': 'mode'}});
}
// (c) Your tile AND your own polygons (USE_MY_TILE = true and USE_MY_POLYGONS = true): your drawn polygons, each with
// its 'class' number 0–6, as an Earth Engine table asset named prac04_my_polygons. Optional input to Prac 05a
// (setting USE_MY_TRAINING = true) if you want your Prac 05a matrix trained on your own labels. Draw them on the
// 'S2 dry season 2021' layer: Prac 05a trains on 2021 imagery too. An existing asset is not overwritten:
// delete the old prac04_my_polygons in the Assets tab before exporting again.
if (USE_MY_TILE && USING_MY_POLYGONS) {
  Export.table.toAsset({collection: myPolygons.select(['class']), description: 'Prac04a_my_polygons_asset',
    assetId: 'prac04_my_polygons'});
}

// Q: Which classifier has the highest overall accuracy? Which classes are confused most, and why (spectrally)?
// Q: Which predictors does RF rank highest? Does the wet-season composite help?
// Q: Why must SVM inputs be standardised but RF inputs need not be?
// EXT: Our labels come from another map (WorldCover), so we are measuring agreement, not accuracy. Critique this.
// EXT: Tune RF (numberOfTrees, variablesPerSplit) and SVM (gamma, cost) by grid search; report the validation curve.
// Q: Activity 4.3 (prac04c) estimates accuracy from an independent random sample of your map. Why can it differ from the hold-out accuracy here?
// EXT: Test spatial autocorrelation: split train/test by spatial blocks (e.g. 5 km grid) and compare accuracy.
