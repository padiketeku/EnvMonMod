/**** Prac 08c — Surface water and wetland dynamics (Kakadu / Mary River floodplains, NT, or your tile)
 * Data: JRC Global Surface Water v1.4 (Landsat, 1984–2021), Sentinel-2 MNDWI (2017–present).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks where and how often open water occurs on the Mary, Wildman, West and South Alligator River floodplains.
 *   It maps the JRC long-term water layers (how often, how many months, how it changed 1984→2021), charts
 *   seasonal vs permanent water area each year, and compares late-wet and late-dry 2024 water from Sentinel-2 MNDWI.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) EDIT line: USE_MY_TILE (section RUN ON): false = teaching example, true = your tile (tile check and AT4).
 *       Optional EDIT lines: the wet/dry date windows for wetMNDWI and dryMNDWI.
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for the chart and water areas, turn layers on/off in the Map's Layers list,
 *       and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: JRC water occurrence (%), seasonality (months/year), transition class 1984→2021,
 *     and Sentinel-2 water (MNDWI > 0) for 1 Mar – 14 Apr and 15 Sep – 31 Oct 2024.
 *   - Console: stacked column chart of seasonal and permanent water area (km²) per year, a chart and table of the
 *     no-data area (km²) per year, and open-water area (km²) for late wet vs late dry 2024.
 *
 * DATA:
 *   - JRC Global Surface Water v1.4, JRC/GSW1_4/GlobalSurfaceWater, 30 m, 1984–2021 summary layers.
 *   - JRC Yearly Water Classification History v1.4, JRC/GSW1_4/YearlyHistory, 30 m, one image per year 1984–2021.
 *   - Sentinel-2 surface reflectance, COPERNICUS/S2_SR_HARMONIZED, B3 (10 m) and B11 (20 m), 1 Mar – 14 Apr and 15 Sep – 31 Oct 2024.
 *   - Cloud Score+, GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED, 10 m, matched to each Sentinel-2 image.
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08, Activity 8.5 (the tile check, and AT4 option (c), surface water and wetlands).
 *
 * KEY GEE IDEAS:
 *   - Using a ready-made global product (JRC) and its band meanings and class codes.
 *   - map() over an ImageCollection with a grouped reducer inside, to get area per class per year.
 *   - Server-side conditionals (ee.Algorithms.If) when a class may be missing in some years.
 *   - reduceRegion arguments (scale, maxPixels, tileScale) — here also given by position, not by name.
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
// false = the teaching example (coastal floodplains between Darwin and Kakadu). true = your own 20 km tile.
// Nothing else needs editing to switch: every section below uses aoi.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile (tile check in section 1b, and the AT4 surface-water option)
var TEACHING_AREA = ee.Geometry.Rectangle([131.60, -12.95, 132.70, -12.10]);   // Mary, Wildman, West & South Alligator floodplains
var aoi = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Mary, Wildman, West and South Alligator floodplains');
Map.centerObject(aoi, USE_MY_TILE ? 12 : 9);
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // export names: letters, digits, _ and - only

// ---------- 1b Tile check: which AT4 option does this area permit? ----------
// The dominant surface differs between tiles: some have floodplain and wetland, a few have mangroves (near the coast),
// most are savanna woodland. These numbers tell you which AT4 option (part 4) your tile can support.
var haImgCheck = ee.Image.pixelArea().divide(1e4);   // pixel area in hectares
var wcCheck = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map');
var wcHa = ee.Dictionary(haImgCheck.addBands(wcCheck).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}), geometry: aoi, scale: 10, maxPixels: 1e11, tileScale: 4}).get('groups'));
print('1b: WorldCover 2021 area by class in AREA (ha; 10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water, 90 herbaceous wetland, 95 mangrove)', wcHa);
var everWater = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(0);
print('1b: Area where JRC saw water at least once 1984–2021 (ha)', haImgCheck.updateMask(everWater).reduceRegion({
  reducer: ee.Reducer.sum(), geometry: aoi, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));
print('1b: Mangrove area c. 2000, Giri (ha)', haImgCheck.updateMask(ee.ImageCollection('LANDSAT/MANGROVE_FORESTS').mosaic().gt(0))
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: aoi, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));

// ---------- 2 Data ----------
// JRC Global Surface Water: water mapped from every Landsat image since 1984.
// gsw = one image of long-term summaries; yearly = one image per year with a water class per pixel.
var gsw = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').clip(aoi);
var yearly = ee.ImageCollection('JRC/GSW1_4/YearlyHistory');   // 0 no data, 1 not water, 2 seasonal, 3 permanent

// ---------- 3 Visualise JRC layers ----------
// occurrence = % of valid observations that were water (0–100); seasonality = months of water in a typical year (1–12);
// transition = change class between the first and last years (e.g. permanent, new seasonal, lost permanent).
Map.addLayer(gsw.select('occurrence'), {min: 0, max: 100, palette: ['#ffffff', '#ffbbbb', '#0000ff']}, 'Occurrence (% of time water)');
Map.addLayer(gsw.select('seasonality'), {min: 1, max: 12, palette: ['#99d8c9', '#2ca25f', '#00441b']}, 'Seasonality (months water per year)', false);
// The 11 colours follow the JRC transition legend for classes 0–10 (click a pixel with Inspector to read its class).
Map.addLayer(gsw.select('transition'), {min: 0, max: 10,
  palette: ['#ffffff', '#0000ff', '#22b14c', '#d1102d', '#99d9ea', '#b5e61d', '#e6a1aa', '#ff7f27', '#ffc90e', '#7f7f7f', '#c3c3c3']},
  'Transition class 1984→2021', false);

// ---------- 4 Analysis: permanent vs seasonal water area per year ----------
// For each yearly image, total the km² in each water class, then pull out seasonal (2), permanent (3) and no-data (0).
var areaKm2 = ee.Image.pixelArea().divide(1e6);   // pixel area in m² ÷ 1 000 000 = km²
var waterSeries = yearly.map(function(img) {
  var w = img.select('waterClass');
  // Grouped reducer: sum band 0 (km²) for each value of band 1 (waterClass). scale 30 = JRC/Landsat pixel size;
  // maxPixels lifts the pixel limit; tileScale 4 uses smaller tiles to avoid memory errors.
  var a = areaKm2.addBands(w).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'cls'}),
    geometry: aoi, scale: 30, maxPixels: 1e11, tileScale: 4});
  var groups = ee.FeatureCollection(ee.List(a.get('groups')).map(function(d) { return ee.Feature(null, d); }));
  // lookup(code): area for one class, or 0 if that class is absent this year (server-side "if").
  var lookup = function(code) {
    var match = groups.filter(ee.Filter.eq('cls', code));
    return ee.Algorithms.If(match.size().gt(0), match.first().get('sum'), 0);
  };
  return ee.Feature(null, {year: img.get('year'), seasonal_km2: lookup(2), permanent_km2: lookup(3),
                           nodata_km2: lookup(0)});
});
print(ui.Chart.feature.byFeature(waterSeries, 'year', ['seasonal_km2', 'permanent_km2'])
  .setChartType('ColumnChart').setOptions({isStacked: true, title: 'JRC water area per year (km²)',
  colors: ['#99d8c9', '#08519c']}));   // light = seasonal, dark = permanent
// No-data area per year: pixels with no valid Landsat observation that year (class 0), so water there is unknown.
print(ui.Chart.feature.byFeature(waterSeries, 'year', ['nodata_km2'])
  .setChartType('ColumnChart').setOptions({title: 'JRC no-data area per year (km²)', colors: ['#969696'], legend: {position: 'none'}}));
print('JRC water area per year (km²): seasonal_km2, permanent_km2, nodata_km2', waterSeries);
// Q: Check nodata_km2 in the chart 'JRC no-data area per year (km²)' (or the table above). Why are some early years unreliable?

// ---------- 5 Sentinel-2 MNDWI: wet vs dry season ----------
// A recent, finer check than JRC. MNDWI = (Green − SWIR1) / (Green + SWIR1); open water is usually > 0
// because water reflects some green light but almost no SWIR. Unitless, −1 to 1.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
function mndwi(start, end) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(aoi).filterDate(start, end)
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each S2 image
    .map(function(img) {
      // Keep pixels with cs_cdf ≥ 0.6 (0 = cloudy, 1 = clear; the threshold used in every prac — test others). B3 = green, B11 = SWIR1.
      // No ÷ 10000 needed: a normalised difference is the same in digital numbers or reflectance.
      return img.updateMask(img.select('cs_cdf').gte(0.6)).normalizedDifference(['B3', 'B11']).rename('MNDWI');
    }).median().clip(aoi);   // median of the window: robust to leftover cloud and shadow
}
var wetMNDWI = mndwi('2024-03-01', '2024-04-15');   // late wet season, 1 Mar – 14 Apr (end date exclusive; cloud permitting)
var dryMNDWI = mndwi('2024-09-15', '2024-11-01');   // late dry season, 15 Sep – 31 Oct (end date exclusive)
// Threshold 0 is a common starting value — test others (see the Otsu EXT below). selfMask hides non-water.
var wetWater = wetMNDWI.gt(0).selfMask();
var dryWater = dryMNDWI.gt(0).selfMask();
Map.addLayer(wetWater, {palette: '#6baed6'}, 'Water (MNDWI>0) 1 Mar–14 Apr 2024');
Map.addLayer(dryWater, {palette: '#08306b'}, 'Water (MNDWI>0) 15 Sep–31 Oct 2024');

// reduceRegion arguments given by position: reducer, geometry, scale (20 m = B11 pixel size), crs (null = default),
// crsTransform (null), bestEffort (false), maxPixels (1e11), tileScale (4).
var wetArea = areaKm2.updateMask(wetWater).reduceRegion(ee.Reducer.sum(), aoi, 20, null, null, false, 1e11, 4);
var dryArea = areaKm2.updateMask(dryWater).reduceRegion(ee.Reducer.sum(), aoi, 20, null, null, false, 1e11, 4);
print('Open water km², late wet vs late dry 2024', wetArea, dryArea);   // each prints as {area: km²}

// ---------- 6 Export ----------
// The yearly JRC area table (including nodata_km2) as a CSV in Google Drive. Start it in the Tasks tab.
Export.table.toDrive({collection: waterSeries, description: 'Prac08c_JRC_water_area_' + RUN_TAG, folder: 'GEE_NT'});

// Q: Which parts of the floodplain are permanent vs seasonal water? Relate this to the paperbark swamps and billabongs.
// Q: MNDWI under-detects water beneath emergent vegetation (sedges, water lilies). How would this bias the wet-season area?
// Q: Look at transition classes near the coast of the Mary River. What do "new permanent" or "lost" classes suggest? (Hint: saltwater intrusion.)
// EXT: Optical sensors miss vegetated wetlands. Add Sentinel-1 VH (Prac 08a) and compare inundation extents.
// EXT: Calibrate the MNDWI threshold with Otsu's method instead of 0, and report the area sensitivity.
