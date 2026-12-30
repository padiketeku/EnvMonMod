/**** Prac 08a — Flood mapping with Sentinel-1 SAR: Victoria River, Kalkarindji (NT), Feb–Mar 2023
 * A slow-moving tropical low brought days of heavy rain; Kalkarindji, Daguragu and Pigeon Hole were evacuated (from 1 March 2023).
 * Method: change detection on VV backscatter between a dry reference and the flood period.
 * Units: statistics in linear σ⁰; dB for display only (see the SAR units convention below).
 *
 * WHAT THIS SCRIPT DOES:
 *   Maps the extent of the February–March 2023 Victoria River flood around Kalkarindji using Sentinel-1 radar,
 *   which sees through cloud. Calm open water reflects the radar pulse away from the sensor, so flooded ground
 *   turns dark. We flag pixels that became much darker than a late-dry reference AND are now water-dark,
 *   remove permanent water and steep slopes, and report the flooded area.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in MY ALLOCATION. USE_MY_TILE (RUN ON section): false = teaching example (Kalkarindji 2023);
 *       true = your tile, BEFORE = 1 Sep – 31 Oct of MY_WET_YEAR − 1, AFTER = 1 Feb – 31 Mar of MY_WET_YEAR.
 *       Optional EDIT lines: MY_WET_YEAR, PROBE and ORBIT (RUN ON section), SMOOTH, DIFF_T_DB and WATER_T_DB (section 3).
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for acquisition dates, image counts, flooded area and the VV chart;
 *       turn layers on/off in the Map's Layers list; start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: study area outline, Kalkarindji marker (teaching example), VV before and during the flood (dB), VV change (dB),
 *     JRC permanent water, flood extent.
 *   - Console: flood-period acquisition dates, pass and relative orbit; the relative orbit used; number of before/after
 *     images; flooded area (km²); a chart of mean VV (dB) at the probe for one relative orbit showing the flood pulse.
 *
 * DATA:
 *   - Sentinel-1 C-band SAR GRD, COPERNICUS/S1_GRD_FLOAT, IW mode, VV and VH, 10 m (linear σ⁰); teaching example
 *     Oct 2022 – Jun 2023, your tile Sep of MY_WET_YEAR − 1 to Jun of MY_WET_YEAR.
 *   - JRC Global Surface Water v1.4, JRC/GSW1_4/GlobalSurfaceWater, 30 m, 1984–2021 (seasonality band).
 *   - NASADEM elevation, NASA/NASADEM_HGT/001, 30 m (≈ year 2000), used for slope.
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08 (Activity 8.1) and AT4 (option (a), radar, Activity 8.1 step 8); also supports Extension E1.
 *
 * KEY GEE IDEAS:
 *   - SAR units: load linear σ⁰ (S1_GRD_FLOAT), do all maths in linear units, convert to dB only for display.
 *   - Filtering a collection by metadata (instrument mode, polarisation, relative orbit) with ee.Filter.
 *   - Client-side vs server-side: dbToLin() is plain JavaScript (Math.pow) on numbers; toDb() works on ee.Image.
 *   - Neighbourhood operations (focalMean, connectedPixelCount) and reduceRegion for area; exports.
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
// Teaching example: the Victoria River floodplain around Kalkarindji, flood of Feb–Mar 2023.
var TEACHING_AREA = ee.Geometry.Rectangle([130.40, -17.80, 131.20, -17.00]);   // [west, south, east, north] in degrees
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Victoria River at Kalkarindji, 2023 flood');
// Your tile: wet-season change between a late-dry reference and the late wet season, with one simple rule:
//   BEFORE = 1 Sep – 31 Oct of year MY_WET_YEAR − 1 (late dry season: little surface water)
//   AFTER  = 1 Feb – 31 Mar of year MY_WET_YEAR       (late wet season: floodplains most often inundated)
// MY_WET_YEAR defaults to the last year of your clearing period (MY_CLEARING_START + 4 = 2023 or 2024), so the AT4 radar result uses the
// same years as your clearing period (Prac 06). You may change it (e.g. to a year with a known big wet season); say why in your results log.
var MY_WET_YEAR = MY_CLEARING_START + 4;   // <-- EDIT (optional, only used when USE_MY_TILE = true)
// filterDate excludes the end date, so the end dates below are the day AFTER 31 Oct and 31 Mar.
var BEFORE = USE_MY_TILE ? [(MY_WET_YEAR - 1) + '-09-01', (MY_WET_YEAR - 1) + '-11-01'] : ['2022-10-01', '2022-11-30'];
var AFTER  = USE_MY_TILE ? [MY_WET_YEAR + '-02-01', MY_WET_YEAR + '-04-01'] : ['2023-02-25', '2023-03-15'];
// PROBE: a 1 km circle for the VV time-series chart. Teaching example: a floodplain point near Kalkarindji.
// Your tile: the tile centre (you may replace it with a point on a floodplain or wetland in your tile).
var PROBE = USE_MY_TILE ? MY_TILE.centroid(10).buffer(1000) : ee.Geometry.Point([130.83, -17.45]).buffer(1000);
var PULSE = USE_MY_TILE ? [BEFORE[0], MY_WET_YEAR + '-07-01'] : ['2022-10-01', '2023-07-01'];   // chart dates (end date exclusive: Oct 2022 – Jun 2023)
// ORBIT: null = automatic (the relative orbit of the first flood-period image), or type one of the relative orbit
// numbers printed in 'Flood-period acquisitions' to choose it yourself.
var ORBIT = null;   // <-- EDIT (optional)
print('BEFORE (late dry reference) and AFTER (flood / late wet) dates', BEFORE, AFTER);

// ---------- 1 Study area & dates ----------
// BEFORE is a dry reference with no flooding; AFTER covers the flood peak (teaching) or the late wet season (your tile).
Map.centerObject(AREA, USE_MY_TILE ? 12 : 10);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)
print('Study area (km²)', AREA.area(10).divide(1e6));   // for self-checks: a 20 km tile is 400 km²
if (!USE_MY_TILE) {
  Map.addLayer(ee.Geometry.Point([130.83, -17.43]), {color: 'red'}, 'Kalkarindji (approx.)');
}

// ---------- SAR units convention (ENV306/506) ----------
// COPERNICUS/S1_GRD_FLOAT stores backscatter (σ⁰) as LINEAR power (its twin, COPERNICUS/S1_GRD, stores the same
// values in dB). So the data arrive in linear units: averages, medians of composites, ratios, filters, thresholds and
// all statistics are computed in LINEAR power units; dB is used ONLY for display (map layers, chart axes).
// Thresholds quoted in dB in the literature are converted to linear with dbToLin().
// Why: dB is a logarithm. Averaging logarithms is not the same as averaging power (it biases the mean low),
// and a ratio in linear units is a difference in dB. So: do the maths in linear units, and convert to dB only to look.
function toDb(img) { return ee.Image(img).log10().multiply(10); }                                                    // display only
function dbToLin(x) { return Math.pow(10, x / 10); }   // client-side: converts one dB NUMBER (not an image) to linear

// ---------- 2 Data ----------
// All Sentinel-1 images over the AOI in Interferometric Wide (IW) swath mode that include VV polarisation.
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD_FLOAT')
  .filterBounds(AREA)
  .filter(ee.Filter.eq('instrumentMode', 'IW'))                                  // standard mode over land
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VV'))       // image must have a VV band
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))       // ... and a VH band (both are selected below)
  .select(['VV', 'VH']);   // VV = vertical send/receive (best for open water); VH = cross-polarised
// The collection is already in linear σ⁰ (S1_GRD_FLOAT), so no dB-to-linear conversion is needed.

var afterCol = s1.filterDate(AFTER[0], AFTER[1]);
// Print the date, pass (ASCENDING/DESCENDING) and relative orbit of every flood-period image.
// aggregate_array collects one property from all images into a list.
print('Flood-period acquisitions (date, pass, relative orbit)',
  afterCol.aggregate_array('system:time_start').map(function(t) { return ee.Date(t).format('YYYY-MM-dd'); }),
  afterCol.aggregate_array('orbitProperties_pass'), afterCol.aggregate_array('relativeOrbitNumber_start'));
// Same orbit for before & after avoids look-angle differences
// ORBIT = null: we take the orbit of the first flood image. Either way only that orbit is kept in both periods
// (and in the VV chart in section 4).
var orbit = ORBIT === null ? ee.Number(afterCol.first().get('relativeOrbitNumber_start')) : ee.Number(ORBIT);
var beforeCol = s1.filterDate(BEFORE[0], BEFORE[1]).filter(ee.Filter.eq('relativeOrbitNumber_start', orbit));
afterCol = afterCol.filter(ee.Filter.eq('relativeOrbitNumber_start', orbit));
print('Relative orbit used (and its pass)', orbit, afterCol.aggregate_array('orbitProperties_pass').distinct());
print('Images used: before / after', beforeCol.size(), afterCol.size());   // both must be at least 1

// ---------- 3 Processing ----------
// Build smoothed before and after VV images (linear σ⁰), take their ratio, then apply two thresholds:
// a big drop in backscatter AND a dark (water-like) after value.
var SMOOTH = 50;   // metres; boxcar (mean) speckle filter, applied in linear units
// Speckle = grainy noise in all SAR images. focalMean averages within a 50 m circle to reduce it.
// Smooth EACH image first, then combine. Taking the per-pixel minimum of unsmoothed images would pick the darkest
// speckle value, which is biased low (more images = lower minimum) and would look like flooding where nothing changed.
function smooth(img) { return img.select('VV').focalMean(SMOOTH, 'circle', 'meters').copyProperties(img, ['system:time_start']); }
var before = beforeCol.map(smooth).mean().clip(AREA);   // mean of smoothed linear σ⁰ (dry reference)
var after = afterCol.map(smooth).min().clip(AREA);     // min of smoothed images = the most water seen in the flood period
var ratio = after.divide(before).rename('ratioVV');   // linear ratio (water darkens → ratio < 1)

// Both thresholds are written in dB (as in the literature) and converted to linear by dbToLin() before use.
// They are starting values — test others (see the Q on DIFF_T_DB below).
var DIFF_T_DB = -3;    // a 3 dB drop ...
var WATER_T_DB = -16;  // ... to calm open water, typically darker than −16 dB in VV
var flood = ratio.lt(dbToLin(DIFF_T_DB)).and(after.lt(dbToLin(WATER_T_DB)));   // compared in linear: 0.50 and 0.025

// Refinement masks
// Remove water that is always there (not flood) and steep ground (radar shadow there also looks dark).
var gsw = ee.Image('JRC/GSW1_4/GlobalSurfaceWater');
var permanent = gsw.select('seasonality').gte(10).unmask(0);   // water ≥ 10 months/year = permanent; unmask: no-data → 0
var slope = ee.Terrain.slope(ee.Image('NASA/NASADEM_HGT/001').select('elevation'));   // slope in degrees
flood = flood.and(permanent.not()).and(slope.lt(5));   // 5° is a starting value — floods sit on flat ground
// Remove speckle-sized specks: keep groups of ≥ 8 connected pixels (counting up to 25; true = 8-neighbour connection).
flood = flood.updateMask(flood.connectedPixelCount(25, true).gte(8)).selfMask().rename('flood');

// ---------- 4 Analysis ----------
// Flooded area: pixel area (m² ÷ 1e6 = km²) summed over flood pixels. scale 10 = Sentinel-1 GRD pixel size;
// maxPixels lifts the pixel limit; tileScale 4 uses smaller tiles to avoid memory errors.
var floodKm2 = ee.Image.pixelArea().divide(1e6).updateMask(flood)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 10, maxPixels: 1e11, tileScale: 4});
print('Flooded area (km²)', floodKm2);   // printed as {area: km²}

// Time series of mean VV over PROBE (a 1 km circle) — shows the flood pulse
// Each image's mean VV is computed in LINEAR units, then converted to dB.
// Only the relative orbit used above is charted, so every point has the same viewing geometry ("keep one pass").
var probe = PROBE;
var pulse = s1.filterBounds(probe).filter(ee.Filter.eq('relativeOrbitNumber_start', orbit))
  .filterDate(PULSE[0], PULSE[1]).select('VV').map(function(img) {
  var meanLin = ee.Number(img.reduceRegion(ee.Reducer.mean(), probe, 10).get('VV'));   // mean in linear units
  return ee.Feature(null, {date: img.date().millis(), VV_dB: meanLin.log10().multiply(10)}); // converted for display
});
// pulse uses s1.filterBounds(probe), so images whose footprint misses the probe (no-data edges) are left out.
// Q: How does the number of images differ between AREA and the probe? What might drive this?
print('S1 images over AREA', s1.size());   // all dates and orbits
print('S1 images over the probe', s1.filterBounds(probe).size());

// Look for a sharp dip in VV (flooding): teaching example around late Feb–early Mar 2023. One relative orbit only.
// If the chart is empty, the probe is outside that orbit's images: move PROBE or set ORBIT.
print(ui.Chart.feature.byFeature(pulse, 'date', 'VV_dB')
  .setOptions({title: 'Mean VV at the probe, one relative orbit (mean of linear σ⁰, shown in dB)', pointSize: 3, hAxis: {format: 'MMM yyyy'}}));

// ---------- 5 Visualise ----------
// Display only: linear σ⁰ is converted to dB with toDb() so the contrast is easy to see. Dark = water/smooth surface.
Map.addLayer(toDb(before), {min: -25, max: 0}, 'VV before (dB)');
Map.addLayer(toDb(after), {min: -25, max: 0}, 'VV flood period (dB)');
// Blue = darker during the flood (likely new water), red = brighter (e.g. flooded woodland or towns, see the Q below).
Map.addLayer(toDb(ratio), {min: -8, max: 8, palette: ['#08519c', '#ffffff', '#a50f15']}, 'VV change, 10·log10(after/before) (dB)', false);
Map.addLayer(permanent.selfMask(), {palette: '#000080'}, 'JRC permanent water', false);
Map.addLayer(flood, {palette: '#00ffff'}, 'Flood extent');

// ---------- 6 Export ----------
// Flood map as a GeoTIFF (toByte = 1 byte per pixel, small file); scale 10 m;
// crs EPSG:3577 = GDA94 / Australian Albers (equal-area, metres, valid for the whole NT); maxPixels lifts the pixel limit.
// The flooded-area number is also exported as a one-row CSV. Start both in the Tasks tab.
// Task names end in 'example…' or 'mytile…' so the two runs do not overwrite each other.
var RUN_TAG = USE_MY_TILE ? 'mytile_' + MY_WET_YEAR : 'example_Kalkarindji_2023';
Export.image.toDrive({image: flood.toByte(), description: 'Prac08a_flood_' + RUN_TAG, folder: 'GEE_NT',
  region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});
Export.table.toDrive({collection: ee.FeatureCollection([ee.Feature(null, floodKm2)]),
  description: 'Prac08a_flood_area_' + RUN_TAG, folder: 'GEE_NT'});

// Q: Why is SAR suited to wet-season flood mapping in the NT?
// Q: Why must the before and after images come from the same relative orbit?
// Q: Change DIFF_T_DB (section 3) from -3 to -2, then to -5 dB. How does 'Flooded area (km²)' respond? Set it back to -3.
// Q: Why average σ⁰ in linear units? Average −10 dB and −20 dB in dB and in linear, then convert back: which is physically right?
// Q: Why are flooded woodlands and towns often missed (or appear brighter, not darker)?
// EXT: Replace fixed thresholds with Otsu or a bimodal split (Bmax Otsu) on the log-ratio image (Otsu on the histogram of
//      10·log10(ratio) is fine: the threshold is then converted back to linear before it is applied).
// EXT: Add HAND (height above nearest drainage, e.g. MERIT Hydro 'MERIT/Hydro/v1_0_1' band 'hnd') to remove false positives on high ground.
// EXT: Validate with a Sentinel-2 or Planet image (if cloud-free) or news/emergency-service reports; compute agreement.
