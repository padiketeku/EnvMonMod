/**** Prac 05a — Bi-temporal change: post-classification comparison and YOUR transition matrix (topic C and AT4)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Inputs: STUDENT_NUMBER only. The script uses your tile (MY_TILE) and your change-detection years (MY_CHANGE_YEAR_A,
 *         MY_CHANGE_YEAR_B) from the MY ALLOCATION block, and builds its own training points from WorldCover.
 *         Optional: USE_MY_TRAINING = true trains on your own Prac 04a polygons instead (section 0).
 * Method: WorldCover 2021 training points or your Prac 04a polygons (7 classes) → Landsat 8/9 dry-season composites →
 *         Random Forest trained on the 2021 composite → classify YEAR_A and YEAR_B with that one model
 *         → cross-tabulate (from-class × to-class) areas → transition matrix and change map.
 * Your matrix is part of group topic C (AT2, AT3) if that is your topic, and of your AT4 oral (part 1).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how much of your tile changed from one land-cover class to another between YEAR_A and YEAR_B?
 *   It samples training points from ESA WorldCover 2021 in the same way as Prac 04a (same 7 classes, up to 300 points
 *   per class, seed 42), keeping only points inside a patch of a single class (or, with USE_MY_TRAINING = true, uses
 *   your own Prac 04a polygons). It trains a Random Forest on a 2021
 *   dry-season Landsat composite (the year of the labels), classifies the YEAR_A and YEAR_B composites with that one
 *   model, and counts the hectares in every from-class → to-class combination.
 *   The result is YOUR transition matrix (7 × 7) — record it in your results log.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in the MY ALLOCATION block (the same number as in prac00). There is no teaching-example
 *       switch: the script always runs on your tile and your change-detection years. Optional: in section 0 set
 *       USE_MY_TRAINING = true and paste your Prac 04a polygon asset ID into MY_TRAINING_ASSET.
 *   (3) Click Run.
 *   (4) Read the training points, accuracy and the transition matrix in the Console (right panel), turn layers on/off
 *       in the Map's Layers list, and start the export in the Tasks tab. Keep the exported CSV with your results log.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: composites for 2021, YEAR_A and YEAR_B; land cover for YEAR_A and YEAR_B; Tree cover → Cropland (red);
 *   any change (yellow); your tile outline; a legend. Tasks: the matrix (CSV) and the change map (asset, for prac04c).
 *   Console: your tile and years; tile area; training points per class; hold-out error matrix, overall accuracy and
 *   kappa; producer's and user's accuracy; the transition matrix (ha) as a table; classified area; persistence and
 *   gross change (% of classified area).
 *
 * DATA:
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 Level 2 surface reflectance, 30 m,
 *     dry season (May–Oct) of 2021, YEAR_A and YEAR_B. Landsat 9 data begin in late 2021.
 *   ESA/WorldCover/v200 — ESA WorldCover 2021, 10 m (training labels, remapped to 7 classes as in Prac 04a).
 *
 * LINKS:
 *   Prac page: pracs/prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md
 *   Assessment: Prac 05; AT2 and AT3, group topic C, and AT4 (your transition matrix).
 *
 * KEY GEE IDEAS:
 *   - Post-classification comparison: classify each date, then compare the maps pixel by pixel.
 *   - Encoding two maps as one image (from × 10 + to) so a grouped reducer can sum area per transition.
 *   - Server-side vs client-side: IDX/NAMES are JavaScript lists (client); groups and matrix are ee objects (server).
 *   - Exports run only when you start them in the Tasks tab.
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
// ---------- 0 Your tile, your change-detection years and the classes ----------
// This prac is about YOUR matrix, so this script always runs on your tile and your change-detection years from MY ALLOCATION.
// The only thing you may edit here is the optional TRAINING DATA setting below.
var AREA = MY_TILE;
var YEAR_A = MY_CHANGE_YEAR_A;   // the earlier year
var YEAR_B = MY_CHANGE_YEAR_B;   // the later year
var TRAIN_YEAR = 2021;        // the year of the training labels: the classifier is trained on this year's composite
// TRAINING DATA (the only optional setting in this script):
//   false = training points sampled from ESA WorldCover 2021 (default; nothing to prepare).
//   true  = YOUR OWN polygons drawn for your tile in Prac 04a and exported there as the asset prac04_my_polygons
//           (Prac 04, Activity 4.1 step 12). A tutor should check that the asset loads BEFORE the Week 6 lab.
var USE_MY_TRAINING = false;   // <-- EDIT (optional): true to train on your own Prac 04a polygons
var MY_TRAINING_ASSET = 'projects/YOUR_PROJECT/assets/prac04_my_polygons';   // <-- EDIT if true: paste your asset ID
// If the ID still contains YOUR_PROJECT the script warns you and uses WorldCover instead, so it never stops here.
var TRAINING_IS_MINE = USE_MY_TRAINING && MY_TRAINING_ASSET.indexOf('YOUR_PROJECT') === -1;
if (USE_MY_TRAINING && !TRAINING_IS_MINE) {
  print('⚠ USE_MY_TRAINING is true but MY_TRAINING_ASSET still contains YOUR_PROJECT. ' +
        'Paste your asset ID (Assets tab → click the asset → copy the Table ID). Using WorldCover training points instead.');
}
print('Running on', MY_TILE_ID);
print('Change-detection years: YEAR_A, YEAR_B', YEAR_A, YEAR_B);
// Size of your tile, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Tile area (ha)', AREA.area(10).divide(1e4).round());

// The 7 classes, as in Prac 04a. NAMES[i], IDX[i] and PAL[i] all describe class i.
var NAMES = ['Tree cover', 'Shrub/grass', 'Cropland', 'Built-up', 'Bare', 'Water', 'Mangrove'];
var IDX = [0, 1, 2, 3, 4, 5, 6];   // class numbers
var PAL = ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75'];   // map colours for classes 0–6
Map.centerObject(AREA, 12);

// ---------- 1 Composites (Landsat 8/9, dry season May–Oct) ----------
// One cloud-masked median composite per year. The dry season is used because it is mostly cloud-free in the NT
// and vegetation differences (woodland vs cleared land) are clearest.
function prep(img) {
  var qa = img.select('QA_PIXEL');
  // Bit 1 = dilated cloud, bit 3 = cloud, bit 4 = cloud shadow (as in every prac). Keep pixels where all three are off.
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  // Select six reflectance bands and give them readable names (blue, green, ...).
  var sr = img.select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'], ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
    .multiply(0.0000275).add(-0.2);   // Collection 2 scale factor and offset → surface reflectance (0–1)
  return sr.updateMask(mask);
}
function composite(year) {
  var med = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
    // median: robust to leftover cloud and shadow
    .filterBounds(AREA).filterDate(year + '-05-01', year + '-11-01').map(prep).median();
  // Note: Landsat 9 starts in late 2021; for years before 2021 the composite is Landsat 8 only.
  // Add three indices as extra predictors: NDVI (greenness), MNDWI (water), NDBI (built-up/bare).
  return med.addBands(med.normalizedDifference(['nir', 'red']).rename('NDVI'))
    .addBands(med.normalizedDifference(['green', 'swir1']).rename('MNDWI'))
    .addBands(med.normalizedDifference(['swir1', 'nir']).rename('NDBI'))
    .clip(AREA);
}
// The same recipe for all three years, so the model trained on 2021 sees the same kind of inputs in YEAR_A and YEAR_B.
var imgTrain = composite(TRAIN_YEAR), imgA = composite(YEAR_A), imgB = composite(YEAR_B);
var bands = imgA.bandNames();   // the 9 predictor bands (6 reflectance + 3 indices)
Map.addLayer(imgTrain, {bands: ['red', 'green', 'blue'], min: 0, max: 0.2}, 'Composite ' + TRAIN_YEAR + ' (training year)', false);
Map.addLayer(imgA, {bands: ['red', 'green', 'blue'], min: 0, max: 0.2}, 'Composite ' + YEAR_A, false);   // true colour
Map.addLayer(imgB, {bands: ['red', 'green', 'blue'], min: 0, max: 0.2}, 'Composite ' + YEAR_B, false);

// ---------- 2 Training points (WorldCover 2021 as in Prac 04a, or your own Prac 04a polygons) ----------
// Default labels: ESA WorldCover 2021 remapped to the 7 classes, exactly as in Prac 04a (section 2a there).
// WorldCover codes: 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water, 90 herbaceous wetland, 95 mangrove.
var wc = ee.ImageCollection('ESA/WorldCover/v200').first();   // v200 = the 2021 map (one image)
var fromCodes = [10, 20, 30, 40, 50, 60, 80, 90, 95];
var toCodes   = [0,  1,  1,  2,  3,  4,  5,  1,  6];   // each position pairs with fromCodes above
var labels = wc.remap(fromCodes, toCodes).rename('class');
// Purity filter (reduces mixed-pixel label errors): a 30 m Landsat pixel covers about 3 × 3 WorldCover pixels.
// countDistinct counts how many different classes occur in the 3 × 3 window around each 10 m pixel;
// reproject(wc.projection()) makes that window 3 × 3 WorldCover pixels. Only windows with ONE class are kept.
var nClasses3x3 = labels.reduceNeighborhood({reducer: ee.Reducer.countDistinct(),
  kernel: ee.Kernel.square({radius: 1, units: 'pixels'})}).reproject(wc.projection());
var pureLabels = labels.updateMask(nClasses3x3.eq(1)).clip(AREA);
// Up to 300 points PER class (seed 42, scale 10, as in Prac 04a). A class absent from your tile gets no points.
var points = pureLabels.stratifiedSample({
  numPoints: 300, classBand: 'class', region: AREA, scale: 10, seed: 42, geometries: true, tileScale: 4});
// Read the 2021 composite at each point (scale 30 = Landsat pixel) and add a random number for the 70/30 split.
var samples;
if (TRAINING_IS_MINE) {
  // Your polygons: class 0–6 as set in Prac 04a. The random number is given to each POLYGON (seed 42), so all pixels
  // of one polygon go to either training or testing, as in Prac 04a. Only polygons inside your tile are used.
  var myPolys = ee.FeatureCollection(MY_TRAINING_ASSET).filterBounds(AREA).randomColumn('r', 42);
  print('Your Prac 04a polygons inside your tile, per class (class number: count)', myPolys.aggregate_histogram('class'));
  // Every 30 m Landsat pixel whose centre lies inside a polygon becomes one sample. Very small polygons (under about
  // 60 m across) may contain no pixel centre and give no samples: check the table below.
  samples = imgTrain.sampleRegions({collection: myPolys, properties: ['class', 'r'], scale: 30, tileScale: 4});
} else {
  samples = imgTrain.sampleRegions({collection: points, properties: ['class'], scale: 30, tileScale: 4})
    .randomColumn('r', 42);   // random number 0–1 per point (seed 42 makes the split repeatable)
}
print('Training data from', TRAINING_IS_MINE ? 'your own Prac 04a polygons (' + MY_TRAINING_ASSET + '), split 70/30 by polygon'
                                             : 'ESA WorldCover 2021 (single-class 3 × 3 windows), split 70/30 by point');
// Self-check: how many points per class? Classes with few or no points will be mapped poorly or not at all.
var pointTable = ee.FeatureCollection(IDX.map(function(i) {
  return ee.Feature(null, {class_number: i, class_name: NAMES[i],
                           training_points: samples.filter(ee.Filter.eq('class', i)).size()});
}));
print(ui.Chart.feature.byFeature(pointTable, 'class_name', ['class_number', 'training_points']).setChartType('Table')
  .setOptions({title: 'Training points per class'}));

// ---------- 3 Train on the 2021 composite, 70/30 hold-out ----------
// Split the points 70 % training / 30 % testing, train a Random Forest and check its accuracy on the 30 % it has not seen.
var train = samples.filter(ee.Filter.lt('r', 0.7)), test = samples.filter(ee.Filter.gte('r', 0.7));
// 200 trees: a starting value
var rf = ee.Classifier.smileRandomForest({numberOfTrees: 200, seed: 1}).train(train, 'class', bands);
// errorMatrix(reference, predicted, order): IDX fixes the row/column order to classes 0–6, so the matrix is 7 × 7.
var cm = test.classify(rf).errorMatrix('class', 'classification', IDX);
print('Hold-out error matrix (' + TRAIN_YEAR + '): rows = reference 0–6, columns = predicted 0–6', cm);
print('Hold-out accuracy (' + TRAIN_YEAR + '): overall, kappa', cm.accuracy(), cm.kappa());   // overall accuracy is 0–1
print("Producer's and user's accuracy", cm.producersAccuracy(), cm.consumersAccuracy());   // one value per class, in IDX order
// This accuracy is measured against your training labels in 2021 (WorldCover, or your own polygons).
// It is not measured in YEAR_A or YEAR_B.

// ---------- 4 Classify both years ----------
// The same 2021 model is applied to YEAR_A and YEAR_B. Q: what assumption does this make, and when does it fail?
// Hint: think about whether the same class looks the same in all years (sensor, rainfall, fire, green-up).
var lcA = imgA.classify(rf).rename('lcA');
var lcB = imgB.classify(rf).rename('lcB');
Map.addLayer(lcA, {min: 0, max: 6, palette: PAL}, 'Land cover ' + YEAR_A, false);
Map.addLayer(lcB, {min: 0, max: 6, palette: PAL}, 'Land cover ' + YEAR_B, false);

// ---------- 5 Transition matrix ----------
// Every pixel gets a two-digit code: tens digit = YEAR_A class, units digit = YEAR_B class.
// A grouped reducer then sums the pixel areas (ha) for each code — that is the cross-tabulation.
var code = lcA.multiply(10).add(lcB).rename('code');   // e.g. 2 = Tree cover (0) → Cropland (2); 66 = Mangrove → Mangrove
// pixelArea() is m² per pixel; ÷ 1e4 = ha. group({groupField: 1}) sums band 0 (area) for each value of band 1 (code).
var grouped = ee.Image.pixelArea().divide(1e4).addBands(code).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'code'}),
  geometry: AREA, scale: 30, maxPixels: 1e10, tileScale: 4});   // scale 30 m = Landsat; maxPixels raised for big tiles
// Turn the list of {code, sum} groups into a FeatureCollection so it can be filtered by code.
var groups = ee.FeatureCollection(ee.List(grouped.get('groups')).map(function(d) { return ee.Feature(null, d); }));

// Area (ha) of transition i → j; 0 if that transition never occurs.
function cell(i, j) {
  var match = groups.filter(ee.Filter.eq('code', i * 10 + j));   // the group for transition i → j
  return ee.Number(ee.Algorithms.If(match.size().gt(0), match.first().get('sum'), 0));
}
// Column name, e.g. to_Tree_cover (characters other than letters become _).
function colName(j) { return 'to_' + NAMES[j].replace(/[^A-Za-z]/g, '_'); }
var COLS = IDX.map(colName);
// Build the matrix: one row (feature) per YEAR_A class, one column per YEAR_B class, plus totals.
// IDX.map and IDX.forEach are client-side loops that write the server-side lookups into each row.
var rows = IDX.map(function(i) {
  var props = {from_class: NAMES[i]};
  var rowTotal = ee.Number(0);
  IDX.forEach(function(j) {
    props[colName(j)] = cell(i, j).round();   // whole hectares
    rowTotal = rowTotal.add(cell(i, j));
  });
  props.row_total = rowTotal.round();   // = area of class i in YEAR_A
  return ee.Feature(null, props);
});
var totals = {from_class: 'Column total'};   // last row: area of each class in YEAR_B
var grandTotal = ee.Number(0);
IDX.forEach(function(j) {
  var colTotal = ee.Number(0);
  IDX.forEach(function(i) { colTotal = colTotal.add(cell(i, j)); });
  totals[colName(j)] = colTotal.round();
  grandTotal = grandTotal.add(colTotal);
});
totals.row_total = grandTotal.round();
rows.push(ee.Feature(null, totals));
var matrix = ee.FeatureCollection(rows);
// THIS IS YOUR TRANSITION MATRIX. Diagonal cells (Water → Water, ...) = persistence; off-diagonal cells = change.
// Cells are rounded to whole hectares, so a total can differ from the sum of its rounded cells by a few ha.
print(ui.Chart.feature.byFeature(matrix, 'from_class', COLS.concat(['row_total'])).setChartType('Table')
  .setOptions({title: 'Transition matrix (ha): rows = ' + YEAR_A + ', columns = ' + YEAR_B}));
print('Transition matrix (ha): rows = ' + YEAR_A + ', columns = ' + YEAR_B, matrix);   // the same, as a collection

// Persistence and gross change
// The diagonal codes (same class in both years) are i × 10 + i for every class: 0, 11, 22, 33, 44, 55, 66.
var DIAG = IDX.map(function(i) { return i * 10 + i; });
var stable = ee.Number(groups.filter(ee.Filter.inList('code', DIAG)).aggregate_sum('sum'));
var total = ee.Number(groups.aggregate_sum('sum'));   // area classified in BOTH years (ha)
// Self-check: this should be close to 'Tile area (ha)' above, less pixels with no clear image in either year.
print('Classified area, both years (ha)', total.round());
print('Persistence (% of classified area)', stable.divide(total).multiply(100));
print('Gross change (% of classified area)', ee.Number(100).subtract(stable.divide(total).multiply(100)));

// ---------- 6 Visualise ----------
// Where the changes are: one transition of interest in red, and every changed pixel in yellow (off by default).
var t2c = lcA.eq(0).and(lcB.eq(2)).selfMask();   // Tree cover (0) in YEAR_A and Cropland (2) in YEAR_B
Map.addLayer(t2c, {palette: 'red'}, 'Tree cover → Cropland');
Map.addLayer(lcA.neq(lcB).selfMask(), {palette: 'yellow'}, 'Any change', false);
// outline only
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'red', fillColor: '00000000'}), {}, 'My tile');
// Legend: one coloured box and class number + name per row (bottom-left of the Map).
var legend = ui.Panel({style: {position: 'bottom-left', padding: '6px'}});
NAMES.forEach(function(n, i) {   // client-side loop over the JavaScript list
  legend.add(ui.Panel([ui.Label('', {backgroundColor: PAL[i], padding: '8px', margin: '2px'}),
                       ui.Label(i + ' ' + n, {margin: '4px'})], ui.Panel.Layout.Flow('horizontal')));
});
Map.add(legend);

// ---------- 7 Export (keep with your results log) ----------
// Saves the transition matrix as a CSV (the default format) to the GEE_NT folder in Google Drive.
// selectors fixes the column order: from_class, the 7 'to_' columns, row_total.
// Go to the Tasks tab and click Run. Keep this CSV (and the printed Console table) with your results log.
Export.table.toDrive({collection: matrix, description: 'Prac05a_transition_matrix_' + YEAR_A + '_' + YEAR_B, folder: 'GEE_NT',
  selectors: ['from_class'].concat(COLS).concat(['row_total'])});
// The change map (1 = any change, 0 = no change) as an Earth Engine asset, for the area-adjusted accuracy of your
// change map in prac04c (MAP_SOURCE = 'change', Prac 05 Activity 5.1 step 8). 30 m, Australian Albers.
Export.image.toAsset({image: lcA.neq(lcB).rename('change').toByte(), description: 'Prac05a_change_asset_mytile',
  assetId: 'prac05a_change_mytile', region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10});

// Known error sources (see the prac page): labels come from another map (WorldCover) or from your own reading of the
// imagery (your polygons), not field data; the model is
// trained in 2021 and assumed to work unchanged in YEAR_A and YEAR_B; each map has its own errors, and they compound.
// Q: Which transition is largest after persistence? Is it real change or classification error? How would you tell?
// Q: If each map is 85 % accurate, roughly how accurate can the change map be? Why do errors compound?
// Q: Why is a cross-tabulation more informative than comparing the class totals in the two years?
// EXT: Train a separate model on YEAR_B (with your own YEAR_B points) and compare the matrices.
// EXT: Area-adjust the tree cover → cropland area itself: stratify by that transition (prac04c works on any 0/1 map asset).
