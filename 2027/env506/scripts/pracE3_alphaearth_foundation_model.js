/**** Extension E3 — Validating a geospatial foundation model: AlphaEarth satellite embeddings (NT)
 * Dataset: GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL — 64-band (A00–A63) unit-length embeddings, 10 m, annual 2017–2024,
 * produced by the AlphaEarth Foundations model from optical, SAR, lidar, climate and other inputs
 * (Brown et al. 2025, arXiv:2507.22291).
 * Steps of Activity E3.1: (1) explore, (2) unsupervised clustering, (3) few-shot classification vs spectral baseline,
 * (4) similarity search, (5) change detection — each VALIDATED against independent references.
 * Run entirely in the GEE Code Editor.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: are AlphaEarth embeddings useful and trustworthy for mapping the Darwin–Palmerston–Howard Springs area?
 *   Each pixel has a 64-number "summary" (embedding) of what the model learned about it in a year. The script clusters
 *   them, classifies land cover from very few labels (vs a Sentinel-2 baseline), finds pixels similar to a reference
 *   point, and detects change YEAR_A→YEAR_B — checking each result against WorldCover or Dynamic World, and
 *   (optionally) against points you digitise yourself.
 *   Map layer and Console labels start with the activity step they belong to (1–5); each section banner names its step.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) EDIT lines: USE_MY_TILE (RUN ON section: false = teaching example, true = your tile and your AlphaEarth years),
 *       TEACH_YEAR_A / TEACH_YEAR_B (teaching years, optional), refPoint (section 5, optional), and USE_MY_POINTS +
 *       MY_POINT_LAYERS (section 4b, your own validation points, optional).
 *   (3) Click Run. The learning curve trains 10 classifiers, so allow a minute or two.
 *   (4) Read the Console (band names, cluster × WorldCover table and its class key, Sentinel-2 scene count,
 *       learning-curve chart, change table), turn layers on/off in the Map's Layers list, and start the two exports
 *       in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map: AREA outline; embedding as RGB (1); k-means clusters (2, off); few-shot land-cover map (3, off); similarity
 *   to the reference point, pixels > 0.9 and the point itself (4, off); embedding similarity YEAR_A vs YEAR_B and
 *   changed pixels (5).
 *   Console: run settings and years; the 64 band names; cluster × WorldCover counts and the WorldCover class key;
 *   the Sentinel-2 scene count; a chart of overall accuracy vs labels per class for embeddings + kNN and
 *   Sentinel-2 + RF; (with USE_MY_POINTS) error matrix and accuracy against your own points; new built-up area (ha)
 *   split by whether the embedding flagged change.
 *
 * DATA:
 *   - GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL — AlphaEarth embeddings, 64 bands, 10 m, annual 2017–2024 (YEAR_A and YEAR_B used).
 *   - ESA/WorldCover/v200 — ESA WorldCover land cover, 10 m, 2021 only (labels and cluster check, whatever the years).
 *   - COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m, May–Sep of YEAR_B (spectral baseline).
 *   - GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ clear-sky score (cs_cdf) for Sentinel-2.
 *   - GOOGLE/DYNAMICWORLD/V1 — Dynamic World 'built' probability, 10 m, May–Oct of YEAR_A and YEAR_B (change check).
 *
 * LINKS: pracs/pracE3-geospatial-foundation-models-validating-alphaearth.md
 *   Feeds Extension E3 (optional extension; extra evidence for AT4).
 *
 * KEY GEE IDEAS:
 *   - Image band maths across all 64 bands (multiply then reduce('sum') = dot product per pixel).
 *   - Unsupervised (ee.Clusterer) vs supervised (ee.Classifier) learning; stratifiedSample for balanced labels.
 *   - errorMatrix and accuracy for validation; grouped reducers for cross-tabulation.
 *   - Server-side lists and map() to build a learning curve as a FeatureCollection.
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
// Teaching example: a rectangle around Darwin's urban area and rural fringe (Darwin–Palmerston–Howard Springs).
var TEACHING_AREA = ee.Geometry.Rectangle([130.80, -12.75, 131.30, -12.35]);
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Darwin–Palmerston–Howard Springs');
// Years. YEAR_A = the earlier (baseline) year, YEAR_B = the later year (embeddings, Sentinel-2 baseline, change).
// Teaching example: 2018 and 2024 (EDIT if you like). Your tile: your AlphaEarth years MY_ALPHA_PAIR (MY ALLOCATION).
// Allowed ranges: embeddings exist for 2017–2024. YEAR_B must be 2019–2024, because the Sentinel-2 composite
// (section 4) uses YEAR_B and Earth Engine's Sentinel-2 surface reflectance is not yet global for 2017–2018.
// YEAR_A must be earlier than YEAR_B.
var TEACH_YEAR_A = 2018;   // EDIT if you like: 2017–2023
var TEACH_YEAR_B = 2024;   // EDIT if you like: 2019–2024
var YEAR_A = USE_MY_TILE ? MY_ALPHA_PAIR[0] : TEACH_YEAR_A;
var YEAR_B = USE_MY_TILE ? MY_ALPHA_PAIR[1] : TEACH_YEAR_B;
print('Years: YEAR_A (baseline), YEAR_B (later)', YEAR_A, YEAR_B);
if (YEAR_A >= YEAR_B) {
  print('⚠ YEAR_A must be earlier than YEAR_B, or the change in section 6 runs backwards. Fix TEACH_YEAR_A / TEACH_YEAR_B.');
}
if (YEAR_B < 2019 || YEAR_B > 2024 || YEAR_A < 2017) {
  print('⚠ Years outside the allowed ranges: YEAR_A 2017–2023, YEAR_B 2019–2024. Results may be empty.');
}

// ---------- 1 Study area ----------
Map.centerObject(AREA, USE_MY_TILE ? 12 : 11);
Map.addLayer(ee.FeatureCollection(AREA).style({color: 'red', fillColor: '00000000', width: 2}), {}, 'AREA outline');

// ---------- 2 Data (activity step 1: explore) ----------
// Step 1 (explore): load one year of embeddings. The collection is stored as tiles, one per area per year.
var emb = ee.ImageCollection('GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL');
// embYear(): all tiles for year y (1 Jan to 1 Jan next year; end date exclusive) over AREA, joined by mosaic().
function embYear(y) {
  return emb.filterDate(ee.Date.fromYMD(y, 1, 1), ee.Date.fromYMD(y + 1, 1, 1)).filterBounds(AREA).mosaic().clip(AREA);
}
var e = embYear(YEAR_B);    // section 2: the later year's embeddings
var bands = e.bandNames();   // A00 … A63
print('Embedding bands', bands);
// Three of the 64 axes shown as red, green, blue. Values range about −1 to 1; ±0.3 is a display stretch.
Map.addLayer(e, {bands: ['A01', 'A16', 'A09'], min: -0.3, max: 0.3}, '1: Embedding ' + YEAR_B + ' (3 axes as RGB)');
// Q: The axes have no physical meaning (unlike bands). What does colour similarity mean here?

// ---------- 3 Unsupervised clustering (activity step 2) ----------
// Step 2: group pixels with similar embeddings into K clusters WITHOUT any labels (k-means), then check
// what the clusters correspond to in an independent land-cover map.
var K = 8;   // number of clusters — a starting value, test others
// sample(): 5,000 random pixels at 10 m (seed 1 = repeatable) to train the clusterer.
var training = e.sample({region: AREA, scale: 10, numPixels: 5000, seed: 1});
var clusterer = ee.Clusterer.wekaKMeans(K).train(training);
var clusters = e.cluster(clusterer);   // band 'cluster' with values 0 … K−1 (cluster numbers are labels, not ranks)
Map.addLayer(clusters.randomVisualizer(), {}, '2: k-means clusters (K=' + K + ')', false);   // random colour per cluster

// Validate clusters against ESA WorldCover: cross-tabulation
// For 5,000 new random pixels, count WorldCover classes (band 'Map') within each cluster.
// frequencyHistogram counts each value; group(groupField: 0) does this separately for each value of column 0 (cluster).
// KNOWN LIMITATION: ESA WorldCover v200 is a single 2021 map. It is used as the reference whatever YEAR_A and
// YEAR_B are, so where land cover changed between 2021 and YEAR_B the "reference" itself is out of date.
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().clip(AREA);
var xtab = clusters.addBands(wc).sample({region: AREA, scale: 10, numPixels: 5000, seed: 2})
  .reduceColumns(ee.Reducer.frequencyHistogram().group({groupField: 0, groupName: 'cluster'}), ['cluster', 'Map']);
print('2: Cluster × WorldCover class counts', xtab);
// The table above shows WorldCover class CODES; this key gives their names.
print('2: WorldCover class key (code: name)', ee.Dictionary({
  '10': 'Tree cover', '20': 'Shrubland', '30': 'Grassland', '40': 'Cropland', '50': 'Built-up',
  '60': 'Bare / sparse vegetation', '70': 'Snow and ice', '80': 'Permanent water bodies',
  '90': 'Herbaceous wetland', '95': 'Mangroves', '100': 'Moss and lichen'}));

// ---------- 4 Few-shot classification: embeddings vs Sentinel-2 spectral baseline (activity step 3) ----------
// Step 3: how many labels does each approach need? Train with 5 to 100 labels per class and compare
// embeddings + k-nearest-neighbour (kNN) against Sentinel-2 bands + Random Forest on the same test set.
// Labels: WorldCover 2021 merged to 6 classes (teaching labels — section 4b tests against your own points)
// remap(from, to): WorldCover codes 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water,
// 90 herbaceous wetland, 95 mangrove → our 6 classes. Codes not listed become masked.
var labels = wc.remap([10, 20, 30, 40, 50, 60, 80, 90, 95], [0, 1, 1, 2, 3, 4, 5, 1, 0]).rename('class');
// classes: 0 trees/mangrove, 1 grass/shrub/wetland, 2 cropland, 3 built, 4 bare, 5 water
// Sentinel-2 dry-season median of YEAR_B for the baseline. cs_cdf is Cloud Score+'s clear-sky score (0 = cloud,
// 1 = clear); ≥ 0.6 is a starting value — test others. ÷ 10000 converts stored integers to reflectance (0–1).
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var s2Col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA)
  .filterDate(YEAR_B + '-05-01', YEAR_B + '-10-01');
print('3: Sentinel-2 scenes in the May–Sep ' + YEAR_B + ' composite (must be > 0)', s2Col.size());
var s2 = s2Col
  .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each Sentinel-2 image
  .map(function(img) { return img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000); }).median()
  .select(['B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B11', 'B12']).clip(AREA);   // visible, red-edge, NIR, SWIR
var s2Bands = s2.bandNames();

// stratifiedSample: up to 400 points PER CLASS (balanced), with embedding, S2 and class values (seed 7 = repeatable).
// randomColumn adds 'r' (0–1, seed 9): r ≥ 0.6 → fixed test set (40 %); r < 0.6 → pool to draw training labels from.
// In a small area (your tile) some classes may have fewer than 400 points, or none at all.
// Two steps keep this quick (and stop the maps timing out): choose the points from the one-band label map, then
// read the embedding and S2 values only at those points (points with a masked value are dropped).
var poolPoints = labels.stratifiedSample({numPoints: 400, classBand: 'class', region: AREA,
  scale: 10, seed: 7, geometries: true, tileScale: 4});
var pool = e.addBands(s2).sampleRegions({collection: poolPoints, properties: ['class'], scale: 10,
  geometries: true, tileScale: 4}).randomColumn('r', 9);
var testSet = pool.filter(ee.Filter.gte('r', 0.6));
var trainPool = pool.filter(ee.Filter.lt('r', 0.6));

// Learning curve: n labels per class
var NS = [5, 10, 25, 50, 100];   // client-side list of training sizes per class
var curve = ee.FeatureCollection(NS.map(function(n) {
  // For each class 0–5 take n points (limit(n, 'r') = the n with the smallest 'r', i.e. a random n), then
  // flatten() joins the six per-class collections into one training set.
  var train = ee.FeatureCollection(ee.List.sequence(0, 5).map(function(c) {
    return trainPool.filter(ee.Filter.eq('class', c)).limit(n, 'r');
  })).flatten();
  var accE = test(ee.Classifier.smileKNN(3).train(train, 'class', bands));   // kNN, k = 3 nearest neighbours in embedding space
  var accS = test(ee.Classifier.smileRandomForest(100).train(train, 'class', s2Bands));   // RF with 100 trees on S2 bands
  return ee.Feature(null, {labels_per_class: n, embeddings_kNN: accE, s2_RF: accS});
}));
// test(): classify the test set, build a confusion (error) matrix of true 'class' vs predicted 'classification',
// and return overall accuracy (share of test points correct, 0–1). Declared here but usable above (JS hoisting).
function test(classifier) { return testSet.classify(classifier).errorMatrix('class', 'classification').accuracy(); }
print(ui.Chart.feature.byFeature(curve, 'labels_per_class', ['embeddings_kNN', 's2_RF'])
  .setOptions({title: '3: Overall accuracy vs number of training labels per class', hAxis: {title: 'labels per class', scaleType: 'log'},
               vAxis: {title: 'overall accuracy'}, pointSize: 4}));

// Map the embedding classifier trained with 25 labels per class across the whole AREA.
var train25 = ee.FeatureCollection(ee.List.sequence(0, 5).map(function(c) {
  return trainPool.filter(ee.Filter.eq('class', c)).limit(25, 'r'); })).flatten();
var fewShot = e.classify(ee.Classifier.smileKNN(3).train(train25, 'class', bands));
// Colours follow classes 0–5: trees, grass/shrub, cropland, built, bare, water.
Map.addLayer(fewShot, {min: 0, max: 5, palette: ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8']},
  '3: Few-shot map (25 labels/class, embeddings)', false);

// ---------- 4b Validation against YOUR OWN points (group poster / EXT; optional) ----------
// The accuracies above are measured against WorldCover, which is also where the training labels came from. Here you
// test the few-shot map ('3: Few-shot map (25 labels/class, embeddings)') against points your group digitised.
// How to make the points (see the prac page, Activity E3.2): with the Map's point tool draw about 20 points per
// class in AREA, one geometry layer per class. For each layer: settings (gear) → import as FeatureCollection →
// add a property named class with the class number (0 trees/mangrove, 1 grass/shrub/wetland, 2 cropland,
// 3 built, 4 bare, 5 water) → rename the layer (e.g. pts_trees). Then list the layer names in MY_POINT_LAYERS.
var USE_MY_POINTS = false;   // <-- EDIT: true once your point layers exist and are listed below
var MY_POINT_LAYERS = [];    // <-- EDIT: e.g. [pts_trees, pts_grass, pts_crop, pts_built, pts_bare, pts_water]
if (USE_MY_POINTS && MY_POINT_LAYERS.length > 0) {
  // merge() joins the layers into one collection; class is made an integer (errorMatrix needs whole numbers).
  var myPoints = ee.FeatureCollection(MY_POINT_LAYERS[0]);
  for (var i = 1; i < MY_POINT_LAYERS.length; i++) { myPoints = myPoints.merge(ee.FeatureCollection(MY_POINT_LAYERS[i])); }
  myPoints = myPoints.map(function(f) { return f.set('class', ee.Number(f.get('class')).int()); });
  print('4b: Your validation points per class', myPoints.aggregate_histogram('class'));
  // Read the few-shot map's class (band 'classification') under each point.
  var checked = fewShot.sampleRegions({collection: myPoints, properties: ['class'], scale: 10});
  var myMatrix = checked.errorMatrix('class', 'classification');
  print('4b: Points with a map value (points outside AREA or on masked pixels are dropped)', checked.size());
  print('4b: Error matrix vs your points (rows = your class, columns = map class, 0–5)', myMatrix);
  print('4b: Overall accuracy vs your points (0–1)', myMatrix.accuracy());
  print('4b: For comparison, overall accuracy vs WorldCover test set, 25 labels/class (0–1)',
    test(ee.Classifier.smileKNN(3).train(train25, 'class', bands)));
} else if (USE_MY_POINTS) {
  print('⚠ USE_MY_POINTS is true but MY_POINT_LAYERS is empty: list your imported point layers (section 4b).');
}

// ---------- 5 Similarity search (activity step 4) ----------
// Step 4: find all pixels whose embedding points in nearly the same direction as a reference location's.
// Click-free version: a reference pixel (edit the point — e.g. a mango orchard, a solar farm, a mangrove stand).
// With USE_MY_TILE = true the default reference is the centre of your tile; replace it with
// ee.Geometry.Point([longitude, latitude]) inside your tile to search for a feature of your choice.
var refPoint = USE_MY_TILE ? MY_TILE.centroid(10) : ee.Geometry.Point([131.05, -12.55]);   // EDIT: [longitude, latitude]
// Mean embedding within 30 m of the point (a few 10 m pixels), returned as a dictionary band name → value.
var refVec = e.reduceRegion({reducer: ee.Reducer.mean(), geometry: refPoint.buffer(30), scale: 10});
// Turn the 64 numbers into a constant 64-band image so it can be multiplied pixel by pixel.
var refImg = ee.Image.constant(bands.map(function(b) { return refVec.get(b); })).rename(bands);
// An average of unit vectors is slightly shorter than unit length, so rescale it to length 1 first.
refImg = refImg.divide(refImg.pow(2).reduce('sum').sqrt());
// Multiply band by band and sum = dot product of two unit vectors = cosine similarity (1 = same direction, 0 = unrelated).
var similarity = e.multiply(refImg).reduce('sum').rename('cosine');
Map.addLayer(similarity, {min: 0.5, max: 1, palette: ['black', 'yellow', 'white']}, '4: Similarity to reference point', false);
// 0.9 is a starting value — test others.
Map.addLayer(similarity.gt(0.9).selfMask(), {palette: 'magenta'}, '4: Pixels with similarity > 0.9', false);
Map.addLayer(refPoint, {color: 'cyan'}, '4: Reference point', false);

// ---------- 6 Change detection: dot product between years (activity step 5) ----------
// Step 5: the same pixel in two years. A dot product near 1 = the embedding barely changed; low = something changed.
var eA = embYear(YEAR_A);
var change = eA.multiply(e).reduce('sum').rename('dot_' + YEAR_A + '_' + YEAR_B);   // 1 = unchanged, low = changed
Map.addLayer(change, {min: 0.3, max: 1, palette: ['red', 'orange', 'white']}, '5: Embedding similarity ' + YEAR_A + ' vs ' + YEAR_B);
var changed = change.lt(0.7).selfMask();   // 0.7 is a starting value — test others
Map.addLayer(changed, {palette: 'red'}, '5: Changed (dot < 0.7)', false);
// Validate against Dynamic World 'built' change (an independent 10 m product).
// dwBuilt(y): mean Dynamic World 'built' probability over the May–Oct dry season of year y; > 0.5 = built (starting value).
var dwBuilt = function(y) { return ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(AREA)
  .filterDate(y + '-05-01', y + '-11-01').select('built').mean().gt(0.5); };
var newBuilt = dwBuilt(YEAR_B).and(dwBuilt(YEAR_A).not()).clip(AREA);   // built in YEAR_B but not in YEAR_A
// Area (ha) of new built-up land, grouped by the embedding change flag (band 1: 0 = not flagged, 1 = flagged).
// unmask(0) makes unflagged pixels 0 instead of masked so they are counted too. scale: 10 m; tileScale: 4 saves memory.
var hit = ee.Image.pixelArea().divide(1e4).updateMask(newBuilt).addBands(changed.unmask(0))
  .reduceRegion({reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'embedding_changed'}),
    geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 4});
print('5: New built-up ' + YEAR_A + '→' + YEAR_B + ' (DW), ha, split by embedding change flag (1 = detected)', hit);
// Self-check: total area of AREA in ha (a 20 km tile is 400 km² = about 40,000 ha). The new built-up total above
// (the two sums added) must be smaller than this.
print('5: AREA (ha)', AREA.area(10).divide(1e4));

// ---------- 7 Export ----------
// Learning-curve table as CSV, and the change image as a GeoTIFF, to Google Drive (start both in the Tasks tab).
// crs 'EPSG:3577' = GDA94 / Australian Albers (metres, valid for the whole NT); scale: 10 m = embedding resolution.
// Task names end in _example (teaching area) or _mytile (your tile).
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';
Export.table.toDrive({collection: curve, description: 'PracE3_learning_curve_' + RUN_TAG, folder: 'GEE_NT'});
Export.image.toDrive({image: change.float(), description: 'PracE3_embedding_change_' + RUN_TAG, folder: 'GEE_NT', region: AREA,
  scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});

// Q: Compare the embedding classifier with your Prac 04 Random Forest map and your Prac 09 habitat predictors: what is gained and lost?
// Q: How do the k-means clusters correspond to WorldCover classes? Which classes split or merge?
// Q: At 5–10 labels per class, which approach wins: embeddings + kNN or Sentinel-2 + RF? At 100? Why?
// Q: What fraction of new built-up land (DW) is flagged by the embedding change map? What else does it flag (fire, clearing, wet/dry year)?
// Q: Foundation models are trained on huge, mostly non-Australian datasets. What could go wrong in NT savanna and floodplains?
// EXT: Our labels come from WorldCover. Digitise 20 independent points per class in the Code Editor and re-validate (section 4b).
// EXT: Repeat the change analysis for your Daly tile (USE_MY_TILE = true) and compare with your Prac 06 clearing patches and Prac 05 LandTrendr loss year (omission/commission).
// EXT: Discuss transparency, reproducibility and accountability when an opaque embedding informs a regulatory decision.
