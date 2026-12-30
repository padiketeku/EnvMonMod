/**** Prac 06 — Land clearing: historic and recent clearing in the Douglas–Daly (Northern Territory)
 * Part A: historic tree-cover loss (Hansen Global Forest Change, 2001–2024) + Landsat cross-check.
 * Part B: annual clearing detection with Sentinel-2 dry-season composites → clearing patches
 *         (teaching example: composites 2018–2025, clearing detected 2019–2024; your tile: your clearing period).
 * Context: in the NT, clearing native vegetation generally needs approval — under the Planning Act 1999
 * (freehold land) or the Pastoral Land Act 1992 (pastoral leases). Satellite monitoring supports compliance
 * and reporting.
 * Run entirely in the GEE Code Editor.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks how much woody vegetation has been cleared in the Douglas–Daly (or in your own tile), and when.
 *   Part A summarises a global tree-cover loss product (Hansen) per year and checks it against Landsat NDVI.
 *   Part B builds our own rule-based clearing map from Sentinel-2 dry-season NDVI and a bare soil index,
 *   then turns cleared pixels into patch polygons that could be checked against clearing approvals.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in MY ALLOCATION. USE_MY_TILE (RUN ON section): false = teaching example,
 *       true = your tile and your clearing period (MY_CLEARING_START to MY_CLEARING_START + 4).
 *       Optional EDIT lines: TREE_COVER_THRESHOLD (Part A) and the four clearing thresholds
 *       NDVI_DROP, NDVI_LOW, BSI_RISE, PERSIST (Part B).
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for charts and patch counts, turn layers on/off in the Map's Layers list,
 *       and start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: study area outline, Hansen tree cover 2000 and loss year, Landsat dNDVI 2005→2023, Sentinel-2 NDVI in the
 *     first and last composite years, Sentinel-2 clearing year, clearing patch outlines and the 10 largest patches.
 *   - Console: years used, Sentinel-2 scenes per composite, column charts of Hansen loss (ha/yr) and Sentinel-2
 *     clearing (ha/yr) with totals, number of patches ≥ 1 ha, area and share in patches 1–20 ha and ≥ 20 ha,
 *     and a table of the 10 largest patches with centroid lon/lat.
 *
 * DATA:
 *   - Hansen Global Forest Change v1.12, UMD/hansen/global_forest_change_2024_v1_12, 30 m, 2000–2024.
 *   - Landsat 5 C2 L2 (LANDSAT/LT05/C02/T1_L2) for 2005 and Landsat 8/9 C2 L2 (LANDSAT/LC08/C02/T1_L2,
 *     LANDSAT/LC09/C02/T1_L2) for 2023, 30 m, dry season May–Sep.
 *   - Sentinel-2 surface reflectance, COPERNICUS/S2_SR_HARMONIZED, 10 m (20 m for B11), Jun–Sep of each year in YEARS.
 *   - Cloud Score+, GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED, 10 m, matched to each Sentinel-2 image.
 *   - Dynamic World, GOOGLE/DYNAMICWORLD/V1, 10 m, May–Sep of the first composite year (tree probability, woody baseline).
 *
 * LINKS: pracs/prac06-monitoring-land-clearing.md (course repository). Feeds Prac 06 and AT4 Part 2.
 *
 * KEY GEE IDEAS:
 *   - Grouped reducers: Reducer.sum().group() inside reduceRegion gives area per class (here per year).
 *   - ee.Image.pixelArea() to turn pixel counts into hectares (scale matters: 30 m vs 10 m).
 *   - A client-side JavaScript for loop that builds a server-side image with .where().
 *   - reduceToVectors to turn a raster into polygons; Export.image/Export.table to Drive and Assets.
 *
 * Q = core (ENV306 and ENV506). EXT = ENV506 extension.
 ****/


// ===================== MY ALLOCATION — edit STUDENT_NUMBER only =====================
// This block is identical in every prac script. It works out YOUR tile, YOUR years and YOUR AT4 settings from
// your student number, exactly as prac00 does, so you never need to paste a polygon or load an asset.
// EDIT the next line: your digits only (s123456 → 123456). Use the same number in every script.
var STUDENT_NUMBER = 123456;   // <-- EDIT HERE
var COHORT_SALT = 2026;        // staff only: rotates allocations between cohorts. Do not change.
if (STUDENT_NUMBER === 123456) {
  print('⚠ STUDENT_NUMBER is still the example (123456). Edit it at the top of the script, or your results are not for your tile.');
}
// pickC: the same deterministic pick as prac00, done in your browser (plain JavaScript numbers).
function pickC(list, k) { return list[(STUDENT_NUMBER * k + COHORT_SALT) % list.length]; }
function rangeC(a, b) { var out = []; for (var y = a; y <= b; y++) out.push(y); return out; }
// Your personal years and settings (plain numbers and text, usable anywhere in the script).
var MY_AT3_YEAR = pickC(rangeC(2005, 2024), 31);                     // AT3 focus year (Pracs 02–03)
var MY_AT1_GAP = pickC([5, 6, 7, 8], 17);
var MY_AT1_YEAR_A = pickC(rangeC(2014, 2024 - MY_AT1_GAP), 37);      // AT1 years (Prac 05)
var MY_AT1_YEAR_B = MY_AT1_YEAR_A + MY_AT1_GAP;
var MY_CLEARING_START = pickC([2019, 2020], 13);                     // AT4 Part 2 clearing period: START to START + 4
var MY_FIRE_START = pickC([2010, 2011], 11);                         // AT4 Part 3 fire window: START to START + 9 (ends 2019 or 2020)
var MY_CROC_RIVER = pickC(['Adelaide', 'Mary', 'Daly', 'Liverpool', 'Blyth', 'Glyde'], 19);   // elective (c)
var MY_URBAN_SITE = pickC(['Palmerston', 'Darwin northern suburbs', 'Litchfield rural fringe', 'Katherine',
                           'Alice Springs', 'Nhulunbuy'], 23);                                  // elective (d)
var MY_URBAN_PAIR = pickC([[2016, 2024], [2017, 2025], [2018, 2025], [2016, 2023]], 29);        // elective (d)
var MY_SPECIES = pickC(['Gouldian finch (Erythrura gouldiae)', 'Partridge pigeon (Geophaps smithii)',
  'Northern quoll (Dasyurus hallucatus)', 'Black-footed tree-rat (Mesembriomys gouldii)',
  'Brush-tailed rabbit-rat (Conilurus penicillatus)', 'Red goshawk (Erythrotriorchis radiatus)'], 43);   // elective (a)
var MY_ALPHA_PAIR = pickC([[2018, 2024], [2019, 2024], [2018, 2023], [2019, 2023]], 41);        // elective (b)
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
var TEACHING_AREA = ee.Geometry.Rectangle([130.9, -14.2, 131.6, -13.6]);   // teaching example: Douglas–Daly box
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Douglas–Daly box');
// Years. Your AT4 clearing period is MY_CLEARING_START to MY_CLEARING_START + 4 (from MY ALLOCATION).
//   Part A (Hansen): teaching example = all loss years 2001–2024; your tile = your clearing period only.
//   Part B (Sentinel-2): clearing in year t needs the composite of year t − 1 (before) and year t + 1 (persistence),
//   so the composites run from one year before to one year after the years you want detected.
//   Teaching example: composites 2018–2025, clearing detected 2019–2024.
//   Your tile: composites (MY_CLEARING_START − 1) to (MY_CLEARING_START + 5), clearing detected exactly in your period.
var PERIOD_FIRST = USE_MY_TILE ? MY_CLEARING_START : 2001;       // first Hansen loss year summarised
var PERIOD_LAST = USE_MY_TILE ? MY_CLEARING_START + 4 : 2024;    // last Hansen loss year summarised (v1.12 ends 2024)
var YEARS = USE_MY_TILE ? rangeC(MY_CLEARING_START - 1, MY_CLEARING_START + 5) : rangeC(2018, 2025);   // S2 composite years
print('A: Hansen loss years summarised', PERIOD_FIRST + '–' + PERIOD_LAST);
print('B: Sentinel-2 composite years', YEARS[0] + '–' + YEARS[YEARS.length - 1],
      'clearing detected for', YEARS[1] + '–' + YEARS[YEARS.length - 2]);

// ---------- 1 Study area ----------
// Draw the outline of AREA, and prepare a pixel-area image used for all area totals.
Map.centerObject(AREA, USE_MY_TILE ? 12 : 10);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // paint draws the outline only (width 2 px)
var areaHa = ee.Image.pixelArea().divide(1e4);   // each pixel's area in m², ÷ 10 000 = hectares
// Size of the study area, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// =====================================================================
// PART A — Historic loss (Hansen GFC)
// =====================================================================
// Hansen GFC is a ready-made global map of tree-cover loss per year. We first decide what counts as
// "forest" in 2000, keep loss only in those pixels and in the years PERIOD_FIRST–PERIOD_LAST, then total the hectares lost each year.
var GFC_ID = 'UMD/hansen/global_forest_change_2024_v1_12';   // loss years 2001–2024; check the catalogue for a newer version
var gfc = ee.Image(GFC_ID).clip(AREA);
var TREE_COVER_THRESHOLD = 20;   // % canopy cover in 2000 — savanna woodland is often 10–50 %
// TREE_COVER_THRESHOLD is a starting value — test others (see the first Q below).
var forest2000 = gfc.select('treecover2000').gte(TREE_COVER_THRESHOLD);   // 1 = "forest" in 2000
// lossyear is 1–24 (= 2001–2024); keep only loss in the years PERIOD_FIRST–PERIOD_LAST.
var inPeriod = gfc.select('lossyear').gte(PERIOD_FIRST - 2000).and(gfc.select('lossyear').lte(PERIOD_LAST - 2000));
var loss = gfc.select('loss').and(forest2000).and(inPeriod);            // 1 = forest in 2000, lost in the period
var lossYear = gfc.select('lossyear').updateMask(loss).add(2000);       // lossyear + 2000 = the calendar year

Map.addLayer(gfc.select('treecover2000'), {min: 0, max: 80, palette: ['white', 'darkgreen']}, 'A: Tree cover 2000 (%)', false);
Map.addLayer(lossYear, {min: PERIOD_FIRST, max: PERIOD_LAST, palette: ['yellow', 'orange', 'red']}, 'A: Hansen loss year');

// Grouped reducer: band 0 = area (ha) to sum, band 1 = lossyear used as the group label.
// Result is a list of {year, sum} dictionaries. scale 30 = Hansen pixel size; maxPixels lifts the default limit.
var lossByYear = areaHa.updateMask(loss).addBands(gfc.select('lossyear')).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}),
  geometry: AREA, scale: 30, maxPixels: 1e10});
// Convert the list of groups into a FeatureCollection (one feature per year) so it can be charted.
var lossFc = ee.FeatureCollection(ee.List(lossByYear.get('groups')).map(function(g) {
  g = ee.Dictionary(g);
  return ee.Feature(null, {year: ee.Number(g.get('year')).add(2000), area_ha: g.get('sum')});
}));
print(ui.Chart.feature.byFeature(lossFc, 'year', 'area_ha').setChartType('ColumnChart')
  .setOptions({title: 'A: Hansen tree cover loss (ha), canopy >= ' + TREE_COVER_THRESHOLD + '%', legend: {position: 'none'}}));
print('A: Hansen loss total (ha) in the years summarised', lossFc.aggregate_sum('area_ha'));

// Landsat cross-check: dry-season NDVI 2005 vs 2023
// An independent check on Hansen: where woody cover was removed, dry-season NDVI should drop between the two dates.
// prepLs takes the NIR and red band names as arguments because Landsat 5 and 8/9 number them differently.
function prepLs(img, nir, red) {
  var qa = img.select('QA_PIXEL');
  var mask = qa.bitwiseAnd(1 << 3).eq(0).and(qa.bitwiseAnd(1 << 4).eq(0));   // bit 3 = cloud, bit 4 = shadow; 0 = clear
  var sr = img.select('SR_B.').multiply(0.0000275).add(-0.2);   // all SR bands (regex); C2 scale × 0.0000275, offset −0.2
  return sr.normalizedDifference([nir, red]).rename('NDVI').updateMask(mask);   // NDVI is unitless, −1 to 1
}
// Median of all clear dry-season (May–Sep) images in each year: less cloud and a robust "typical" value.
var ndvi2005 = ee.ImageCollection('LANDSAT/LT05/C02/T1_L2').filterBounds(AREA).filterDate('2005-05-01', '2005-09-30')
  .map(function(i) { return prepLs(i, 'SR_B4', 'SR_B3'); }).median();   // Landsat 5: B4 = NIR, B3 = red
var ndvi2023 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
  // Landsat 8/9: B5 = NIR, B4 = red
  .filterBounds(AREA).filterDate('2023-05-01', '2023-09-30').map(function(i) { return prepLs(i, 'SR_B5', 'SR_B4'); }).median();
// Red = NDVI fell (possible clearing), blue = NDVI rose.
Map.addLayer(ndvi2023.subtract(ndvi2005).clip(AREA), {min: -0.4, max: 0.4, palette: ['#b2182b', '#f7f7f7', '#2166ac']}, 'A: Landsat dNDVI 2005→2023', false);

// =====================================================================
// PART B — Annual clearing detection with Sentinel-2 (composite years in YEARS)
// =====================================================================
// Build one cloud-free dry-season composite per year, apply simple change rules year to year,
// then clean the result (minimum patch size) and convert it to polygons.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');   // per-pixel cloud scores for Sentinel-2
// s2Dry(year): median NDVI and BSI composite for 1 June – 30 September of that year (mid/late dry season, few clouds).
// The number of Sentinel-2 scenes used is stored as 'n_scenes' and printed below (0 = an empty composite).
// Note: the Earth Engine catalogue warns that 2017–2018 Sentinel-2 surface reflectance is not yet global. A staff test
// found 6–37 scenes for every pixel of the Daly catchment in May–Sep 2018; still check the printed counts for your AREA.
function s2Dry(year) {
  var c = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA)
    .filterDate(ee.Date.fromYMD(year, 6, 1), ee.Date.fromYMD(year, 9, 30))
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each S2 image
    .map(function(img) {
      // cs_cdf runs 0 (cloudy) to 1 (clear); keep ≥ 0.6 (a common starting value — test others).
      // ÷ 10000 converts S2 digital numbers to reflectance (0–1).
      var r = img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000);
      var ndvi = r.normalizedDifference(['B8', 'B4']).rename('NDVI');   // B8 = NIR, B4 = red
      // Bare Soil Index: ((SWIR1 + Red) − (NIR + Blue)) / ((SWIR1 + Red) + (NIR + Blue))
      // BSI rises when vegetation is replaced by bare soil. B11 = SWIR1, B2 = blue.
      var bsi = r.expression('((S + R) - (N + B)) / ((S + R) + (N + B))',
        {S: r.select('B11'), R: r.select('B4'), N: r.select('B8'), B: r.select('B2')}).rename('BSI');
      return ndvi.addBands(bsi);
    });
  // median per pixel: robust to leftover cloud and single burnt dates
  return c.median().clip(AREA).set('year', year).set('n_scenes', c.size());
}
var composites = YEARS.map(s2Dry);   // client-side JavaScript array of server-side images, one per year in YEARS
// Check: every year should have at least a few scenes. A 0 means that year's composite is empty and the
// clearing rules that use it will fail or return nothing.
print('B: Sentinel-2 scenes per dry-season composite (year: number of scenes)',
  ee.Dictionary.fromLists(YEARS.map(String), composites.map(function(img) { return img.get('n_scenes'); })));

// Woody vegetation baseline: Dynamic World tree probability in the first composite year (YEARS[0])
// Mean 'trees' probability > 0.4 = woody (a starting value — test others). Only woody pixels can be "cleared".
var woodyBase = ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(AREA)
  .filterDate(ee.Date.fromYMD(YEARS[0], 5, 1), ee.Date.fromYMD(YEARS[0], 9, 30)).select('trees').mean().gt(0.4).clip(AREA);

// Rules (teaching thresholds — test them!):
//  cleared in year t if NDVI fell by > 0.20 from year t−1, NDVI(t) < 0.30, BSI rose by > 0.05,
//  AND NDVI stays below 0.35 in year t+1 (persistence, separates clearing from fire scars).
var NDVI_DROP = 0.20, NDVI_LOW = 0.30, BSI_RISE = 0.05, PERSIST = 0.35;   // EDIT: all NDVI/BSI units (unitless)
var clearingYear = ee.Image(0);   // start with 0 everywhere = "not cleared"
// Client-side loop over the middle years (all but the first and last in YEARS): each needs a year before AND a year after.
for (var i = 1; i < YEARS.length - 1; i++) {
  var prev = composites[i - 1], cur = composites[i], next = composites[i + 1];
  var cleared = prev.select('NDVI').subtract(cur.select('NDVI')).gt(NDVI_DROP)   // big NDVI drop
    .and(cur.select('NDVI').lt(NDVI_LOW))                                       // now low NDVI
    .and(cur.select('BSI').subtract(prev.select('BSI')).gt(BSI_RISE))           // more bare soil
    .and(next.select('NDVI').lt(PERSIST))                                       // still low next year
    .and(woodyBase);                                                             // was woody in the first year
  // Record the year only if the pixel has not already been flagged — keeps the FIRST clearing year.
  clearingYear = clearingYear.where(cleared.and(clearingYear.eq(0)), YEARS[i]);
}
clearingYear = clearingYear.selfMask().rename('clear_year');   // selfMask hides the 0 (never cleared) pixels
// Minimum mapping unit ~1 ha (100 S2 pixels)
// connectedPixelCount counts each patch's pixels (up to 200; true = 8-neighbour connection); drop patches < 100 px.
// WARNING: on the Map, connectedPixelCount is worked out at the zoom level you are viewing, so the MMU you see on screen
// can differ from the printed and exported results, which are all computed at scale 10 m.
clearingYear = clearingYear.updateMask(clearingYear.connectedPixelCount(200, true).gte(100));

Map.addLayer(composites[0].select('NDVI'), {min: 0, max: 0.8, palette: ['brown', 'white', 'green']}, 'B: S2 NDVI first year (' + YEARS[0] + ')', false);
Map.addLayer(composites[YEARS.length - 1].select('NDVI'), {min: 0, max: 0.8, palette: ['brown', 'white', 'green']}, 'B: S2 NDVI last year (' + YEARS[YEARS.length - 1] + ')', false);
Map.addLayer(clearingYear, {min: YEARS[1], max: YEARS[YEARS.length - 2], palette: ['#fee08b', '#fdae61', '#f46d43', '#d73027', '#a50026', '#67001f']}, 'B: S2 clearing year');

// Area per year
// Same grouped-reducer pattern as Part A, but at scale 10 (Sentinel-2 pixel size).
// tileScale 8 splits the work into smaller tiles so the calculation does not run out of memory.
var clearByYear = areaHa.addBands(clearingYear).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}),
  geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 8});
var clearFc = ee.FeatureCollection(ee.List(clearByYear.get('groups')).map(function(g) {
  g = ee.Dictionary(g);
  return ee.Feature(null, {year: g.get('year'), area_ha: g.get('sum')});
}));
print(ui.Chart.feature.byFeature(clearFc, 'year', 'area_ha').setChartType('ColumnChart')
  .setOptions({title: 'B: Sentinel-2 clearing detected (ha)', legend: {position: 'none'}}));
print('B: Sentinel-2 clearing total (ha), all detected years', clearFc.aggregate_sum('area_ha'));

// Clearing patches as polygons (for compliance checks against approved clearing)
// reduceToVectors joins touching pixels with the same clear_year into one polygon (eightConnected = diagonals count).
// toInt() is needed because reduceToVectors works on integer images.
// Over the large teaching box the patch statistics below can time out in the Console: if they do, set USE_MY_TILE = true
// (a 20 km tile is much quicker) or start the patch export (Tasks tab) and read the shapefile in a GIS.
var patches = clearingYear.toInt().reduceToVectors({geometry: AREA, scale: 10, geometryType: 'polygon',
  labelProperty: 'clear_year', eightConnected: true, maxPixels: 1e11, tileScale: 8})
  .map(function(f) { return f.set('area_ha', f.area(1).divide(1e4)); })   // polygon area in m² (1 m error margin) → ha
  .filter(ee.Filter.gte('area_ha', 1));                                    // keep patches ≥ 1 ha
// fillColor '00000000' = fully transparent fill, so only outlines show.
Map.addLayer(patches.style({color: 'black', fillColor: '00000000', width: 1}), {}, 'B: Clearing patches (outline)');
print('Number of clearing patches >= 1 ha', patches.size());

// Patch size classes: Thomas et al. (2024) assessed only clearing larger than 20 ha.
// How much of the clearing (in patches >= 1 ha) is in patches of 1–20 ha, which such a study would miss?
// Note: touching pixels cleared in different years form separate patches (one per clear_year).
var smallHa = ee.Number(patches.filter(ee.Filter.lt('area_ha', 20)).aggregate_sum('area_ha'));
var largeHa = ee.Number(patches.filter(ee.Filter.gte('area_ha', 20)).aggregate_sum('area_ha'));
var totalHa = smallHa.add(largeHa);
print('B: Clearing (ha) in patches 1–20 ha', smallHa);
print('B: Clearing (ha) in patches >= 20 ha', largeHa);
print('B: Share (%) of patch clearing in patches 1–20 ha',
  ee.Algorithms.If(totalHa.gt(0), smallHa.divide(totalHa).multiply(100), 'no patches >= 1 ha in AREA'));
print('B: Share (%) of patch clearing in patches >= 20 ha',
  ee.Algorithms.If(totalHa.gt(0), largeHa.divide(totalHa).multiply(100), 'no patches >= 1 ha in AREA'));

// The 10 largest patches: a separate cyan layer, and a table with each patch's centroid (lon/lat, degrees)
// so you can find it again (type the lat, lon into the Code Editor search box, or zoom there with the satellite basemap).
var largest10 = patches.sort('area_ha', false).limit(10);   // false = descending order
Map.addLayer(largest10.style({color: '00ffff', fillColor: '00ffff66', width: 2}), {}, 'B: 10 largest patches (cyan)');
var largest10Table = largest10.map(function(f) {
  var xy = f.geometry().centroid(1).coordinates();   // [lon, lat] of the patch centre
  return ee.Feature(null, {area_ha: ee.Number(f.get('area_ha')).round(), clear_year: f.get('clear_year'),
                           lon: xy.get(0), lat: xy.get(1)});
});
print('B: 10 largest patches (area_ha, clear_year, centroid lon/lat)', largest10Table);

// ---------- 6 Export ----------
// Three exports — start each in the Tasks tab. Names end in 'example' or 'mytile' so the two runs do not overwrite each other.
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';
// 1) Hansen loss year as a GeoTIFF: Int16 keeps the file small; scale 30 m;
//    crs EPSG:3577 = GDA94 / Australian Albers (equal-area, metres, valid for the whole NT); maxPixels lifts the default limit.
Export.image.toDrive({image: lossYear.toInt16(), description: 'Prac06_Hansen_lossyear_' + RUN_TAG, folder: 'GEE_NT',
  region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10});
// 2) Clearing patches as a shapefile for GIS (QGIS/ArcGIS). This also works when the Console patch statistics time out.
Export.table.toDrive({collection: patches, description: 'Prac06_S2_clearing_patches_' + RUN_TAG, folder: 'GEE_NT', fileFormat: 'SHP'});
// 3) The same patches as an Earth Engine Asset, so later scripts can load them without recomputing.
Export.table.toAsset({collection: patches, description: 'Prac06_patches_asset_' + RUN_TAG, assetId: 'Prac06_clearing_patches_' + RUN_TAG});

// Q: Re-run Part A with TREE_COVER_THRESHOLD = 10, 30, 50. How does total loss change? What does "forest" mean in a savanna?
// Q: In Part B, which years show most clearing? Inspect three patches with the satellite basemap: what replaced the woodland?
// Q: Why is the persistence rule (year t+1) needed in the Top End? (Hint: fire scars.)
// Q: Compare Part A (Hansen) and Part B (S2) for the same years (teaching example 2019–2024; your tile: your clearing period). Where do they disagree and why (resolution, definitions, thresholds)?
// EXT: Calibrate NDVI_DROP and BSI_RISE: digitise 30 cleared and 30 uncleared points (geometry tools) and choose thresholds that maximise F1.
// EXT: Estimate area-adjusted clearing (Olofsson et al. 2014) with a stratified random sample interpreted in the Code Editor.
// EXT: Design a monthly near-real-time clearing alert for a regulator. What latency, minimum patch size and false-alarm rate are acceptable?
