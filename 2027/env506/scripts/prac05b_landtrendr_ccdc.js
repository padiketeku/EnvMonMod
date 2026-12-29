/**** Prac 05b — Change detection: LandTrendr and CCDC (Douglas–Daly, NT, or your Daly tile)
 * LandTrendr: annual composites → piecewise-linear segments (Kennedy et al. 2010, 2018).
 * CCDC: all clear observations → harmonic models + breaks (Zhu & Woodcock 2014).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks when, how much and how often the landscape changed between 1988 and 2025, and how much regrew, in a
 *   Douglas–Daly teaching rectangle or (USE_MY_TILE = true) in your own 20 km tile with your change-detection years and your
 *   clearing period.
 *   It builds a cleaned Landsat 5/7/8/9 time series, maps a two-date dNBR (YEAR_A → YEAR_B), then runs two
 *   time-series change algorithms:
 *   LandTrendr (fits straight-line segments to one dry-season NBR value per year; falling segments = disturbance,
 *   rising segments = regrowth) and
 *   CCDC (fits seasonal harmonic curves to every clear image and flags "breaks").
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) Settings (RUN ON block): USE_MY_TILE (false = teaching example, true = your tile and change-detection years);
 *       optional MY_PROBE (the point charted) and CCDC_ASSET (reuse a saved CCDC result).
 *       Optional EDIT lines: MAG_T (section 5) and REC_T (section 5b).
 *   (3) Click Run. LandTrendr and CCDC are heavy — tiles can take a minute or more to draw. Zoom in before
 *       turning on the CCDC layers.
 *   (4) Read the Console (right panel) for the probe chart, turn layers on/off in the Map's Layers list,
 *       and start the exports in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: study area outline and probe point, bi-temporal dNBR (YEAR_A to YEAR_B), LandTrendr year and magnitude
 *     of greatest disturbance, LandTrendr regrowth onset year and magnitude in the change period, CCDC most recent
 *     break year and number of breaks, and where both algorithms agree after 2005.
 *   - Console: the area and years used, the study-area size, a chart of raw vs LandTrendr-fitted NBR at the probe,
 *     and a table of disturbance and regrowth (ha) per year of the change period, with totals.
 *
 * DATA:
 *   - Landsat 5 TM Collection 2 Level 2 surface reflectance, LANDSAT/LT05/C02/T1_L2, 30 m, 1984–2011.
 *   - Landsat 7 ETM+ C2 L2, LANDSAT/LE07/C02/T1_L2, 30 m, used only 1999 to May 2003 (before the SLC failure).
 *   - Landsat 8 OLI C2 L2, LANDSAT/LC08/C02/T1_L2, 30 m, 2013–present.
 *   - Landsat 9 OLI-2 C2 L2, LANDSAT/LC09/C02/T1_L2, 30 m, 2021–present.
 *
 * LINKS: pracs/prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md (course repository).
 *   Feeds Prac 05, group topic C (AT2, AT3) and AT4 (run with USE_MY_TILE = true).
 *
 * KEY GEE IDEAS:
 *   - map() a function over an ImageCollection to mask clouds, rescale and rename bands for every image.
 *   - Building an annual collection from a list of years (ee.List.sequence + ee.ImageCollection.fromImages).
 *   - Array images: LandTrendr and CCDC return per-pixel arrays that are sliced, masked and sorted.
 *   - reduceRegion at a point to pull values back for a chart; Export.image.toDrive / toAsset for outputs.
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
// Teaching example: a small Douglas–Daly rectangle (keeps LandTrendr/CCDC fast) and a probe pixel to chart in detail.
var TEACHING_AREA = ee.Geometry.Rectangle([131.10, -14.00, 131.40, -13.75]);   // [west, south, east, north] in degrees
var TEACHING_PROBE = ee.Geometry.Point([131.19, -13.83]);                      // [lon, lat]
// Your tile: the probe is the centre of your tile, unless you set MY_PROBE to a point you want to chart,
// e.g. [131.5, -14.2] (longitude, latitude; click the Map with the Inspector tab to read them).
var MY_PROBE = null;   // <-- EDIT (optional): [lon, lat] inside your tile
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
var probe = !USE_MY_TILE ? TEACHING_PROBE : (MY_PROBE ? ee.Geometry.Point(MY_PROBE) : MY_TILE.centroid(1));
// Bi-temporal years (section 4): teaching example 2017 and 2024; your tile = your change-detection years from MY ALLOCATION.
var YEAR_A = USE_MY_TILE ? MY_CHANGE_YEAR_A : 2017;   // "before"
var YEAR_B = USE_MY_TILE ? MY_CHANGE_YEAR_B : 2024;   // "after"
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Douglas–Daly box');
print('Bi-temporal years: YEAR_A, YEAR_B', YEAR_A, YEAR_B);
// Change period for the disturbance and regrowth tables (section 5b): teaching example 2019–2023;
// your tile = your clearing period (MY_CLEARING_START to MY_CLEARING_START + 4) from MY ALLOCATION.
var PERIOD_FIRST = USE_MY_TILE ? MY_CLEARING_START : 2019;
var PERIOD_LAST = PERIOD_FIRST + 4;
print('Change period (disturbance and regrowth tables)', PERIOD_FIRST + '–' + PERIOD_LAST);
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';   // added to export names
// Optional: once you have exported the CCDC result as an asset (section 8), paste its full ID here
// (Assets tab → click the asset → copy its ID) and CCDC is loaded instead of recomputed. '' = compute it.
// The asset must match USE_MY_TILE: Prac05b_CCDC_mytile for your tile, Prac05b_CCDC_example for the teaching example.
var CCDC_ASSET = '';   // <-- EDIT (optional)

// ---------- 1 Study area ----------
Map.centerObject(AREA, 11);                                             // 11 = zoom level
// The 'Study area outline' and 'Probe point (chart in Console)' layers are drawn last (section 7), on top of the maps.
// Size of the study area, for self-checks (a 20 km tile is 400 km² = 40,000 ha).
print('Study area (ha)', AREA.area(10).divide(1e4).round());

// ---------- 2 Data: harmonised Landsat 5/7/8/9 ----------
// Landsat 5/7 and 8/9 number their bands differently. These two functions mask cloud, rename bands to
// common names (blue … swir2) and convert to surface reflectance, so all four sensors can be merged.
function prepL57(img) {
  var qa = img.select('QA_PIXEL');   // quality band: each bit is a yes/no flag
  // Bit 1 = dilated cloud, bit 3 = cloud, bit 4 = cloud shadow. Keep pixels where all three bits are 0 (clear).
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  return img.select(['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B7'], ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
    // Collection 2 scale factor and offset: reflectance = DN × 0.0000275 − 0.2 (unitless, about 0–1).
    // copyProperties keeps the image date, which is lost after maths on an image.
    .multiply(0.0000275).add(-0.2).updateMask(mask).copyProperties(img, ['system:time_start']);
}
function prepL89(img) {
  var qa = img.select('QA_PIXEL');   // same QA bits as Landsat 5/7: bit 1 dilated cloud, bit 3 cloud, bit 4 shadow
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  // Landsat 8/9 band numbers are shifted by one (B2 = blue), so the same names map to different bands.
  return img.select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'], ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
    .multiply(0.0000275).add(-0.2).updateMask(mask).copyProperties(img, ['system:time_start']);
}
// One merged collection of every clear Landsat image over AREA. filterBounds keeps only scenes that touch AREA.
var col = ee.ImageCollection('LANDSAT/LT05/C02/T1_L2').map(prepL57)
  .merge(ee.ImageCollection('LANDSAT/LE07/C02/T1_L2').filterDate('1999-01-01', '2003-05-31').map(prepL57))  // L7 pre-SLC failure
  .merge(ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').map(prepL89))
  .merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2').map(prepL89))
  .filterBounds(AREA);
// Note: L5 ends Nov 2011 and L8 begins Apr 2013, so 2012 has no clean data here (L7 SLC-off could fill it).

// ---------- 3 Annual dry-season NBR composites ----------
// LandTrendr needs ONE value per pixel per year. We build a dry-season (May–Sep) median NBR composite for each year.
// NBR (Normalised Burn Ratio) = (NIR − SWIR2) / (NIR + SWIR2); unitless, −1 to 1; high = green, dense vegetation.
var START = 1988, END = 2025;   // first and last year of the time series (END 2025 so regrowth that starts in 2024 can be fitted)
var annual = ee.ImageCollection.fromImages(ee.List.sequence(START, END).map(function(y) {
  // Images from year y AND months May–Sep (NT dry season: fewer clouds, more stable vegetation signal).
  var c = col.filter(ee.Filter.calendarRange(y, y, 'year')).filter(ee.Filter.calendarRange(5, 9, 'month'));
  var n = c.size(); // number of images used (0 = no data that year)
  var med = c.median();   // median per pixel: robust to leftover cloud, haze and single burnt dates
  var nbr = med.normalizedDifference(['nir', 'swir2']);
  // LandTrendr expects disturbance to INCREASE the index → multiply NBR by −1
  var nbrINV = nbr.multiply(-1).rename('NBR_inv').addBands(nbr.rename('NBR')); // NBR kept as a second band to fit too
  // Empty image to use as a place holder for empty years (the 2012 gap in Landsat)
  var empty = ee.Image.constant(0);
  return ee.Image(ee.Algorithms.If(n.gt(0), nbrINV, empty))
    .set('system:time_start', ee.Date.fromYMD(y, 8, 1).millis())    // stamp each composite as 1 August of year y
    .set('n', n)                                                    // attach number of images used to metadata
    .set('year', y);                                                // attach a year ID to metadata
})).filter(ee.Filter.gt('n', 0));   // drop empty years (e.g. 2012) so LandTrendr does not see blank images

// ---------- 4 Warm-up: bi-temporal change (dNBR, two dates only) ----------
// Before fitting a whole trajectory, compare two years (YEAR_A and YEAR_B, set in the RUN ON block).
// Positive dNBR = vegetation loss (clearing, fire).
var nbrA = annual.filter(ee.Filter.calendarRange(YEAR_A, YEAR_A, 'year')).first().select('NBR');
var nbrB = annual.filter(ee.Filter.calendarRange(YEAR_B, YEAR_B, 'year')).first().select('NBR');
var dNBR_AB = nbrA.subtract(nbrB).rename('dNBR').clip(AREA);   // before − after, so loss is positive
// Green = NBR went up (regrowth), white = little change, red = NBR went down (loss).
Map.addLayer(dNBR_AB, {min: -0.4, max: 0.4, palette: ['#1a9850', '#f7f7f7', '#d73027']}, 'Bi-temporal dNBR ' + YEAR_A + '−' + YEAR_B, false);
// Q: What can two dates NOT tell you about when, how fast and how often change happened? LandTrendr answers this below.

// ---------- 5 LandTrendr ----------
// Run LandTrendr. The FIRST band (NBR_inv) is segmented; the other band (NBR) is fitted to the same vertices.
// These parameter values are common starting values from Kennedy et al. (2018) — test others.
var lt = ee.Algorithms.TemporalSegmentation.LandTrendr({
  timeSeries: annual.select(['NBR_inv', 'NBR']),
  // maxSegments: most straight-line pieces allowed; spikeThreshold: 0.9 damps one-year spikes (e.g. a single fire);
  // vertexCountOvershoot: extra vertices tried then pruned; preventOneYearRecovery: no full recovery in a single year.
  maxSegments: 6, spikeThreshold: 0.9, vertexCountOvershoot: 3, preventOneYearRecovery: true,
  // recoveryThreshold: blocks recovery faster than 1/0.25 = 4 years; pvalThreshold: fit must be significant (p ≤ 0.05);
  // bestModelProportion: accept a simpler model if it is ≥ 75% as good; minObservationsNeeded: at least 6 years of data.
  recoveryThreshold: 0.25, pvalThreshold: 0.05, bestModelProportion: 0.75, minObservationsNeeded: 6
});
// 'LandTrendr' band = 2-D array: rows [year, raw, fitted, isVertex] × columns (years)
// The next lines turn that array into "segments" (start → end vertex) and measure each one.
var ltArr = lt.select('LandTrendr');
var vertexMask = ltArr.arraySlice(0, 3, 4);         // row 3 = isVertex (1 where a segment starts or ends)
var vertices = ltArr.arrayMask(vertexMask);         // keep only the vertex years (columns)
// Each segment runs from one vertex (left) to the next (right).
var left = vertices.arraySlice(1, 0, -1), right = vertices.arraySlice(1, 1, null);
var startYear = left.arraySlice(0, 0, 1), endYear = right.arraySlice(0, 0, 1);   // row 0 = year
var startVal = left.arraySlice(0, 2, 3), endVal = right.arraySlice(0, 2, 3);     // row 2 = fitted value
var mag = endVal.subtract(startVal);              // positive = disturbance (in inverted NBR)
var dur = endYear.subtract(startYear);            // segment length in years
var segInfo = ee.Image.cat([startYear, endYear, mag, dur]).toArray(0).arraySlice(0, 0, 4);   // rows: yod, end, mag, dur

// Greatest disturbance segment
// Sort segments by magnitude (×−1 so the largest comes first), then keep the first column.
var sortByMag = segInfo.arraySlice(0, 2, 3).multiply(-1);
var greatest = segInfo.arraySort(sortByMag).arraySlice(1, 0, 1);
var gd = greatest.arrayProject([0]).arrayFlatten([['yod', 'end', 'mag', 'dur']]);   // array → 4 ordinary bands
var MAG_T = 0.15;   // NBR units
// MAG_T is a starting value — test others. Smaller picks up more subtle change (and more noise, e.g. fire).
var dist = gd.updateMask(gd.select('mag').gt(MAG_T));   // keep only pixels whose biggest drop exceeds MAG_T
var yod = dist.select('yod').add(1).clip(AREA);   // year of detection = first year after the start vertex
// Rainbow palette: purple = early (1990), red = recent (2025).
Map.addLayer(yod, {min: 1990, max: 2025, palette: ['#9400D3', '#4B0082', '#0000FF', '#00FF00', '#FFFF00', '#FF7F00', '#FF0000']}, 'LandTrendr: year of greatest disturbance');
Map.addLayer(dist.select('mag').clip(AREA), {min: MAG_T, max: 0.6, palette: ['#fee5d9', '#a50f15']}, 'LandTrendr: magnitude', false);

// ---------- 5b LandTrendr regrowth (recovery) in the change period ----------
// A RECOVERY segment is one where NBR rises (in the inverted NBR used for fitting, mag is NEGATIVE).
// For each pixel we keep the largest recovery segment whose first year (onset = start vertex + 1, as for yod)
// falls inside the change period, then map its onset year and size.
var REC_T = 0.10;   // NBR units: minimum rise to count as regrowth. A starting value — test others.
var segStart = segInfo.arraySlice(0, 0, 1), segMag = segInfo.arraySlice(0, 2, 3);
// 1 for segments that rise by more than REC_T AND start inside the period, 0 otherwise (one value per segment).
// (multiply = logical AND for 0/1 arrays: it works element by element on array images.)
var isRec = segMag.lt(-REC_T).multiply(segStart.add(1).gte(PERIOD_FIRST)).multiply(segStart.add(1).lte(PERIOD_LAST));
// Sort key: qualifying segments keep their (negative) mag, others get +99, so the largest qualifying rise sorts first.
var recKey = segMag.multiply(isRec).add(isRec.multiply(-1).add(1).multiply(99));
var gr = segInfo.arraySort(recKey).arraySlice(1, 0, 1).arrayProject([0]).arrayFlatten([['rstart', 'rend', 'rmag', 'rdur']]);
// Keep only pixels whose selected segment really qualifies (a pixel with no qualifying segment gets the +99 one).
var grOk = gr.select('rmag').lt(-REC_T).and(gr.select('rstart').add(1).gte(PERIOD_FIRST))
  .and(gr.select('rstart').add(1).lte(PERIOD_LAST));
var regrowth = gr.updateMask(grOk);
var regrowthOnset = regrowth.select('rstart').add(1).rename('regrowth_onset').clip(AREA);   // first year of the rise
var regrowthMag = regrowth.select('rmag').multiply(-1).rename('regrowth_mag').clip(AREA);   // NBR rise (positive)
Map.addLayer(regrowthOnset, {min: PERIOD_FIRST, max: PERIOD_LAST, palette: ['#c7e9c0', '#41ab5d', '#00441b']},
  'LandTrendr: regrowth onset year (change period)', false);
Map.addLayer(regrowthMag, {min: REC_T, max: 0.4, palette: ['#e5f5e0', '#006d2c']}, 'LandTrendr: regrowth magnitude (NBR rise)', false);
// Disturbance with its year of detection inside the same period, for the side-by-side table.
var distInPeriod = yod.updateMask(yod.gte(PERIOD_FIRST).and(yod.lte(PERIOD_LAST)));
// Area (ha) per year: grouped reducer, then one row per year of the period (0 where nothing was found).
function haByYear(yearImg) {
  var g = ee.Image.pixelArea().divide(1e4).updateMask(yearImg.mask()).addBands(yearImg.toInt()).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'year'}), geometry: AREA, scale: 30,
    maxPixels: 1e10, tileScale: 4});
  return ee.FeatureCollection(ee.List(g.get('groups')).map(function(d) { return ee.Feature(null, d); }));
}
var recByYear = haByYear(regrowthOnset), distByYear = haByYear(distInPeriod);
var periodYears = [];
for (var py = PERIOD_FIRST; py <= PERIOD_LAST; py++) periodYears.push(py);   // plain JavaScript list of years
var changeTable = ee.FeatureCollection(periodYears.map(function(y) {
  return ee.Feature(null, {year: y,
    disturbance_ha: ee.Number(distByYear.filter(ee.Filter.eq('year', y)).aggregate_sum('sum')).round(),
    regrowth_ha: ee.Number(recByYear.filter(ee.Filter.eq('year', y)).aggregate_sum('sum')).round()});
}));
print(ui.Chart.feature.byFeature(changeTable, 'year', ['disturbance_ha', 'regrowth_ha']).setChartType('Table')
  .setOptions({title: 'LandTrendr disturbance and regrowth by year (ha), change period'}));
print('Regrowth total in the change period (ha)', changeTable.aggregate_sum('regrowth_ha'));
print('Disturbance total in the change period (ha)', changeTable.aggregate_sum('disturbance_ha'));
// Limits: NBR also rises after a fire scar fades and in a wet year, so "regrowth" here means a multi-year NBR rise,
// not proof of woody regrowth; check suspect areas against the probe chart and the Satellite basemap.
// A pixel counts in BOTH columns if it was disturbed and then regrew in the same period.

// Raw vs fitted at the probe
// reduceRegion with Reducer.first() at 30 m (Landsat pixel size) pulls the array for one pixel to the client.
var ltProbe = ltArr.reduceRegion(ee.Reducer.first(), probe, 30).get('LandTrendr');
// Turn each array column (one year) into a Feature so it can be charted. Values are ×−1 to return to normal NBR.
var probeFc = ee.FeatureCollection(ee.List.sequence(0, ee.Array(ltProbe).length().get([1]).subtract(1)).map(function(i) {
  var a = ee.Array(ltProbe);
  return ee.Feature(null, {year: a.get([0, i]), raw: ee.Number(a.get([1, i])).multiply(-1), fitted: ee.Number(a.get([2, i])).multiply(-1)});
}));
// Points = raw annual NBR; line = LandTrendr fit. Look for sharp drops (disturbance) and slow rises (recovery).
print(ui.Chart.feature.byFeature(probeFc, 'year', ['raw', 'fitted'])
  .setOptions({title: 'LandTrendr NBR at probe (raw vs fitted)', series: {0: {pointSize: 3, lineWidth: 0}, 1: {lineWidth: 2}}}));

// ---------- 6 CCDC ----------
// CCDC uses EVERY clear image (not annual composites). It fits a seasonal harmonic curve per band and
// starts a new curve when several observations in a row depart from the prediction (a "break").
// CCDC is slow: ZOOM IN to a small part of AREA before you tick the CCDC layers, or export it once as an asset
// (section 8) and set CCDC_ASSET.
// CCDC uses 2000–2024 (end date exclusive); the LandTrendr series above runs to 2025.
var ccdcInput = col.filterDate('2000-01-01', '2025-01-01').map(function(img) {
  var ndvi = img.normalizedDifference(['nir', 'red']).rename('ndvi');   // NDVI added as an extra band to model (unitless)
  return img.select(['green', 'red', 'nir', 'swir1', 'swir2']).addBands(ndvi);
});
// Parameters are typical defaults (Zhu & Woodcock 2014; Arévalo et al. 2020) — test others.
var ccdcComputed = ee.Algorithms.TemporalSegmentation.Ccdc({
  // breakpointBands: bands tested for a break; minObservations: consecutive outliers needed to confirm a break;
  // chiSquareProbability: how unusual the outliers must be; minNumOfYearsScaler: minimum years before fitting a model;
  // dateFormat 1 = fractional years (e.g. 2015.5); lambda: LASSO regularisation for the harmonic fit.
  collection: ccdcInput, breakpointBands: ['green', 'red', 'nir', 'swir1', 'swir2'],
  minObservations: 6, chiSquareProbability: 0.99, minNumOfYearsScaler: 1.33, dateFormat: 1, lambda: 0.002,
  maxIterations: 25000
});
var ccdc = CCDC_ASSET ? ee.Image(CCDC_ASSET) : ccdcComputed;   // the saved asset if you set one, otherwise computed now
// tBreak = array of break dates (fractional years); 0 = no break
var breaks = ccdc.select('tBreak');
var lastBreak = breaks.arrayReduce(ee.Reducer.max(), [0]).arrayGet([0]).rename('last_break');   // latest break date per pixel
var nBreaks = breaks.arrayMask(breaks.gt(0)).arrayLength(0).rename('n_breaks');                 // count of real (non-zero) breaks
// selfMask hides pixels with value 0 (no break) so only real break years are coloured.
Map.addLayer(lastBreak.selfMask().clip(AREA), {min: 2001, max: 2024, palette: ['#9400D3', '#0000FF', '#00FF00', '#FFFF00', '#FF0000']}, 'CCDC: most recent break (year)', false);
Map.addLayer(nBreaks.clip(AREA), {min: 0, max: 5, palette: ['white', 'black']}, 'CCDC: number of breaks', false);

// ---------- 7 Compare LandTrendr and CCDC ----------
// Where do the two algorithms agree on a disturbance after 2005?
var agree = yod.gte(2005).and(lastBreak.gte(2005)).selfMask();   // 1 where both say "change after 2005"; others hidden
Map.addLayer(agree, {palette: 'cyan'}, 'Both detect change after 2005', false);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)
Map.addLayer(probe, {color: 'blue'}, 'Probe point (chart in Console)');

// ---------- 8 Export ----------
// (a) A 6-band GeoTIFF to Google Drive: yod, mag, regrowth_onset, regrowth_mag, last_break, n_breaks.
// Start it in the Tasks tab. The table of disturbance and regrowth by year is exported as a CSV (b).
// toFloat() makes all bands the same data type (required for one multi-band file).
// scale 30 = Landsat pixel size (m); crs EPSG:3577 = Australian Albers (metres, equal-area, valid for the whole NT);
// maxPixels raises the default pixel limit so the export does not fail.
Export.image.toDrive({image: yod.addBands(dist.select('mag')).addBands(regrowthOnset).addBands(regrowthMag)
    .addBands(lastBreak).addBands(nBreaks).toFloat(),
  description: 'Prac05b_LT_CCDC_' + RUN_TAG, folder: 'GEE_NT', region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10});
// (b) The disturbance and regrowth table (section 5b) as a CSV, for group topic C (AT2, AT3) and AT4.
Export.table.toDrive({collection: changeTable, description: 'Prac05b_disturbance_regrowth_' + RUN_TAG, folder: 'GEE_NT',
  selectors: ['year', 'disturbance_ha', 'regrowth_ha']});
// (c) The full CCDC result as an Earth Engine asset, because recomputing CCDC is slow. Start it in the Tasks tab,
// wait for it to finish, then paste the asset's ID into CCDC_ASSET (RUN ON block) to reuse it.
// pyramidingPolicy 'sample' keeps the stored break dates unchanged when the asset is viewed zoomed out.
if (!CCDC_ASSET) {
  Export.image.toAsset({image: ccdcComputed, description: 'Prac05b_CCDC_asset_' + RUN_TAG,
    assetId: 'Prac05b_CCDC_' + RUN_TAG, region: AREA, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10,
    pyramidingPolicy: {'.default': 'sample'}});
}

// Q: Which years show the most clearing according to LandTrendr? Do they match the Hansen loss years (Prac 06)?
// Q: Where does regrowth (section 5b) follow disturbance? Is it woody regrowth, pasture, or a fire scar fading?
// Q: Why do we invert NBR for LandTrendr?
// Q: Annual fires lower NBR every dry season. How do spikeThreshold and the May–Sep window limit false "disturbance"?
// EXT: Run a sensitivity analysis on maxSegments (4, 6, 8) and MAG_T (0.1, 0.15, 0.25) and report the area detected.
// EXT: Compare LandTrendr and CCDC conceptually (annual vs all observations, segments vs harmonic models) and empirically (agreement matrix against 100 visually interpreted points).
// EXT: Explore the GEE community LandTrendr UI and CCDC API (Arévalo et al. 2020) for richer outputs.
