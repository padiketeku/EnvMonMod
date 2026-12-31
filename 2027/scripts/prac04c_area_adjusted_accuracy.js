/**** Prac 04c — Area-adjusted accuracy and area estimates from a stratified random sample (Olofsson et al. 2014)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Inputs: STUDENT_NUMBER, MAP_SOURCE and MAP_ASSET (a map you exported earlier), then SAMPLE_ASSET and MY_REF_LABELS.
 * Method: your map → strata (one per map class) → stratified random sample of points → you label each point from
 *         imagery, without seeing the map → error matrix → area-weighted accuracy and area estimates with 95 % CIs.
 * Used three times, always on your tile:
 *   MAP_SOURCE = 'landcover'  Prac 04, Activity 4.3: your Prac 04a Random Forest map (asset prac04_landcover_mytile).
 *   MAP_SOURCE = 'change'     Prac 05, Activity 5.1 step 8: your Prac 05a change map (asset prac05a_change_mytile).
 *   MAP_SOURCE = 'clearing'   Prac 06, Part D step 2: your Prac 06 clearing patches (asset Prac06_clearing_patches_mytile).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how accurate is my map, and how much area does each class REALLY cover, with what uncertainty?
 *   Counting pixels of a map gives its MAPPED area, which is biased whenever the map has errors. Good practice
 *   (Olofsson et al. 2014) is to check a probability sample of points against better reference information, and to
 *   estimate areas and accuracies from that sample, weighting each map class by its share of the area.
 *   Here the reference information is YOUR reading of the imagery at each point (Sentinel-2 or Landsat composites and
 *   the high-resolution basemap). That is better than the map, but it is not field data: say so when you report.
 *
 * HOW TO USE IT (three runs; the prac page has the full steps):
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER. Set MAP_SOURCE and paste the ID of that map's
 *       asset into MAP_ASSET (Assets tab → click the asset → copy its ID). Click Run.
 *       The script draws your sample. In the Tasks tab, run Prac04c_sample_<MAP_SOURCE>_mytile (an Earth Engine asset).
 *   (2) When the task has finished, paste the sample's asset ID into SAMPLE_ASSET and click Run. A labelling panel
 *       opens on the map. For each point choose the class you see INSIDE the small square (one map pixel). Keep the
 *       layer 'Map being checked' OFF while you label, so the map does not influence you.
 *   (3) Click 'Print my labels' (you can stop and resume: the panel starts at the first point without a label).
 *       Copy the printed line into the script in place of the MY_REF_LABELS line in section 0, and click Run.
 *       When every point has a label, the Console prints the results.
 *
 * WHAT YOU WILL SEE:
 *   Map layers: reference imagery for the source; 'Map being checked' (off); the current point's square.
 *   Console: mapped area per class; points per class; then (after labelling) the error matrix of point counts,
 *   the area-weighted overall accuracy, user's and producer's accuracy and the estimated area of each class,
 *   each with a 95 % confidence interval.
 *
 * DATA:
 *   Your own exported map assets (Prac 04a, Prac 05a or Prac 06), on your tile.
 *   COPERNICUS/S2_SR_HARMONIZED + GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Sentinel-2 dry-season composites for
 *     reference (landcover: May–Sep 2021; clearing: Jun–Sep of the years before and after your clearing period).
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 dry-season composites for reference (change:
 *     May–Oct of YEAR_A and YEAR_B, as in Prac 05a).
 *
 * LINKS:
 *   Prac pages: pracs/prac04-land-cover-mapping-and-landscape-metrics.md (Activity 4.3), Prac 05 (Activity 5.1 step 8),
 *   Prac 06 (Part D step 2). Assessment: the accuracy and areas of your land cover map (topic B, AT4 part 1), your
 *   change map (topic C) and your clearing (AT4 part 2, clearing).
 *
 * KEY GEE IDEAS:
 *   - stratifiedSample with classValues/classPoints sets the number of points per map class (the strata).
 *   - evaluate() brings a small result to your browser, where plain JavaScript does the arithmetic.
 *   - ui.Panel, ui.Button and ui.Map.Layer.setEeObject build a simple labelling tool.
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

// ---------- 0 Settings ----------
// Which map you are checking (always on your tile, MY_TILE):
//   'landcover' = Prac 04 Activity 4.3; 'change' = Prac 05 Activity 5.1 step 8; 'clearing' = Prac 06 Part D step 2.
var MAP_SOURCE = 'landcover';   // <-- EDIT: 'landcover', 'change' or 'clearing'
// The asset of that map (Assets tab → click it → copy the ID). Asset names: prac04_landcover_mytile (Prac 04a),
// prac05a_change_mytile (Prac 05a), Prac06_clearing_patches_mytile (Prac 06).
var MAP_ASSET = 'projects/YOUR_PROJECT/assets/prac04_landcover_mytile';   // <-- EDIT
// Step 2: the ID of the sample asset made in step 1 (leave '' for step 1).
var SAMPLE_ASSET = '';   // <-- EDIT in step 2
// Step 3: your reference labels, copied from the line the labelling panel prints. Leave [] until then.
var MY_REF_LABELS = [];   // <-- EDIT in step 3 (paste the whole printed line in place of this one)
// Points per map class (stratum). These defaults keep the labelling to about an hour (land cover) or 40 minutes
// (change, clearing), but they are BELOW the recommended minimum: Olofsson et al. (2014) recommend 50–100 points for
// each rare class (such as change) and more, in proportion to area, for common classes. Report the numbers you used.
var N_PER_CLASS = 20;    // 'landcover': points in each mapped class
var N_CHANGED = 25;      // 'change' and 'clearing': points in the changed / cleared class
var N_UNCHANGED = 50;    // ... and in the unchanged / not cleared class (most of the tile, so it needs more points)

var AREA = MY_TILE;
var SOURCES = {
  landcover: {names: ['Tree cover', 'Shrub/grass', 'Cropland', 'Built-up', 'Bare', 'Water', 'Mangrove'], scale: 10,
              question: 'What covered the ground inside the square in 2021?'},
  change:    {names: ['No change', 'Change'], scale: 30,
              question: 'Did the land cover inside the square change between ' + MY_CHANGE_YEAR_A + ' and ' + MY_CHANGE_YEAR_B + '?'},
  clearing:  {names: ['Not cleared', 'Cleared'], scale: 10,
              question: 'Was woody vegetation inside the square cleared between ' + MY_CLEARING_START + ' and ' + (MY_CLEARING_START + 4) + '?'}
};
var SRC = SOURCES[MAP_SOURCE];
var READY = SRC !== undefined && MAP_ASSET.indexOf('YOUR_PROJECT') === -1;
if (SRC === undefined) print("⚠ MAP_SOURCE must be 'landcover', 'change' or 'clearing'.");
else if (!READY) print('⚠ Paste the ID of your ' + MAP_SOURCE + ' map asset into MAP_ASSET (it still contains YOUR_PROJECT).');
if (READY) runCheck();

function runCheck() {
  var K = SRC.names.length;
  var IDX = []; for (var c = 0; c < K; c++) IDX.push(c);
  print('Running on', MY_TILE_ID);
  print('Map being checked (MAP_SOURCE, MAP_ASSET)', MAP_SOURCE, MAP_ASSET);
  Map.centerObject(AREA, 12);
  Map.setOptions('SATELLITE');   // high-resolution basemap for interpretation (its date is unknown: compare with the composites)

  // ---------- 1 The map and its strata ----------
  // Strata = map classes. For clearing, the patches are painted 1 (cleared) on a 0 (not cleared) background.
  var map = MAP_SOURCE === 'clearing'
    ? ee.Image(0).paint(ee.FeatureCollection(MAP_ASSET), 1).rename('stratum').toByte()
    : ee.Image(MAP_ASSET).select(0).rename('stratum').toByte();
  map = map.clip(AREA);
  // Mapped area (ha) of each class, at the map's own pixel size.
  var areaGroups = ee.Image.pixelArea().divide(1e4).addBands(map).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'stratum'}),
    geometry: AREA, scale: SRC.scale, crs: 'EPSG:3577', maxPixels: 1e10, tileScale: 4}).get('groups');
  print('1: Mapped area (ha) per map class (stratum: sum)', areaGroups);

  // ---------- 2 Reference imagery (what you label from) ----------
  var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
  function s2(start, end) {   // as in Prac 04a: Cloud Score+ cs_cdf ≥ 0.6, median, reflectance 0–1
    return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA).filterDate(start, end)
      .linkCollection(csPlus, ['cs_cdf'])
      .map(function(img) { return img.updateMask(img.select('cs_cdf').gte(0.6)).select(['B2', 'B3', 'B4', 'B8']).divide(10000); })
      .median().clip(AREA);
  }
  function landsat(year) {   // as in Prac 05a: QA_PIXEL bits 1, 3, 4 masked, May–Oct median
    return ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
      .filterBounds(AREA).filterDate(year + '-05-01', year + '-11-01')
      .map(function(img) {
        var qa = img.select('QA_PIXEL');
        var m = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
        return img.select(['SR_B4', 'SR_B3', 'SR_B2', 'SR_B5'], ['red', 'green', 'blue', 'nir']).multiply(0.0000275).add(-0.2).updateMask(m);
      }).median().clip(AREA);
  }
  var TC = {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.2}, FC = {bands: ['B8', 'B4', 'B3'], min: 0, max: 0.4};
  if (MAP_SOURCE === 'landcover') {
    var d21 = s2('2021-05-01', '2021-10-01');
    Map.addLayer(d21, FC, 'Ref: Sentinel-2 May–Sep 2021, false colour (NIR-R-G)', false);
    Map.addLayer(d21, TC, 'Ref: Sentinel-2 May–Sep 2021, true colour');
  } else if (MAP_SOURCE === 'change') {
    var LTC = {bands: ['red', 'green', 'blue'], min: 0, max: 0.2};
    Map.addLayer(landsat(MY_CHANGE_YEAR_A), LTC, 'Ref: Landsat May–Oct ' + MY_CHANGE_YEAR_A + ' (YEAR_A)');
    Map.addLayer(landsat(MY_CHANGE_YEAR_B), LTC, 'Ref: Landsat May–Oct ' + MY_CHANGE_YEAR_B + ' (YEAR_B)', false);
  } else {
    var y0 = MY_CLEARING_START - 1, y1 = MY_CLEARING_START + 5;   // the years before and after your clearing period
    Map.addLayer(s2(y0 + '-06-01', y0 + '-10-01'), TC, 'Ref: Sentinel-2 Jun–Sep ' + y0 + ' (before)');
    Map.addLayer(s2(y1 + '-06-01', y1 + '-10-01'), TC, 'Ref: Sentinel-2 Jun–Sep ' + y1 + ' (after)', false);
  }
  Map.addLayer(map, {min: 0, max: K - 1, palette: K === 2 ? ['#cccccc', '#d7191c']
    : ['#006400', '#ffbb22', '#f096ff', '#fa0000', '#b4b4b4', '#0064c8', '#00cf75']},
    'Map being checked (keep OFF while labelling)', false);
  Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'red', fillColor: '00000000'}), {}, 'My tile');

  // ---------- 3 Step 1: draw the stratified random sample ----------
  if (SAMPLE_ASSET === '') {
    var pts = K === 2 ? [N_UNCHANGED, N_CHANGED] : IDX.map(function() { return N_PER_CLASS; });
    // seed = your student number, so your sample is your own and repeatable.
    var sample = map.stratifiedSample({numPoints: pts[0], classBand: 'stratum', classValues: IDX, classPoints: pts,
      region: AREA, scale: SRC.scale, projection: 'EPSG:3577', seed: STUDENT_NUMBER, geometries: true, tileScale: 4})
      .randomColumn('order', 7).sort('order');   // shuffled, so the labelling order does not follow the map classes
    var list = sample.toList(1000);
    sample = ee.FeatureCollection(ee.List.sequence(0, list.size().subtract(1)).map(function(i) {
      return ee.Feature(list.get(i)).set('pid', i).select(['stratum', 'pid']);
    }));
    print('3: Points per map class (stratum: count). A class with fewer points than asked is smaller than that many pixels',
          sample.aggregate_histogram('stratum'));
    Map.addLayer(sample, {color: 'yellow'}, '3: Sample points (off while labelling)', false);
    Export.table.toAsset({collection: sample, description: 'Prac04c_sample_' + MAP_SOURCE + '_mytile',
      assetId: 'prac04c_sample_' + MAP_SOURCE});
    print('3: Next: Tasks tab → RUN Prac04c_sample_' + MAP_SOURCE + '_mytile. When it has finished, paste its ID into SAMPLE_ASSET and Run.');
    return;
  }

  // ---------- 4 Step 2: label the points (labelling panel) ----------
  var sampleFC = ee.FeatureCollection(SAMPLE_ASSET).sort('pid');
  var square = Map.addLayer(ee.FeatureCollection([]), {color: 'cyan'}, 'Current point (label what is inside the square)');
  sampleFC.evaluate(function(fc) {
    var feats = fc.features, N = feats.length;
    var labels = MY_REF_LABELS.slice(0, N);
    while (labels.length < N) labels.push(null);
    var k = labels.indexOf(null); if (k < 0) k = 0;
    var panel = ui.Panel({style: {position: 'top-left', width: '290px', padding: '6px'}});
    var head = ui.Label('', {fontWeight: 'bold'}), status = ui.Label('');
    function done() { return labels.filter(function(x) { return x !== null; }).length; }
    function show() {
      var c = feats[k].geometry.coordinates;
      Map.setCenter(c[0], c[1], SRC.scale > 10 ? 16 : 17);
      // a square the size of one map pixel, centred on the point
      square.setEeObject(ee.FeatureCollection([ee.Feature(ee.Geometry.Point(c).buffer(SRC.scale / 2, 1, 'EPSG:3577').bounds(1, 'EPSG:3577'))]));
      var cur = labels[k] === null ? 'not labelled' : (labels[k] < 0 ? "can't tell" : SRC.names[labels[k]]);
      head.setValue('Point ' + (k + 1) + ' of ' + N + ' (pid ' + feats[k].properties.pid + '): ' + cur);
      status.setValue('Labelled: ' + done() + ' of ' + N);
    }
    function setLabel(v) { labels[k] = v; if (k < N - 1) k += 1; show(); }
    panel.add(ui.Label(SRC.question, {whiteSpace: 'pre-wrap'}));
    panel.add(head);
    SRC.names.forEach(function(nm, i) { panel.add(ui.Button(i + ' ' + nm, function() { setLabel(i); })); });
    panel.add(ui.Button("Can't tell (excluded)", function() { setLabel(-1); }));
    panel.add(ui.Panel([ui.Button('← Back', function() { if (k > 0) k -= 1; show(); }),
                        ui.Button('Next →', function() { if (k < N - 1) k += 1; show(); })], ui.Panel.Layout.flow('horizontal')));
    panel.add(ui.Button('Print my labels', function() {
      print('var MY_REF_LABELS = [' + labels.map(function(x) { return x === null ? 'null' : x; }).join(', ') + '];');
      print('Copy the line above into the script in place of the MY_REF_LABELS line (' + done() + ' of ' + N + ' labelled).');
    }));
    panel.add(status);
    Map.add(panel);
    show();
  });

  // ---------- 5 Step 3: estimates (only when every point has a label) ----------
  var complete = MY_REF_LABELS.length > 0 && MY_REF_LABELS.indexOf(null) === -1;
  if (!complete) { print('5: Results appear when MY_REF_LABELS holds a label for every point.'); return; }
  ee.Dictionary({groups: areaGroups, strata: sampleFC.aggregate_array('stratum')}).evaluate(function(d) {
    if (d.strata.length !== MY_REF_LABELS.length) {
      print('⚠ MY_REF_LABELS has ' + MY_REF_LABELS.length + ' labels but the sample has ' + d.strata.length +
            ' points. Did you paste labels made for another sample?');
      return;
    }
    var areas = IDX.map(function() { return 0; });
    d.groups.forEach(function(g) { if (g.stratum >= 0 && g.stratum < K) areas[g.stratum] = g.sum; });
    var mapCls = [], refCls = [], skipped = 0;
    d.strata.forEach(function(s, i) {
      if (MY_REF_LABELS[i] < 0) skipped += 1; else { mapCls.push(s); refCls.push(MY_REF_LABELS[i]); }
    });
    if (skipped > 0) print("5: Points labelled 'can't tell' and left out: " + skipped + ' (say so; if many, label them again)');
    var R = olofsson(K, areas, mapCls, refCls);
    var r2 = function(x) { return x === null ? '—' : Math.round(x * 100) / 100; };
    var em = [['Map class \\ reference'].concat(SRC.names).concat(['Points'])];
    IDX.forEach(function(i) { em.push([SRC.names[i]].concat(R.nij[i]).concat([R.n[i]])); });
    print(ui.Chart(em, 'Table', {title: '5: Error matrix of sample points: rows = map class, columns = your reference label'}));
    var tab = [['Class', 'Mapped area (ha)', 'Points', "User's acc.", '± 95 % CI', "Producer's acc.", '± 95 % CI',
                'Estimated area (ha)', '± 95 % CI (ha)']];
    R.cls.forEach(function(c) {
      tab.push([SRC.names[c.cls], Math.round(c.mapArea), c.n, r2(c.U), r2(c.U_ci), r2(c.P), r2(c.P_ci),
                Math.round(c.area), Math.round(c.area_ci)]);
    });
    print(ui.Chart(tab, 'Table', {title: '5: Area-adjusted accuracy and area (Olofsson et al. 2014), ' + MAP_SOURCE}));
    print('5: Overall accuracy (area-weighted) and ± 95 % CI', r2(R.OA), r2(R.OA_ci));
    print('5: Sample size note: points per class here are below the 50–100 points per rare class (more for common classes) recommended by Olofsson et al. (2014); report this with your results.');
    R.cls.forEach(function(c) {
      if (c.n < 2) print('⚠ ' + SRC.names[c.cls] + ': fewer than 2 points, so its user\'s accuracy has no confidence interval.');
    });
    if (K === 2) {
      var ch = R.cls[1];
      print('5: ' + SRC.names[1] + ' area (ha): mapped ' + Math.round(ch.mapArea) + '; estimated ' + Math.round(ch.area) +
            ' ± ' + Math.round(ch.area_ci) + ' (95 % CI)');
    }
  });
}

// Olofsson et al. (2014), equations 1–10, in plain JavaScript (it runs in your browser).
// K classes; areas[i] = mapped area of class i; mapCls[k] and refCls[k] = map class and your label of point k.
// p_ij = W_i n_ij / n_i is the estimated share of the tile that is map class i and reference class j.
function olofsson(K, areas, mapCls, refCls) {
  var A = areas.reduce(function(s, a) { return s + a; }, 0);
  var n = [], nij = [], i, j, k;
  for (i = 0; i < K; i++) { n.push(0); nij.push([]); for (j = 0; j < K; j++) nij[i].push(0); }
  for (k = 0; k < mapCls.length; k++) { n[mapCls[k]] += 1; nij[mapCls[k]][refCls[k]] += 1; }
  var W = areas.map(function(a) { return a / A; });   // W_i = share of the tile mapped as class i
  var p = [];
  for (i = 0; i < K; i++) { p.push([]); for (j = 0; j < K; j++) p[i].push(n[i] > 0 ? W[i] * nij[i][j] / n[i] : 0); }
  var pCol = [], OA = 0, vOA = 0, res = [];
  for (j = 0; j < K; j++) { var s = 0; for (i = 0; i < K; i++) s += p[i][j]; pCol.push(s); }
  for (i = 0; i < K; i++) {
    if (n[i] > 1) { var U = nij[i][i] / n[i]; vOA += W[i] * W[i] * U * (1 - U) / (n[i] - 1); }
    OA += p[i][i];
  }
  for (j = 0; j < K; j++) {
    var v = 0;   // variance of the estimated area share of reference class j (eq. 10)
    for (i = 0; i < K; i++) if (n[i] > 1) { var q = nij[i][j] / n[i]; v += W[i] * W[i] * q * (1 - q) / (n[i] - 1); }
    var Uj = n[j] > 0 ? nij[j][j] / n[j] : null;   // user's accuracy (eq. 2)
    var vU = n[j] > 1 ? Uj * (1 - Uj) / (n[j] - 1) : null;
    var Ncol = 0; for (i = 0; i < K; i++) if (n[i] > 0) Ncol += areas[i] * nij[i][j] / n[i];
    var P = pCol[j] > 0 ? p[j][j] / pCol[j] : null, vP = null;   // producer's accuracy (eq. 3) and its variance (eq. 7)
    if (P !== null && n[j] > 1) {
      var t2 = 0;
      for (i = 0; i < K; i++) if (i !== j && n[i] > 1) { var r = nij[i][j] / n[i]; t2 += areas[i] * areas[i] * r * (1 - r) / (n[i] - 1); }
      vP = (areas[j] * areas[j] * (1 - P) * (1 - P) * vU + P * P * t2) / (Ncol * Ncol);
    }
    res.push({cls: j, n: n[j], mapArea: areas[j], U: Uj, U_ci: vU === null ? null : 1.96 * Math.sqrt(vU),
              P: P, P_ci: vP === null ? null : 1.96 * Math.sqrt(vP), area: A * pCol[j], area_ci: 1.96 * A * Math.sqrt(v)});
  }
  return {OA: OA, OA_ci: 1.96 * Math.sqrt(vOA), cls: res, nij: nij, n: n, W: W};
}

// Q: Compare each class's estimated area with its mapped area. Which classes does your map over- or under-estimate,
//    and what does the error matrix say about why (omission or commission)?
// Q: Why is the confidence interval of a rare class so wide, and how would more points change it?
// Q: Your reference labels come from imagery, not the field. Name two ways that could bias the estimates.
// EXT: Choose the points per class with Olofsson et al.'s (2014) sample-size guidance (eq. 13) for a target SE of overall accuracy, and compare the CIs.
