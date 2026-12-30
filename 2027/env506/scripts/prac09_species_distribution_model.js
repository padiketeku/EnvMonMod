/**** Prac 09 — Habitat suitability / species distribution model: Gouldian finch (Erythrura gouldiae), NT
 * Presence data: Atlas of Living Australia (ala.org.au) → download occurrences (CSV), keep records since 2000 with
 *   coordinate uncertainty < 1 km. Upload to GEE: Assets → NEW → CSV file → in Advanced options set the X column to
 *   decimalLongitude and the Y column to decimalLatitude → copy the asset ID into FINCH_ASSET (SETTINGS section).
 *   The prac page (Activity 9.1) gives the ALA download steps one by one.
 * Models: Random Forest (probability) and Maxent (ee.Classifier.amnhMaxent) with background points.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: where in the NT is habitat suitable for the endangered Gouldian finch (or your assigned species)?
 *   Links ALA presence records to climate, vegetation, fire and water layers, compares them with background points
 *   drawn from the modelling region (the records' bounding box + 150 km, clipped to the NT), and fits two models
 *   (Random Forest and Maxent). It maps suitability (0–1), tests the models with a random split and with
 *   spatial-block cross-validation, and summarises suitability in AREA (the Daly catchment, or your tile).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Upload the presence data (prac page, Activity 9.1), then EDIT FINCH_ASSET in the SETTINGS section:
 *       Code Editor → Assets tab → click the uploaded asset → copy its ID (it looks like
 *       projects/YOUR_PROJECT/assets/gouldian_finch_ALA) and paste it between the quotes.
 *   (3) Click Run. The script stops at the mute marker below section 2 (a line holding only "/*"), so the first
 *       Run shows only the record counts and the modelling region. Check the counts, then delete that "/*" line
 *       and click Run again for the models. The cross-validation in 4c trains five extra models: allow a few minutes.
 *   (4) Read the Console, turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *   Other settings (SETTINGS section): USE_MY_TILE (area for the suitability summary), USE_MY_SPECIES and
 *   MY_SPECIES_ASSET (your assigned species), and the model-test settings BACKGROUND,
 *   TARGET_GROUP_ASSET, DROP_PREDICTORS and MAXENT_FEATURES.
 *
 * WHAT YOU WILL SEE:
 *   First Run (mute marker in place): Console: species modelled, records in the asset, records inside the NT, and
 *   a status line; Map: the records and the modelling region.
 *   After deleting the mute marker: Map: Suitability — Random Forest; Suitability — Maxent (off); thinned presences
 *   (red); presences with their fold number (4c, off; click with the Inspector to see 'fold'); AREA outline.
 *   Console: presences with predictor values and thinned presence counts; background count; test AUC and ROC curve
 *   for RF and Maxent; spatial-block AUC per fold and its mean; RF variable importance bar chart; mean suitability
 *   and share above 0.5 in AREA.
 *
 * DATA:
 *   - Your uploaded asset: presences of the species from the Atlas of Living Australia (points, since 2000).
 *   - FAO/GAUL/2015/level1 — state boundaries (NT outline).
 *   - WWF/HydroATLAS/v1/Basins/level05 — Daly catchment outline (from the MY ALLOCATION block).
 *   - WORLDCLIM/V1/BIO — WorldClim bioclimatic variables, ~1 km, 1960–1990 climate averages.
 *   - NASA/NASADEM_HGT/001 — NASADEM elevation, 30 m.
 *   - MODIS/061/MOD13A3 — MODIS monthly NDVI, 1 km, 2015–2024.
 *   - MODIS/061/MOD44B — MODIS yearly percent tree cover, 250 m, 2015–2024.
 *   - MODIS/061/MCD64A1 — MODIS monthly burned area (BurnDate), 500 m, 2005–2024.
 *   - JRC/GSW1_4/GlobalSurfaceWater ('occurrence') — 30 m, 1984–2021.
 *   All predictors are resampled to 1 km (SCALE) in EPSG:3577.
 *
 * LINKS: pracs/prac09-species-distribution-modelling-gouldian-finch.md
 *   (course repository). Feeds Prac 09 (Activities 9.1–9.3) and AT4 (option (e), habitat suitability: Activity 9.3).
 *
 * KEY GEE IDEAS:
 *   - Building a multi-band predictor stack and fixing its projection and scale (reproject).
 *   - sampleRegions (values at points) vs sample (values at random pixels); distinct() to thin points.
 *   - Classifiers in PROBABILITY mode (Random Forest, Maxent) and classify() for maps and tables.
 *   - Server-side lists, arrays and map() to compute ROC curves and AUC.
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
// AREA is only used for the suitability summary in section 5b (mean suitability and share above 0.5).
// Teaching example: the whole Daly River catchment (MY_DALY, from the MY ALLOCATION block).
var TEACHING_AREA = MY_DALY;
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Daly River catchment');

// ---------- SETTINGS: species, presence asset and model tests ----------
// Species. false = Gouldian finch (the teaching example). true = your assigned species:
// upload its ALA records the same way and paste the asset ID into MY_SPECIES_ASSET.
var USE_MY_SPECIES = false;   // <-- EDIT: true for your assigned species
var FINCH_ASSET = 'projects/YOUR_PROJECT/assets/gouldian_finch_ALA';    // <-- EDIT: your Gouldian finch asset ID
var MY_SPECIES_ASSET = 'projects/YOUR_PROJECT/assets/my_species_ALA';   // <-- EDIT: your assigned species' asset ID
var SPECIES_NAME = USE_MY_SPECIES ? MY_SPECIES : 'Gouldian finch (Erythrura gouldiae)';
var OCC_ASSET = USE_MY_SPECIES ? MY_SPECIES_ASSET : FINCH_ASSET;
print('Species modelled', SPECIES_NAME);
print('Your assigned species', MY_SPECIES);
if (OCC_ASSET.indexOf('YOUR_PROJECT') >= 0) {
  print('⚠ The presence asset ID is still the placeholder. Paste your own asset ID into ' +
        (USE_MY_SPECIES ? 'MY_SPECIES_ASSET' : 'FINCH_ASSET') + ' (SETTINGS section), or the next lines will show an error.');
}
// Model-test settings (tests P1–P4; see the prac page). Leave them as they are for the class run.
// BACKGROUND: 'random' = random 1 km pixels in the modelling region (default);
//             'targetGroup' = records of related species from ALA (TARGET_GROUP_ASSET), which share the sampling
//             bias of the presences (test P2).
var BACKGROUND = 'random';   // <-- EDIT (P2): 'random' or 'targetGroup'
var TARGET_GROUP_ASSET = 'projects/YOUR_PROJECT/assets/target_group_ALA';   // <-- EDIT (P2): target-group asset ID
// DROP_PREDICTORS: names of predictor bands to leave out, e.g. ['fire_freq', 'late_fire_freq'] for "no fire" (P3).
var DROP_PREDICTORS = [];   // <-- EDIT (P3)
// MAXENT_FEATURES: which Maxent feature types may be used (P4).
//   'auto' = Maxent chooses from the number of training samples (autoFeature: true, the default);
//   'linear' = linear only; 'linearQuadratic' = linear + quadratic; 'linearHinge' = linear + hinge;
//   'all' = linear, quadratic, product, threshold and hinge.
var MAXENT_FEATURES = 'auto';   // <-- EDIT (P4)
print('Model-test settings: BACKGROUND, DROP_PREDICTORS, MAXENT_FEATURES', BACKGROUND, DROP_PREDICTORS, MAXENT_FEATURES);

// ---------- 1 Study area ----------
// The NT boundary. SCALE (metres) is the pixel size for every predictor and sample.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory')).geometry();
Map.centerObject(nt, 5);
var SCALE = 1000;   // 1 km: matches the coarsest predictors (WorldClim, MODIS NDVI) and the ALA location accuracy (< 1 km)

// ---------- 2 Data: occurrences ----------
// PRESENCE points = places where the species was recorded. Each uploaded row is a point because you set the
// X (longitude) and Y (latitude) columns when uploading; the script uses those point geometries (not column names).
var occAll = ee.FeatureCollection(OCC_ASSET);
print('2: Records in your uploaded asset', occAll.size());
// Keep only records inside the NT. Records without a location (no geometry) are dropped here too.
var occ = occAll.filterBounds(nt);
print('2: Records inside the NT', occ.size());
print('2: Status', ee.Algorithms.If(occ.size().eq(0),
  'NO RECORDS INSIDE THE NT. Most likely the upload did not turn the rows into points: delete the asset and upload the ' +
  'CSV again with Advanced options X column = decimalLongitude and Y column = decimalLatitude (prac page, Activity 9.1). ' +
  'Also check that the CSV holds records from the NT.',
  'OK: records loaded as points. Check the red dots on the map, then delete the /* line below section 2 and Run again.'));
Map.addLayer(occ, {color: 'red'}, '2: Records inside the NT');

// The modelling region: the bounding box of all records, buffered by 150 km, clipped to the NT.
// Background points and the suitability maps cover this region only (not the whole NT).
var bbox = occ.geometry().bounds(100).buffer(150000);
// Take the intersection of the NT and bbox (i.e. the overlap)
var region = bbox.intersection(nt, ee.ErrorMargin(1));
Map.addLayer(ee.FeatureCollection(region).style({color: 'blue', fillColor: '00000000', width: 2}), {},
  '2: Modelling region (records bbox + 150 km, within the NT)');


//--------------------------------------------------
// STOP HERE on the first Run: set FINCH_ASSET (SETTINGS section), click Run, and check '2: Records inside the NT'
// and '2: Status'. When the status says OK, delete the line below that holds only "/*" and click Run again.
/*
//--------------------------------------------------

// ---------- 2b Predictors ----------
// Environmental layers that may limit where the species can live: climate, terrain, greenness, tree cover, fire and water.
// Each becomes one band of the predictor stack below.
var bio = ee.Image('WORLDCLIM/V1/BIO');
var dem = ee.Image('NASA/NASADEM_HGT/001').select('elevation');
// MODIS NDVI is stored as integers; × 0.0001 is the scale factor that gives NDVI (unitless, −1 to 1).
var ndviMean = ee.ImageCollection('MODIS/061/MOD13A3').filterDate('2015-01-01', '2025-01-01').select('NDVI').mean().multiply(0.0001);
// Late dry-season (Aug–Oct) greenness: shows where vegetation stays green when food and water are scarce.
var ndviDry = ee.ImageCollection('MODIS/061/MOD13A3').filterDate('2015-01-01', '2025-01-01')
  .filter(ee.Filter.calendarRange(8, 10, 'month')).select('NDVI').mean().multiply(0.0001);
// Mean percent tree cover (0–100 %) over 2015–2024: hollow-bearing trees are needed for nesting.
var treeCover = ee.ImageCollection('MODIS/061/MOD44B').filterDate('2015-01-01', '2025-01-01').select('Percent_Tree_Cover').mean();
// Fire frequency: for each year 2005–2024, BurnDate (day of year burnt; 0 = not burnt) > 0 means burnt that year.
// unmask(0) treats missing as unburnt. sum() over the 20 yearly 1/0 images = number of years burnt.
var fires = ee.ImageCollection.fromImages(ee.List.sequence(2005, 2024).map(function(y) {
  return ee.ImageCollection('MODIS/061/MCD64A1').filter(ee.Filter.calendarRange(y, y, 'year'))
    .select('BurnDate').max().gt(0).unmask(0);
})).sum();
// Late-season fires: latest burn day ≥ 213 (about 1 August) — hotter, more destructive fires. Counts years with one.
var lateFires = ee.ImageCollection.fromImages(ee.List.sequence(2005, 2024).map(function(y) {
  return ee.ImageCollection('MODIS/061/MCD64A1').filter(ee.Filter.calendarRange(y, y, 'year'))
    .select('BurnDate').max().gte(213).unmask(0);
})).sum();
// Water: pixels with water in > 50 % of JRC observations (a starting value — test others). Finches drink daily.
var water = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(50).unmask(0);
// fastDistanceTransform gives SQUARED distance in pixels (searching up to 500 pixels). sqrt() → pixels;
// × pixel side length (sqrt of pixel area, m) → metres. reproject fixes the grid (EPSG:3577 at 250 m) so the
// result doesn't change with the map zoom level.
var distWater = water.fastDistanceTransform(500, 'pixels').sqrt().multiply(ee.Image.pixelArea().sqrt())
  .reproject({crs: 'EPSG:3577', scale: 250});

// Stack all predictors into one image and give each band a clear name.
// WorldClim stores temperature as °C × 10, so ÷ 10 gives °C. bio12 = annual rainfall (mm); bio15 = rainfall
// seasonality (coefficient of variation, %).
// EPSG:3577 = GDA94 / Australian Albers, an equal-area projection in metres — every 1 km pixel has the same area.
var predictorsAll = ee.Image.cat([
  bio.select('bio01').divide(10).rename('temp_mean'),
  bio.select('bio05').divide(10).rename('temp_max_warm'),
  bio.select('bio12').rename('rain_annual'),
  bio.select('bio15').rename('rain_seasonality'),
  dem.rename('elevation'),
  ee.Terrain.slope(dem).rename('slope'),
  ndviMean.rename('ndvi_mean'), ndviDry.rename('ndvi_dry'),
  treeCover.rename('tree_cover'),
  fires.rename('fire_freq'), lateFires.rename('late_fire_freq'),
  distWater.rename('dist_water_m')
]).clip(region).reproject({crs: 'EPSG:3577', scale: SCALE});
// DROP_PREDICTORS (SETTINGS) removes the listed bands; with [] all 12 predictors are kept.
var predictors = predictorsAll.select(predictorsAll.bandNames().removeAll(DROP_PREDICTORS));
var bands = predictors.bandNames();   // server-side list of the predictor names used
print('2b: Predictors used (12 unless DROP_PREDICTORS removes some)', bands);

// Q: Justify each predictor ecologically for a granivorous savanna finch that nests in tree hollows and drinks daily
//    (or for your assigned species).

// ---------- 3 Presence & background ----------
// PRESENCE (pa = 1): where the species WAS recorded. BACKGROUND (pa = 0): points in the modelling region (records'
// bounding box + 150 km, clipped to the NT) that describe the environments available. Background points are NOT
// absences — the species may live there unrecorded. So the model learns how presence sites differ from the modelling
// region in general, and its output is relative suitability, not true probability.
// Thin presences to one per predictor pixel (reduces sampling bias / pseudo-replication)
// Why thin: ALA records cluster near roads, towns and popular birding sites, and many records repeat the same spot.
// Without thinning, those places dominate the model and test points sit on top of training points.
// sampleRegions: read the predictor values at every presence point and tag it pa = 1. Points with any masked
// predictor are dropped. geometries: true keeps the point locations (needed for thinning and block CV).
var presence = predictors.sampleRegions({collection: occ.map(function(f) { return f.set('pa', 1); }),
  properties: ['pa'], scale: SCALE, geometries: true, tileScale: 4});
print('3: Presences with all predictor values (before thinning)', presence.size());
// addCell(): give each point a grid-cell ID from its Albers x and y (metres ÷ 1000, rounded down), e.g. "123_-1456".
// transform('EPSG:3577', 1): convert the point to Albers metres (1 m allowed error).
function addCell(f) {
  var c = f.geometry().transform('EPSG:3577', 1).coordinates();
  return f.set('cell', ee.Number(c.get(0)).divide(SCALE).floor().int().format('%d')
    .cat('_').cat(ee.Number(c.get(1)).divide(SCALE).floor().int().format('%d')));
}
presence = presence.map(addCell).distinct('cell');   // keep one presence per 1 km cell
print('3: Thinned presences (one per 1 km cell)', presence.size());

// Background, chosen by BACKGROUND (SETTINGS):
//  'random': up to 10,000 random 1 km pixels in the modelling region (seed 11 = repeatable), keep a random 5,000
//            (sample() returns points grouped by place, so the first 5,000 would not be a random subset), tag pa = 0.
//  'targetGroup': the records in TARGET_GROUP_ASSET inside the modelling region, thinned to one per 1 km cell like
//                 the presences, at most 5,000 (a random 5,000 if there are more), tag pa = 0.
var background;
if (BACKGROUND === 'targetGroup') {
  background = predictors.sampleRegions({
      collection: ee.FeatureCollection(TARGET_GROUP_ASSET).filterBounds(region).map(function(f) { return f.set('pa', 0); }),
      properties: ['pa'], scale: SCALE, geometries: true, tileScale: 4})
    .map(addCell).distinct('cell').randomColumn('bgr', 11).limit(5000, 'bgr');
} else {
  if (BACKGROUND !== 'random') { print('⚠ BACKGROUND must be \'random\' or \'targetGroup\'. Using random.'); }
  background = predictors.sample({region: region, scale: SCALE, numPixels: 10000, seed: 11, geometries: true, tileScale: 4})
    .randomColumn('bgr', 11).limit(5000, 'bgr').map(function(f) { return f.set('pa', 0); });
}
print('3: Background points (' + (BACKGROUND === 'targetGroup' ? 'target group' : 'random') + ')', background.size());

// Merge presences and background, add a random number 0–1 (seed 5), and split 70 % train / 30 % test.
var data = presence.merge(background).randomColumn('rand', 5);
var train = data.filter(ee.Filter.lt('rand', 0.7));
var test = data.filter(ee.Filter.gte('rand', 0.7));

// ---------- 4 Models ----------
// Two common SDM methods trained on the same data: Random Forest (many decision trees) and Maxent.
// RF: 500 trees; minLeafPopulation: 5 limits overfitting; PROBABILITY mode outputs the share of trees voting presence (0–1).
var rf = ee.Classifier.smileRandomForest({numberOfTrees: 500, minLeafPopulation: 5, seed: 1})
  .setOutputMode('PROBABILITY').train(train, 'pa', bands);
// Maxent: designed for presence-background data. MAXENT_FEATURES (SETTINGS) chooses the response shapes it may use.
// With autoFeature: true Maxent chooses them itself from the number of training samples, and the five
// feature switches (linear, quadratic, product, threshold, hinge) are ignored.
var MAXENT_OPTIONS = {
  auto:            {autoFeature: true},
  linear:          {autoFeature: false, linear: true, quadratic: false, product: false, threshold: false, hinge: false},
  linearQuadratic: {autoFeature: false, linear: true, quadratic: true,  product: false, threshold: false, hinge: false},
  linearHinge:     {autoFeature: false, linear: true, quadratic: false, product: false, threshold: false, hinge: true},
  all:             {autoFeature: false, linear: true, quadratic: true,  product: true,  threshold: true,  hinge: true}
};
var mxParams = MAXENT_OPTIONS[MAXENT_FEATURES];
if (!mxParams) {
  print('⚠ MAXENT_FEATURES must be auto, linear, linearQuadratic, linearHinge or all. Using auto.');
  mxParams = MAXENT_OPTIONS.auto;
}
mxParams.seed = 1;
var maxent = ee.Classifier.amnhMaxent(mxParams)
  .train(train, 'pa', bands);   // outputs a 'probability' band (cloglog by default)

// classify() applies each model to every pixel of the predictor stack → suitability maps (0–1).
var suitRF = predictors.classify(rf).rename('suitability_RF');
var suitMX = predictors.classify(maxent).select('probability').rename('suitability_Maxent');

// ---------- 4b Evaluation: ROC / AUC on the test set ----------
// ROC curve: for thresholds 0, 0.02 … 1, the true positive rate (test presences scored ≥ threshold) vs the false
// positive rate (test background scored ≥ threshold). AUC = area under that curve: 0.5 = no better than random,
// 1 = perfect. With background points (not absences) the best possible AUC is below 1.
function auc(classifier, name, outBand) {
  var scored = test.classify(classifier, 'score');   // RF: the probability goes into property 'score'
  // Maxent writes its result to 'probability', so copy that into 'score' instead.
  if (outBand) { scored = test.classify(classifier).map(function(f) { return f.set('score', f.get(outBand)); }); }
  var pos = scored.filter(ee.Filter.eq('pa', 1)), neg = scored.filter(ee.Filter.eq('pa', 0));
  var nPos = pos.size(), nNeg = neg.size();
  var thresholds = ee.List.sequence(0, 1, 0.02);
  var roc = ee.FeatureCollection(thresholds.map(function(t) {
    var tpr = pos.filter(ee.Filter.gte('score', t)).size().divide(nPos);   // sensitivity
    var fpr = neg.filter(ee.Filter.gte('score', t)).size().divide(nNeg);   // 1 − specificity
    return ee.Feature(null, {threshold: t, TPR: tpr, FPR: fpr});
  })).sort('FPR');
  // Trapezoid rule: AUC = sum of (step in FPR) × (average TPR of the two neighbouring points).
  var fprL = ee.Array(roc.aggregate_array('FPR')), tprL = ee.Array(roc.aggregate_array('TPR'));
  var n = fprL.length().get([0]);   // number of ROC points
  var dx = fprL.slice(0, 1).subtract(fprL.slice(0, 0, n.subtract(1)));   // FPR[i+1] − FPR[i]
  var yAvg = tprL.slice(0, 1).add(tprL.slice(0, 0, n.subtract(1))).divide(2);   // (TPR[i+1] + TPR[i]) / 2
  var aucVal = dx.multiply(yAvg).reduce('sum', [0]).get([0]);
  print(name + ' test AUC', aucVal);
  print(ui.Chart.feature.byFeature(roc, 'FPR', 'TPR').setOptions({title: name + ' ROC curve',
    hAxis: {title: 'False positive rate'}, vAxis: {title: 'True positive rate'}, pointSize: 2}));
  return roc;
}
auc(rf, 'Random Forest');
auc(maxent, 'Maxent', 'probability');

// ---------- 4c Spatial block cross-validation (50 km blocks, 5 folds) ----------
// Random splits put test points next to training points, so AUC is optimistic. Hold out whole blocks instead.
// Nearby points have similar environments (spatial autocorrelation). In a random split the model is tested on points
// almost identical to ones it trained on, so it looks better than it is. Holding out whole 50 km blocks forces it
// to predict into new areas — a harder, more honest test, so expect a LOWER AUC than in 4b.
var BLOCK = 50000;   // metres
var FOLDS = 5;   // each block is assigned to one of 5 folds; each fold is held out once
// Assign every point (presence and background) to a 50 km block from its Albers coordinates, then to a fold.
// (7·bx + 13·by) mod 5 is a simple rule that scatters neighbouring blocks across different folds; abs() avoids
// negative fold numbers from negative coordinates.
var blocked = data.map(function(f) {
  var c = f.geometry().transform('EPSG:3577', 1).coordinates();
  var bx = ee.Number(c.get(0)).divide(BLOCK).floor();   // block column
  var by = ee.Number(c.get(1)).divide(BLOCK).floor();   // block row
  return f.set('fold', bx.multiply(7).add(by.multiply(13)).mod(FOLDS).abs().int());
});
// aucValue(): the same ROC/AUC calculation as in 4b, returning just the AUC number.
function aucValue(scored) {   // scored needs 'pa' and 'score'
  var pos = scored.filter(ee.Filter.eq('pa', 1)), neg = scored.filter(ee.Filter.eq('pa', 0));
  var roc = ee.FeatureCollection(ee.List.sequence(0, 1, 0.02).map(function(t) {
    return ee.Feature(null, {TPR: pos.filter(ee.Filter.gte('score', t)).size().divide(pos.size()),
                             FPR: neg.filter(ee.Filter.gte('score', t)).size().divide(neg.size())});
  })).sort('FPR');
  var x = ee.Array(roc.aggregate_array('FPR')), y = ee.Array(roc.aggregate_array('TPR'));
  var n = x.length().get([0]);
  return x.slice(0, 1).subtract(x.slice(0, 0, n.subtract(1)))
    .multiply(y.slice(0, 1).add(y.slice(0, 0, n.subtract(1))).divide(2)).reduce('sum', [0]).get([0]);
}
// For each fold k: train RF on all other folds, test on fold k. 200 trees (fewer than in 4) to keep it faster.
// n_test_presences shows how many presences each fold holds — a fold with very few gives an unstable AUC.
var cv = ee.FeatureCollection(ee.List.sequence(0, FOLDS - 1).map(function(k) {
  var tr = blocked.filter(ee.Filter.neq('fold', k)), te = blocked.filter(ee.Filter.eq('fold', k));
  var m = ee.Classifier.smileRandomForest({numberOfTrees: 200, minLeafPopulation: 5, seed: 1})
    .setOutputMode('PROBABILITY').train(tr, 'pa', bands);
  return ee.Feature(null, {fold: k, n_test_presences: te.filter(ee.Filter.eq('pa', 1)).size(),
    AUC_spatial: aucValue(te.classify(m, 'score'))});
}));
print('4c: Spatial-block CV (RF) per fold', cv);
print('4c: Mean spatial-block AUC (compare with the random-split AUC above)', cv.aggregate_mean('AUC_spatial'));
Map.addLayer(blocked.filter(ee.Filter.eq('pa', 1)).style({color: 'black', pointSize: 3}), {}, '4c: Presences (inspect fold property)', false);

// Variable importance from the main RF model: how much each predictor contributed to its splits (larger = more).
// explain() returns a dictionary; its 'importance' entry maps band name → importance score.
var imp = ee.Dictionary(rf.explain().get('importance'));
print(ui.Chart.array.values(imp.values(), 0, imp.keys()).setChartType('BarChart')
  .setOptions({title: 'RF variable importance', legend: {position: 'none'}}));

// ---------- 5 Visualise ----------
// Suitability 0 (pale) to 1 (dark green). Compare the two models by switching layers on and off.
var vis = {min: 0, max: 1, palette: ['#f7fcf5', '#c7e9c0', '#74c476', '#238b45', '#00441b']};
Map.addLayer(suitMX, vis, 'Suitability — Maxent', false);
Map.addLayer(suitRF, vis, 'Suitability — Random Forest');
Map.addLayer(presence, {color: 'red'}, 'Presences (thinned)');

// ---------- 5b Suitability in AREA: the Daly catchment (teaching example) or your tile ----------
// Mean suitability (0–1) and the share of AREA's 1 km pixels with suitability > 0.5, for both models.
// gt(0.5) gives 1 where suitability > 0.5 and 0 elsewhere, so the mean of that 0/1 image is the share (0–1).
// Only pixels with a suitability value count: if part of AREA lies outside the modelling region it is left out.
Map.addLayer(ee.FeatureCollection(AREA).style({color: 'black', fillColor: '00000000', width: 2}), {}, '5b: AREA outline');
var suitBoth = suitRF.addBands(suitMX);   // bands suitability_RF, suitability_Maxent
function meanInArea(img) {
  return img.reduceRegion({reducer: ee.Reducer.mean(), geometry: AREA, scale: SCALE, crs: 'EPSG:3577',
    maxPixels: 1e10, tileScale: 4});
}
print('5b: Mean suitability in AREA (0–1)', meanInArea(suitBoth));
print('5b: Share of AREA with suitability > 0.5 (0–1; × 100 = %)', meanInArea(suitBoth.gt(0.5)));
// Self-check: number of 1 km pixels used. A 20 km tile is 400 km², so about 400 pixels if it lies fully inside the
// modelling region; fewer means part of AREA has no suitability value (outside the region or a masked predictor).
print('5b: Number of 1 km pixels with a suitability value in AREA', suitRF.reduceRegion({reducer: ee.Reducer.count(),
  geometry: AREA, scale: SCALE, crs: 'EPSG:3577', maxPixels: 1e10, tileScale: 4}).get('suitability_RF'));

// ---------- 6 Export ----------
// Save both suitability maps as one 2-band GeoTIFF to Google Drive (start it in the Tasks tab).
// region.bounds() = the bounding rectangle of the modelling region; scale: 1 km; crs: Australian Albers (equal-area).
// The task name says which species (finch or myspecies) and which run (example or mytile).
Export.image.toDrive({image: suitBoth.float(),
  description: 'Prac09_suitability_' + (USE_MY_SPECIES ? 'myspecies' : 'finch') + '_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: region.bounds(), scale: SCALE, crs: 'EPSG:3577', maxPixels: 1e11});

// Q: Which predictors matter most? Does this fit what is known about Gouldian finch ecology (fire, seeding grasses, water, hollows)
//    (or the ecology of your assigned species)?
// Q: Where do RF and Maxent disagree? Why might presence-background models over-predict near roads and towns?
// Q: How could land managers use the map (fire management, grazing, clearing approvals)? What must they be told about its limits?
// Q: How much lower is the spatial-block AUC than the random-split AUC? What does the gap tell you about spatial autocorrelation?
// EXT: Vary BLOCK (25, 50, 100 km), relate it to the range of a variogram of the residuals, and add Maxent to the block CV.
// EXT: Correct sampling bias with a target-group background (BACKGROUND = 'targetGroup'; other ALA bird records) and compare maps.
// EXT: Project the model under a +1.5 °C temperature shift (edit temp layers) and discuss assumptions of SDM transferability.
/* */
