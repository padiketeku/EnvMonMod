/**** Prac 04b — Spatial pattern analysis: landscape metrics for woodland habitat (Douglas–Daly, NT, or your Daly tile)
 * Topics: patch–corridor–matrix, fragmentation, edge, core area, isolation, heterogeneity.
 * Data: Google Dynamic World (10 m, 2015–present) dry-season modal land cover, YEAR_BEFORE (2017) vs YEAR_AFTER (2024).
 * Or (LC_SOURCE = 'my_prac04_map'): your own Prac 04a Random Forest map of your tile (2021, one year only).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: has woodland habitat been lost or broken into smaller, more isolated pieces between 2017 and 2024?
 *   Teaching example: the Douglas–Daly (an NT agricultural frontier). With USE_MY_TILE = true: your own 20 km tile.
 *   It maps habitat (Dynamic World trees + shrub) and turns it into patches, then calculates classic landscape
 *   metrics (PLAND, NP, MPS, LPI, ED, core area, isolation) and the mean moving-window Shannon diversity (H) for
 *   each year, plus Shannon diversity maps.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Settings (RUN ON block): USE_MY_TILE (false = teaching example, true = your tile) and LC_SOURCE
 *       ('dynamicworld' = default; 'my_prac04_map' = your Prac 04a asset, set MY_LC_ASSET to its ID).
 *       Optional EDIT: SCALE (analysis grain) and EDGE_DEPTH in section 1; RADIUS for the Shannon window (section 3).
 *   (3) Click Run (patch vectors can take a minute).
 *   (4) Read the metrics and patch-size chart in the Console (right panel), turn layers on/off in the Map's Layers
 *       list, and start the two exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: land cover for each year; habitat; core habitat; habitat edge; distance to nearest habitat;
 *   Shannon diversity for each year; habitat lost 2017→2024 (red, Dynamic World only); study area outline.
 *   Console: a dictionary of landscape metrics for each year (including mean_Shannon_H), and a histogram of
 *   patch sizes for the later map (ha, log scale).
 *
 * DATA:
 *   GOOGLE/DYNAMICWORLD/V1 — Dynamic World near-real-time land cover from Sentinel-2, 10 m, 2015–present;
 *     the most common ('mode') label over May–Sep 2017 and May–Sep 2024 is used. Analysed at SCALE (default 30 m).
 *   Optional: your asset prac04_landcover_mytile, exported by Prac 04a (section 6) with USE_MY_TILE = true.
 *
 * LINKS:
 *   Prac page: pracs/prac04-land-cover-mapping-and-landscape-metrics.md
 *   Assessment: Prac 04; AT2 and AT3, group topic B, and AT4 (landscape metrics of your tile: run with USE_MY_TILE = true).
 *
 * KEY GEE IDEAS:
 *   - Projections and scale: reproject() fixes the analysis grain, so metrics change when SCALE changes.
 *   - Raster to vector: reduceToVectors() turns connected habitat pixels into patch polygons.
 *   - Neighbourhood operations: focalMin, fastDistanceTransform and reduceNeighborhood look at surrounding pixels.
 *   - Server-side dictionaries (ee.Dictionary) and aggregate_* functions summarise a FeatureCollection.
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
var TEACHING_AREA = ee.Geometry.Rectangle([131.05, -14.05, 131.45, -13.65]);   // Douglas–Daly box, about 43 × 44 km
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Douglas–Daly box');
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // added to export names
// Years compared with Dynamic World (the same for the teaching example and your tile).
var YEAR_BEFORE = 2017, YEAR_AFTER = 2024;
// Land-cover source:
//   'dynamicworld'  = Dynamic World dry-season maps for YEAR_BEFORE and YEAR_AFTER (default).
//   'my_prac04_map' = your own Prac 04a Random Forest map of your tile (2021, one map, so no before/after).
//                     Export it first: Prac 04a with USE_MY_TILE = true, Tasks tab → Prac04a_RF_landcover_asset_mytile.
var LC_SOURCE = 'dynamicworld';   // <-- EDIT: 'dynamicworld' or 'my_prac04_map'
// Only used when LC_SOURCE = 'my_prac04_map': the full ID of that asset (Assets tab → click the asset → copy its ID).
var MY_LC_ASSET = 'projects/YOUR_PROJECT/assets/prac04_landcover_mytile';   // <-- EDIT only for 'my_prac04_map'
var USE_DW = (LC_SOURCE !== 'my_prac04_map');   // anything other than 'my_prac04_map' means Dynamic World
print('Land-cover source', USE_DW ? 'Dynamic World ' + YEAR_BEFORE + ' and ' + YEAR_AFTER : 'my Prac 04a map: ' + MY_LC_ASSET);
if (!USE_DW && !USE_MY_TILE) {
  print('⚠ LC_SOURCE = my_prac04_map covers only your tile: set USE_MY_TILE = true as well.');
}

// ---------- 1 Study area & parameters ----------
// AREA (above) and the two settings that control the metrics.
// EDIT (optional): analysis grain and edge depth.
var SCALE = 30;              // analysis grain (m). Re-run at 10, 30, 90 — metrics are scale-dependent.
var EDGE_DEPTH = 100;        // m; edge-effect distance used for core area
Map.centerObject(AREA, USE_MY_TILE ? 12 : 11);
// Size of the study area, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// ---------- 2 Data ----------
// Dynamic World gives a land-cover label for every clear Sentinel-2 image. The dry-season mode (most frequent label
// May–Sep) gives one stable map per year and avoids wet-season cloud and flooding.
function dryMode(year) {
  return ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(AREA)
    .filterDate(year + '-05-01', year + '-10-01').select('label').mode().clip(AREA);   // mode = most common class per pixel
}
// DW classes: 0 water 1 trees 2 grass 3 flooded veg 4 crops 5 shrub 6 built 7 bare 8 snow
// official DW colours, classes 0–8
var dwPal = ['#419bdf', '#397d49', '#88b053', '#7a87c6', '#e49635', '#dfc35a', '#c4281b', '#a59b8f', '#b39fe1'];
// Prac 04a classes: 0 Tree cover 1 Shrub/grass 2 Cropland 3 Built-up 4 Bare 5 Water 6 Mangrove (same colours as Prac 04a)
var p04Pal = ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75'];
var lcBefore, lcAfter, labelBefore, labelAfter, HAB_CLASSES, SHANNON_CLASSES;
if (USE_DW) {
  lcBefore = dryMode(YEAR_BEFORE);
  lcAfter = dryMode(YEAR_AFTER);
  labelBefore = String(YEAR_BEFORE);
  labelAfter = String(YEAR_AFTER);
  HAB_CLASSES = [1, 5];                       // habitat = trees (1) + shrub (5)
  SHANNON_CLASSES = [0, 1, 2, 4, 5, 6, 7];    // DW classes used for Shannon H (flooded veg 3 and snow 8 left out)
  Map.addLayer(lcBefore, {min: 0, max: 8, palette: dwPal}, 'Land cover ' + labelBefore + ' (DW dry-season mode)', false);
  Map.addLayer(lcAfter, {min: 0, max: 8, palette: dwPal}, 'Land cover ' + labelAfter + ' (DW dry-season mode)');
} else {
  lcAfter = ee.Image(MY_LC_ASSET).select(0).clip(AREA);   // band 0 = the class number 0–6
  labelAfter = '2021 my Prac 04a map';
  HAB_CLASSES = [0];                          // habitat = Tree cover (0); Prac 04a merges shrub with grass, so it is left out
  SHANNON_CLASSES = [0, 1, 2, 3, 4, 5, 6];    // all 7 Prac 04a classes
  Map.addLayer(lcAfter, {min: 0, max: 6, palette: p04Pal}, 'Land cover 2021 (my Prac 04a map)');
}

// Returns a 1/0 image: 1 = habitat, 0 = matrix (the non-habitat surroundings in the patch–corridor–matrix model).
function habitat(lc) {
  var hab = lc.eq(HAB_CLASSES[0]);
  for (var i = 1; i < HAB_CLASSES.length; i++) { hab = hab.or(lc.eq(HAB_CLASSES[i])); }   // client-side loop
  return hab.rename('habitat');
}

// ---------- 3 Landscape heterogeneity: moving-window Shannon diversity ----------
// For each pixel, the share of each class within a RADIUS circle, then H = −Σ p·ln(p).
// H = 0 where one class fills the window; higher H = a more mixed landscape (maximum ln 7 ≈ 1.95 for 7 classes).
// EDIT (optional): window radius.
var RADIUS = 300;   // m
function shannon(lc) {
  var H = ee.Image(0);
  SHANNON_CLASSES.forEach(function(c) {   // client-side loop: adds one term per class to H
    var p = lc.eq(c).reduceNeighborhood({reducer: ee.Reducer.mean(),   // mean of a 1/0 image = proportion of class c
      kernel: ee.Kernel.circle({radius: RADIUS, units: 'meters'})});
    H = H.subtract(p.multiply(p.max(1e-6).log()));   // max(1e-6) avoids log(0); where p = 0 the term is still 0
  });
  return H.rename('shannon');
}

// ---------- 4 Metrics ----------
// metrics() computes all landscape metrics for one land-cover map and returns them with the layers used to make them.
// EPSG:3577 = Australian Albers, an equal-area projection in metres valid for the whole NT;
// atScale(SCALE) sets the pixel size in metres.
var proj = ee.Projection('EPSG:3577').atScale(SCALE);
function metrics(lc, label) {
  var hab = habitat(lc).reproject(proj);   // force the analysis onto the SCALE grid (nearest-neighbour resampling)
  var pixA = ee.Image.pixelArea();   // area of each pixel in m²

  // Patches as vectors (8-neighbour rule)
  // selfMask() hides matrix (0) pixels so only habitat becomes polygons. eightConnected: true joins pixels that touch
  // diagonally into one patch. maxPixels and tileScale give GEE enough room for a large job.
  var patches = hab.selfMask().reduceToVectors({geometry: AREA, crs: proj, geometryType: 'polygon',
    eightConnected: true, maxPixels: 1e10, tileScale: 4});
  // Add patch area (ha) and perimeter (m) to every patch. The 1 is the allowed error in metres for the calculation.
  patches = patches.map(function(f) {
    return f.set({area_ha: f.area(1).divide(1e4), perim_m: f.perimeter(1)});   // m² ÷ 1e4 = ha
  });
  var totalHa = ee.Number(AREA.area(1)).divide(1e4);   // whole landscape (ha)
  var habHa = ee.Number(patches.aggregate_sum('area_ha'));   // total habitat (ha)

  // Edge = habitat pixels with a matrix neighbour; core = habitat further than EDGE_DEPTH from matrix
  // focalMin over a 1-pixel radius is 0 if any neighbour is matrix; .not() flips that to 1 = "touches matrix".
  var edge = hab.and(hab.focalMin({radius: 1, units: 'pixels'}).not());
  // fastDistanceTransform returns SQUARED distance in pixels to the nearest non-zero pixel (here: matrix),
  // searching up to 256 pixels; sqrt() then × SCALE converts it to metres.
  var dist = hab.not().fastDistanceTransform(256).sqrt().multiply(SCALE);   // m to nearest matrix pixel
  var core = hab.and(dist.gt(EDGE_DEPTH));
  // Sum pixel areas inside core habitat. Positional arguments: reducer, geometry, scale, crs, crsTransform (null),
  // bestEffort (false), maxPixels (1e10). 'area' is the band name from pixelArea(); ÷ 1e4 = ha.
  var coreHa = pixA.updateMask(core).reduceRegion(ee.Reducer.sum(), AREA, SCALE, proj, null, false, 1e10).getNumber('area').divide(1e4);
  // Isolation: distance from each matrix pixel to nearest habitat
  // Search radius 512 pixels (about 15 km at 30 m); masked to matrix pixels only.
  var isolation = hab.fastDistanceTransform(512).sqrt().multiply(SCALE).updateMask(hab.not());
  // Shannon diversity map on the SCALE grid, and its mean over the study area.
  var H = shannon(lc.reproject(proj));
  var meanH = H.reduceRegion({reducer: ee.Reducer.mean(), geometry: AREA, crs: proj, scale: SCALE,
    maxPixels: 1e10, tileScale: 4}).get('shannon');

  // The metrics. Units are in each key name: _pct = %, _ha = hectares, _m = metres.
  var stats = ee.Dictionary({
    label: label,
    PLAND_pct: habHa.divide(totalHa).multiply(100),   // percentage of landscape that is habitat
    NP_patches: patches.size(),   // number of patches
    MPS_ha: habHa.divide(patches.size()),   // mean patch size
    // largest patch index: biggest patch as % of landscape
    LPI_pct: ee.Number(patches.aggregate_max('area_ha')).divide(totalHa).multiply(100),
    // Edge density: total patch perimeter per hectare of landscape (includes patch edges cut by the study-area boundary)
    ED_m_per_ha: ee.Number(patches.aggregate_sum('perim_m')).divide(totalHa),
    CORE_pct_of_habitat: coreHa.divide(habHa).multiply(100),   // share of habitat more than EDGE_DEPTH from the matrix
    // mean distance from matrix to habitat
    mean_isolation_m: isolation.reduceRegion(ee.Reducer.mean(), AREA, SCALE, proj, null, false, 1e10).values().get(0),
    mean_Shannon_H: meanH   // mean moving-window Shannon diversity (RADIUS window)
  });
  // a client-side object holding server-side results
  return {stats: stats, patches: patches, edge: edge, core: core, isolation: isolation, hab: hab, H: H};
}

// The same function for both years (Dynamic World) or for your single Prac 04a map.
var mBefore = USE_DW ? metrics(lcBefore, labelBefore) : null;
var mAfter = metrics(lcAfter, labelAfter);
if (USE_DW) print('Landscape metrics ' + labelBefore, mBefore.stats);   // compare the two dictionaries key by key
print('Landscape metrics ' + labelAfter, mAfter.stats);

// Patch size distribution
// Histogram of patch areas for the later map in up to 30 bins. The log vertical axis lets the few large patches
// show next to many tiny ones.
print(ui.Chart.feature.histogram(mAfter.patches, 'area_ha', 30)
  .setOptions({title: 'Patch size distribution ' + labelAfter + ' (ha)', hAxis: {title: 'Patch area (ha)'}, vAxis: {scaleType: 'log'}}));

// ---------- 5 Visualise ----------
// Layers for the later map (and habitat lost since YEAR_BEFORE). Layers with 'false' start off — tick them in Layers.
// selfMask() hides 0 pixels so only the feature of interest is coloured.
var shannonVis = {min: 0, max: 1.5, palette: ['#f7fcfd', '#8c96c6', '#4d004b']};
if (USE_DW) {
  Map.addLayer(mBefore.H, shannonVis, 'Shannon diversity ' + labelBefore + ' (' + RADIUS + ' m window)', false);
}
Map.addLayer(mAfter.H, shannonVis, 'Shannon diversity ' + labelAfter + ' (' + RADIUS + ' m window)', false);
Map.addLayer(mAfter.hab.selfMask(), {palette: '#1b7837'}, 'Habitat ' + labelAfter);
Map.addLayer(mAfter.core.selfMask(), {palette: '#00441b'}, 'Core habitat ' + labelAfter + ' (> ' + EDGE_DEPTH + ' m from edge)', false);
Map.addLayer(mAfter.edge.selfMask(), {palette: '#ff7f00'}, 'Habitat edge ' + labelAfter, false);
Map.addLayer(mAfter.isolation, {min: 0, max: 2000, palette: ['#ffffcc', '#fd8d3c', '#800026']}, 'Distance to nearest habitat (m)', false);
if (USE_DW) {
  var lost = mBefore.hab.and(mAfter.hab.not()).selfMask();   // habitat in YEAR_BEFORE but not in YEAR_AFTER
  Map.addLayer(lost, {palette: 'red'}, 'Habitat lost ' + labelBefore + '→' + labelAfter);
}
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)

// ---------- 6 Export ----------
// Two tasks to start in the Tasks tab, both to the GEE_NT folder in Google Drive:
// a CSV (the default format) with one row of metrics per map, and a shapefile of the later map's patches
// with area and perimeter.
var SOURCE_TAG = USE_DW ? 'DW' : 'myPrac04map';
var statRows = USE_DW ? [ee.Feature(null, mBefore.stats), ee.Feature(null, mAfter.stats)] : [ee.Feature(null, mAfter.stats)];
Export.table.toDrive({collection: ee.FeatureCollection(statRows),
  description: 'Prac04b_landscape_metrics_' + SOURCE_TAG + '_' + RUN_TAG, folder: 'GEE_NT'});
Export.table.toDrive({collection: mAfter.patches, description: 'Prac04b_patches_' + SOURCE_TAG + '_' + RUN_TAG,
  folder: 'GEE_NT', fileFormat: 'SHP'});

// Q: How did PLAND, NP, MPS, LPI, ED and core area change from 2017 to 2024? Is this fragmentation, habitat loss, or both?
// Q: Re-run with SCALE = 10 and 90. Which metrics are most scale-sensitive? Relate this to grain and extent.
// Q: Why does EDGE_DEPTH matter for a species such as a hollow-dependent woodland bird?
// EXT: Add two more metrics in the Code Editor — perimeter–area ratio per patch and an area-weighted shape index
//      (perimeter / (2·√(π·area))) — and interpret them for habitat edge effects.
// EXT: Dynamic World is probabilistic. Use the 'trees' probability band with thresholds 0.4/0.5/0.6 and quantify how much the metrics depend on classification choices.
// EXT: Write a 300-word briefing for an NT land-clearing assessment officer explaining which metrics they should report, and why.
