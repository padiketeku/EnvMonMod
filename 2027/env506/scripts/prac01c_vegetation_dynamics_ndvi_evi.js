/**** Prac 01c — NDVI and EVI time series (Northern Territory)
 * Sites: Howard Springs savanna (OzFlux tower), a cleared paddock in the Douglas–Daly, and Alice Springs (arid).
 * Data: MODIS MOD13Q1 (250 m, 16-day, Feb 2000 – Dec 2026: Terra stopped collecting new data on 1 Dec 2026; the
 * archive stays available) and Sentinel-2 (10 m, 2017–present).
 *
 * WHAT THIS SCRIPT DOES:
 *   Charts how vegetation greenness (NDVI and EVI) rises and falls through the wet and dry seasons at three NT
 *   sites — tropical savanna (Howard Springs), farmland (Douglas–Daly) and arid country (Alice Springs) —
 *   using 25 years of MODIS and recent Sentinel-2 data, and maps wet- vs dry-season NDVI across the NT.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER (MY ALLOCATION block). For your own tile set USE_MY_TILE = true (RUN ON block):
 *       every chart except 'Howard Springs: NDVI vs EVI', and the export, then also show a fourth site, 'My tile centre'. The first Q asks you to move
 *       the Douglas–Daly point (section 1, TEACHING_SITES).
 *   (3) Click Run.
 *   (4) Read the charts in the Console (right panel) — click the arrow icon on a chart to open it full size and
 *       download CSV. Turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Charts: MODIS NDVI 2001–2025 per site; NDVI vs EVI at Howard Springs; mean monthly NDVI cycle per site;
 *   Sentinel-2 EVI 2018–2025 for the Top End sites (all sites except Alice Springs, so 'My tile centre' is
 *   included when USE_MY_TILE = true).
 *   Map: site points ('Sites'; plus 'My tile outline' when USE_MY_TILE = true), and NT NDVI for the 2024 wet season (Jan–Mar) and dry season (May–Sep).
 *
 * DATA:
 *   MODIS/061/MOD13Q1 — MODIS Terra vegetation indices, 250 m, 16-day; 2001–2025 used.
 *   COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10 m; 2018–2025 used.
 *   GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ clear-sky score for Sentinel-2, 10 m.
 *   FAO/GAUL/2015/level1 — state/territory boundaries (vector, 2015).
 *
 * LINKS:
 *   Prac page: pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md
 *   Assessment: Prac 01; AT1 (NDVI or EVI time series at your tile centre, Activity 1.3 step 5).
 *
 * KEY GEE IDEAS:
 *   - map() over an ImageCollection to mask, scale and calculate indices for every image.
 *   - Time-series charts (ui.Chart.image.series / seriesByRegion) with a reducer and scale.
 *   - Calendar filters (calendarRange) to build a monthly climatology.
 *   - reduceRegions + flatten() to turn an image collection into a table for export.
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
// In this script AREA is the set of chart sites. true adds a fourth site, 'My tile centre' (the centre point of
// MY_TILE), to every chart except 'Howard Springs: NDVI vs EVI' and to the export; the three teaching sites stay
// so you can compare with them.

// ---------- 1 Study area ----------
// Three contrasting sites, stored as points with a "name" property (used to label chart lines).
var TEACHING_SITES = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Point([131.1501, -12.4952]), {name: 'Howard Springs savanna'}),   // [lon, lat]
  ee.Feature(ee.Geometry.Point([131.1900, -13.8300]), {name: 'Douglas-Daly farmland'}),
  ee.Feature(ee.Geometry.Point([133.8800, -23.7000]), {name: 'Alice Springs (arid)'})
]);
var MY_TILE_SITE = ee.Feature(MY_TILE.centroid(1), {name: 'My tile centre'});   // centre of your 20 km tile
var AREA = USE_MY_TILE ? TEACHING_SITES.merge(ee.FeatureCollection([MY_TILE_SITE])) : TEACHING_SITES;
var sites = AREA;   // every chart, map and export below uses "sites"
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Howard Springs, Douglas-Daly, Alice Springs');
Map.centerObject(sites, 6);
if (USE_MY_TILE) {
  Map.addLayer(ee.FeatureCollection([ee.Feature(MY_TILE)]).style({color: 'red', fillColor: '00000000', width: 2}),
    {}, 'My tile outline');
}
Map.addLayer(sites, {color: 'red'}, 'Sites');
// Q: Move the Douglas-Daly point onto a pivot or cleared paddock using the satellite basemap.
// Hint: click the map to read coordinates in the Inspector tab, then edit the numbers for 'Douglas-Daly farmland'
// in TEACHING_SITES above.

// ---------- 2 Data: MODIS ----------
// Load MODIS 16-day vegetation indices, drop poor-quality pixels and convert NDVI/EVI to real values.
var modis = ee.ImageCollection('MODIS/061/MOD13Q1')
  .filterDate('2001-01-01', '2026-01-01')   // start inclusive, end exclusive → 2001 to 2025
  .map(function(img) {
    // SummaryQA: 0 = good, 1 = marginal. Keep both, drop snow/cloud (2, 3).
    var qa = img.select('SummaryQA').lte(1);
    // MODIS stores NDVI and EVI × 10 000; multiply by 0.0001 to get values on the usual −1 to 1 scale.
    return img.select(['NDVI', 'EVI']).multiply(0.0001).updateMask(qa)
      .copyProperties(img, ['system:time_start']);   // keep the date so charts can plot against time
  });

// ---------- 3 MODIS charts ----------
// Chart the MODIS time series at each site. Each chart takes the mean of the pixels at the point (scale 250 m).
var chartNdvi = ui.Chart.image.seriesByRegion({
  // one line per site: seriesProperty 'name' labels the lines; xProperty sets the x-axis to the image date
  imageCollection: modis, regions: sites, reducer: ee.Reducer.mean(),
  band: 'NDVI', scale: 250, xProperty: 'system:time_start', seriesProperty: 'name'
}).setOptions({title: 'MODIS NDVI 2001–2025', vAxis: {title: 'NDVI', viewWindow: {min: 0, max: 0.9}},
               lineWidth: 1, pointSize: 0});
print(chartNdvi);

// NDVI and EVI on the same chart for one site, to compare the two indices.
var howard = sites.filter(ee.Filter.eq('name', 'Howard Springs savanna'));
print(ui.Chart.image.series(modis.select(['NDVI', 'EVI']), howard, ee.Reducer.mean(), 250)
  .setOptions({title: 'Howard Springs: NDVI vs EVI', lineWidth: 1, pointSize: 0}));

// Monthly climatology (mean seasonal cycle)
// For each month (1–12), average every image from that calendar month across all years → 12 images.
var months = ee.List.sequence(1, 12);
var clim = ee.ImageCollection.fromImages(months.map(function(m) {
  return modis.filter(ee.Filter.calendarRange(m, m, 'month')).mean()   // e.g. all Januaries 2001–2025
    .set('month', m);   // store the month number so the chart can use it on the x-axis
}));
print(ui.Chart.image.seriesByRegion({
  imageCollection: clim, regions: sites, reducer: ee.Reducer.mean(), band: 'NDVI',
  scale: 250, xProperty: 'month', seriesProperty: 'name'
}).setOptions({title: 'NDVI seasonal cycle (2001–2025 mean)', hAxis: {title: 'Month'}}));

// ---------- 4 Sentinel-2 EVI at 10 m ----------
// The same idea at much finer detail (10 m vs 250 m), but with a shorter record.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var topEndSites = sites.filter(ee.Filter.neq('name', 'Alice Springs (arid)'));   // the chart's sites
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(topEndSites)
  .filterDate('2018-01-01', '2026-01-01')
  // Scenes that are mostly cloud add nothing after masking; dropping them keeps the chart under Earth Engine's
  // 5,000-image limit for charts.
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 50))
  .linkCollection(csPlus, ['cs_cdf'])   // attach the Cloud Score+ band to each image
  .map(function(img) {
    // Keep pixels with cs_cdf ≥ 0.6 (0 = cloudy, 1 = clear) — a starting value, test others. ÷ 10 000 → reflectance.
    var r = img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000);
    // EVI uses the blue band to correct for haze and does not saturate as quickly as NDVI over dense vegetation.
    var evi = r.expression('2.5 * (N - R) / (N + 6 * R - 7.5 * B + 1)',
      {N: r.select('B8'), R: r.select('B4'), B: r.select('B2')}).rename('EVI');   // B8 = NIR, B4 = red, B2 = blue
    var ndvi = r.normalizedDifference(['B8', 'B4']).rename('NDVI');
    return ndvi.addBands(evi).copyProperties(img, ['system:time_start']);
  });
print(ui.Chart.image.seriesByRegion({
  // Alice Springs is left out (filter neq = "not equal") to keep the chart to the Top End sites.
  imageCollection: s2, regions: topEndSites,
  reducer: ee.Reducer.mean(), band: 'EVI', scale: 10, seriesProperty: 'name'
}).setOptions({title: 'Sentinel-2 EVI 2018–2025', pointSize: 2, lineWidth: 0}));   // points only: gaps are cloud
print('Sentinel-2 images used in the EVI chart (a chart fails above 5000)', s2.size());

// ---------- 5 Map: wet- and dry-season NDVI 2024 across the NT (MODIS) ----------
// Median of the 16-day images in each season; median ignores leftover cloud better than mean.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
var dry2024 = modis.filterDate('2024-05-01', '2024-10-01').select('NDVI').median().clip(nt);
var wet2024 = modis.filterDate('2024-01-01', '2024-04-01').select('NDVI').median().clip(nt);
var vis = {min: 0, max: 0.8, palette: ['#8c510a', '#d8b365', '#f6e8c3', '#c7eae5', '#5ab4ac', '#01665e']};   // brown → teal
Map.addLayer(wet2024, vis, 'NDVI wet season Jan–Mar 2024');
Map.addLayer(dry2024, vis, 'NDVI dry season May–Sep 2024');

// ---------- 6 Export ----------
// Make a table (CSV) with one row per site per MODIS date: mean NDVI and EVI plus a readable date.
// Start the export in the Tasks tab; the file goes to the GEE_NT folder in your Google Drive.
Export.table.toDrive({
  collection: modis.map(function(img) {
    return img.reduceRegions(sites, ee.Reducer.mean(), 250)   // mean value at each site for this image (250 m pixels)
      .map(function(f) { return f.set('date', img.date().format('YYYY-MM-dd')); });   // add the date as text
  }).flatten(),   // turn the collection of tables (one per image) into one long table
  description: 'Prac01c_MODIS_NDVI_EVI_sites_' + (USE_MY_TILE ? 'mytile' : 'example'), folder: 'GEE_NT', fileFormat: 'CSV'
});

// Q: Describe the seasonal cycle at Howard Springs. When is peak greenness, and why?
// Q: Why does the Douglas-Daly site show sharper peaks than the savanna?
// Q: Where does NDVI appear to saturate relative to EVI?
// EXT: Quantify the wet–dry amplitude per site per year and relate it to wet-season rainfall (Prac 03a).
// EXT: MODIS at 250 m mixes land covers. Compute S2 NDVI within one 250 m pixel and discuss sub-pixel heterogeneity.
