/**** Prac 03b — Drought indices: VCI, TCI, VHI, SPI-type index and PDSI (Northern Territory)
 * Focus: 2019 — Australia's driest year on record — in central Australia (Alice Springs region).
 * Data: MODIS MOD13A3 (monthly NDVI, 1 km), MOD11A2 (8-day LST, 1 km), CHIRPS pentad, TerraClimate.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how severe and how widespread was drought in the NT in October 2019, and do different drought indices agree?
 *   It maps satellite vegetation and temperature indices (VCI, TCI, VHI), a rainfall-based SPI-type index over 3 and
 *   12 months, and the Palmer Drought Severity Index, then charts VHI for the Alice Springs region over 2017–2021.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set USE_MY_TILE (RUN ON block): false = whole NT, October 2019 (class example); true = your tile and October
 *       of your focus year (set automatically). Optional EDIT (example only): TEACHING_YEAR / TEACHING_MONTH (section 1).
 *   (3) Click Run.
 *   (4) Read the chart and drought area in the Console (right panel), turn layers on/off in the Map's Layers list,
 *       and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map layers (0–100, red = stressed, green = healthy): VCI, TCI, VHI. Also SPI-type 3- and 12-month maps and PDSI
 *   (brown = dry, teal = wet), the AREA outline and (example only) the Alice Springs region outline.
 *   Console: TARGET month, size of AREA, a VCI/TCI/VHI time-series chart (Alice Springs region 2017–2021, or your
 *   tile around your focus year) and the area (km²) of AREA with VHI < 40.
 *
 * DATA:
 *   MODIS/061/MOD13A3 — monthly NDVI, 1 km, 2001–2024 used here (scale factor 0.0001).
 *   MODIS/061/MOD11A2 — 8-day daytime land surface temperature, 1 km, 2001–2024 used here (scale 0.02, kelvin).
 *   UCSB-CHG/CHIRPS/PENTAD — rainfall, 5-day totals (mm), 0.05° (~5.5 km); 1991–2020 baseline plus the target period.
 *   IDAHO_EPSCOR/TERRACLIMATE — monthly PDSI, ~4 km (1/24°), target month only (scale 0.01).
 *   FAO/GAUL/2015/level1 — state boundaries (NT outline).
 *
 * LINKS:
 *   Prac page: pracs/prac03-climate-and-hydrology-drivers-rainfall-anomalies-drought-indices-lst-and-et.md
 *   Assessment: Prac 03; AT2 and AT3, group topic A (VCI vs VHI in your focus year); AT4 (climate drivers).
 *
 * KEY GEE IDEAS:
 *   - Scale factors: MODIS bands are stored as integers and must be multiplied (and offset) to get real units.
 *   - Calendar filtering: ee.Filter.calendarRange compares a month only with the same month in other years.
 *   - Reusable functions that return images, called many times inside map() to build a time series.
 *   - reduceRegion with ee.Image.pixelArea() to turn a mask into an area (km²).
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
// true: maps, the drought area and the export use MY_TILE; the time-series chart is for your tile (instead of the
// Alice Springs region) and covers the years around your focus year; TARGET = October of your focus year.

// ---------- 1 Study area & parameters ----------
// The study area (AREA: the NT, or your tile), the chart region, the month to map, and the baseline period.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
var TEACHING_AREA = nt.geometry();   // teaching example: the whole Northern Territory
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: whole Northern Territory, Alice Springs region chart');
var alice = ee.Geometry.Rectangle([132.5, -24.5, 135.5, -22.5]);   // teaching chart region [west, south, east, north]
var CHART_REGION = USE_MY_TILE ? AREA : alice;   // region of the VCI/TCI/VHI time-series chart
// The month to map (first day of the month).
// Teaching example: October 2019 (EDIT TEACHING_YEAR / TEACHING_MONTH to map another month, 2001–2024).
// USE_MY_TILE = true: October of your focus year (MY_FOCUS_YEAR), set automatically. October is the late dry season:
// the end of the longest rain-free period, when vegetation and heat stress are normally greatest, and the same month
// as the teaching example, so your results can be compared with Oct 2019.
var TEACHING_YEAR = 2019, TEACHING_MONTH = 10;
var TARGET_YEAR = USE_MY_TILE ? MY_FOCUS_YEAR : TEACHING_YEAR;     // plain JavaScript numbers
var TARGET_MONTH = USE_MY_TILE ? 10 : TEACHING_MONTH;
var TARGET = ee.Date.fromYMD(TARGET_YEAR, TARGET_MONTH, 1);      // month to map
var TARGET_TEXT = TARGET_YEAR + '-' + (TARGET_MONTH < 10 ? '0' : '') + TARGET_MONTH;   // e.g. '2019-10'
print('TARGET month', TARGET_TEXT);
var BASE = ['2001-01-01', '2025-01-01'];   // baseline record (end date exclusive) used for the min/max in VCI and TCI
Map.centerObject(AREA, USE_MY_TILE ? 11 : 5);
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'black', fillColor: '00000000', width: 2}),
  {}, 'AREA outline');
print('Size of AREA (km²)', AREA.area(1000).divide(1e6));

// ---------- 2 Data: monthly NDVI and LST ----------
// Both indices need one image per month. MOD13A3 is already monthly; MOD11A2 (8-day) is averaged into months here.
var ndvi = ee.ImageCollection('MODIS/061/MOD13A3').filterDate(BASE[0], BASE[1])
  // Scale factor 0.0001 converts stored integers to NDVI (−1 to 1). copyProperties keeps the date, which select() drops.
  .map(function(img) { return img.select('NDVI').multiply(0.0001).copyProperties(img, ['system:time_start']); });

var lst8 = ee.ImageCollection('MODIS/061/MOD11A2').filterDate(BASE[0], BASE[1]).select('LST_Day_1km');   // daytime LST
// A list of month numbers 0, 1, 2, ... (one per month in BASE: 288 months)
var months = ee.List.sequence(0, ee.Date(BASE[1]).difference(ee.Date(BASE[0]), 'month').subtract(1));
var lst = ee.ImageCollection.fromImages(months.map(function(n) {
  var s = ee.Date(BASE[0]).advance(n, 'month');   // first day of month n
  // Mean of the 8-day images in that month; × 0.02 gives kelvin; − 273.15 gives °C
  return lst8.filterDate(s, s.advance(1, 'month')).mean().multiply(0.02).subtract(273.15)
    .rename('LST').set('system:time_start', s.millis());
}));

// ---------- 3 Processing: VCI, TCI, VHI per calendar month ----------
// Kogan's indices rescale the current value between the record minimum and maximum FOR THE SAME CALENDAR MONTH,
// so a dry-season October is compared with other Octobers, not with the wet season. 0 = worst on record, 100 = best.
function condition(col, band, date, inverse) {
  var m = date.get('month');   // calendar month (1–12) of the date
  var sameMonth = col.filter(ee.Filter.calendarRange(m, m, 'month'));   // that month in every year 2001–2024
  var mn = sameMonth.min(), mx = sameMonth.max();   // per-pixel record low and high for that month
  var cur = col.filterDate(date, date.advance(1, 'month')).first();   // the image for the month being assessed
  // inverse = true for temperature: a HOT month is stressful, so (max − current) / (max − min) gives low TCI when hot.
  var idx = inverse ? mx.subtract(cur).divide(mx.subtract(mn)) : cur.subtract(mn).divide(mx.subtract(mn));
  return idx.multiply(100).rename(band);   // 0–100 scale
}
// Limit the maps to AREA with a mask, not clip(): the MOD13A3 image keeps MODIS's global sinusoidal footprint, and
// clip() then fails with "Unable to transform edge ... from SR-ORG:6974". Masking gives the same map without that step.
var AREA_MASK = ee.Image.constant(1).clip(AREA).mask();   // 1 inside AREA, masked outside
var vci = condition(ndvi, 'VCI', TARGET, false).updateMask(AREA_MASK);   // Vegetation Condition Index (greenness)
var tci = condition(lst, 'TCI', TARGET, true).updateMask(AREA_MASK);     // Temperature Condition Index (heat)
// Vegetation Health Index: equal-weight average of VCI and TCI
// Caveat: TCI assumes a hotter surface means water stress. That holds when water limits growth (the NT dry season,
// the arid south); in the wet season energy limits growth more, so read TCI and VHI with caution (Karnieli et al. 2010).
var vhi = vci.multiply(0.5).add(tci.multiply(0.5)).rename('VHI');

// ---------- SPI-type index: standardised 3- and 12-month precipitation (z-score of totals) ----------
// Rainfall over the last 3 (or 12) months ending with the target month, expressed as a z-score against the
// same window in 1991–2020. Short windows track meteorological drought; long windows track hydrological drought.
var chirps = ee.ImageCollection('UCSB-CHG/CHIRPS/PENTAD').select('precipitation');
function spa(date, nMonths) {
  var end = date.advance(1, 'month');   // window ends at the end of the target month (end date is exclusive)
  var current = chirps.filterDate(end.advance(-nMonths, 'month'), end).sum();   // current nMonths rainfall total (mm)
  // The same window in each baseline year 1991–2020 (30 totals): each window ends at the end of the SAME calendar
  // month as the target month, in year y. (Built from the target month itself, so a December target gives windows
  // ending Dec 1991 … Dec 2020, not January of the following years.)
  var m = date.get('month');
  var hist = ee.ImageCollection.fromImages(ee.List.sequence(1991, 2020).map(function(y) {
    var e = ee.Date.fromYMD(y, m, 1).advance(1, 'month');   // exclusive end = 1st day of the month after month m of year y
    return chirps.filterDate(e.advance(-nMonths, 'month'), e).sum();
  }));
  return current.subtract(hist.mean()).divide(hist.reduce(ee.Reducer.stdDev())).rename('SPA' + nMonths);   // z = (x − mean) / SD
}
var spa3 = spa(TARGET, 3).clip(AREA);    // Aug–Oct 2019 in the teaching example
var spa12 = spa(TARGET, 12).clip(AREA);  // Nov 2018–Oct 2019 in the teaching example

// ---------- TerraClimate Palmer Drought Severity Index (scale 0.01) ----------
// PDSI is a modelled soil-water balance index. About −4 or lower = extreme drought; +4 or higher = extremely wet.
var pdsiCol = ee.ImageCollection('IDAHO_EPSCOR/TERRACLIMATE').select('pdsi')
  .filterDate(TARGET, TARGET.advance(1, 'month'));
// TerraClimate is updated once a year, so the latest months may not be in Earth Engine yet. Check: this should be 1.
// If it is 0, the 'PDSI (TerraClimate)' layer is empty (the rest of the script still works).
print('TerraClimate PDSI images for TARGET month', pdsiCol.size());
// × 0.01 converts stored integers to PDSI units
var pdsi = ee.Image(ee.Algorithms.If(pdsiCol.size().gt(0), pdsiCol.first().multiply(0.01),
                                     ee.Image.constant(0).rename('pdsi').selfMask())).clip(AREA);

// ---------- 4 Analysis: VHI time series for CHART_REGION (Alice Springs region, or your tile) ----------
// Recomputes VCI, TCI and VHI for each of 60 months (5 years) to show drought building and breaking.
// Teaching example: Jan 2017 – Dec 2021. Your tile: 5 years around your focus year, ending no later than 2024
// (the last year of the record): from MY_FOCUS_YEAR − 2, or from 2020 if MY_FOCUS_YEAR is after 2022.
var CHART_START = USE_MY_TILE ? Math.min(MY_FOCUS_YEAR - 2, 2020) : 2017;   // plain JavaScript number
var vhiSeries = ee.ImageCollection.fromImages(ee.List.sequence(0, 59).map(function(n) {
  var d = ee.Date.fromYMD(CHART_START, 1, 1).advance(n, 'month');
  var v = condition(ndvi, 'VCI', d, false), t = condition(lst, 'TCI', d, true);
  // 3 bands = 3 chart lines
  return v.multiply(0.5).add(t.multiply(0.5)).rename('VHI').addBands(v).addBands(t).set('system:time_start', d.millis());
}));
// Alice Springs rectangle: mean at 5000 m (coarser than the 1 km data, which keeps the chart quick to compute).
// Your tile is small, so it is averaged at the native 1000 m.
print(ui.Chart.image.series(vhiSeries, CHART_REGION, ee.Reducer.mean(), USE_MY_TILE ? 1000 : 5000)
  .setOptions({title: (USE_MY_TILE ? 'My tile' : 'Alice Springs region') + ': VCI, TCI, VHI ' + CHART_START + '–' + (CHART_START + 4),
               vAxis: {viewWindow: {min: 0, max: 100}}}));

// Drought area: VHI < 40 = drought (Kogan's convention)
// pixelArea() gives each pixel's area in m²; ÷ 1e6 = km². The mask keeps only drought pixels, then sum() adds them up.
var droughtKm2 = ee.Image.pixelArea().divide(1e6).updateMask(vhi.lt(40))
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 1000, maxPixels: 1e11});
  // scale 1000 m = MODIS resolution; maxPixels raised because the NT holds well over the default 10 million pixels
print('Area of AREA with VHI < 40 in TARGET month (km²)', droughtKm2);   // the result is a dictionary, key 'area'

// ---------- 5 Visualise ----------
// One shared 0–100 palette for VCI, TCI and VHI (red = poor condition, green = good).
// Z-score and PDSI layers use brown (dry) to teal (wet). Layers with 'false' start off — tick them in Layers.
var ci = {min: 0, max: 100, palette: ['#a50026', '#f46d43', '#fee08b', '#d9ef8b', '#66bd63', '#006837']};
Map.addLayer(vci, ci, 'VCI');
Map.addLayer(tci, ci, 'TCI', false);
Map.addLayer(vhi, ci, 'VHI');
Map.addLayer(spa3, {min: -2, max: 2, palette: ['#8c510a', '#f5f5f5', '#01665e']}, 'SPI-type 3-month', false);
Map.addLayer(spa12, {min: -2, max: 2, palette: ['#8c510a', '#f5f5f5', '#01665e']}, 'SPI-type 12-month', false);
Map.addLayer(pdsi, {min: -4, max: 4, palette: ['#8c510a', '#f5f5f5', '#01665e']}, 'PDSI (TerraClimate)', false);
// paint(geometry, colour, width) draws an outline only (teaching example: the Alice Springs chart region)
if (!USE_MY_TILE) Map.addLayer(ee.Image().paint(alice, 0, 2), {palette: 'black'}, 'Alice Springs region');

// ---------- 6 Export ----------
// A 5-band GeoTIFF (VCI, TCI, VHI, SPA3, SPA12) to the GEE_NT folder in Google Drive. Start it in the Tasks tab.
Export.image.toDrive({image: vci.addBands(tci).addBands(vhi).addBands(spa3).addBands(spa12).float(),
  description: 'Prac03b_drought_indices_' + (USE_MY_TILE ? 'mytile' : 'example') + '_' + TARGET_YEAR + (TARGET_MONTH < 10 ? '0' : '') + TARGET_MONTH,
  folder: 'GEE_NT', region: AREA.bounds(), scale: 1000, crs: 'EPSG:3577', maxPixels: 1e11});
  // EPSG:3577 = GDA94 / Australian Albers, an equal-area projection suited to measuring areas across Australia.
  // The file name is built from TARGET (year and month, e.g. ..._example_201910), so it always matches the mapped month.

// Q: Where was vegetation stress greatest in Oct 2019? Do VCI and TCI agree?
// Q: Compare the 3- and 12-month SPI-type maps. Which reflects meteorological and which hydrological/agricultural drought?
// Q: Why are VCI/TCI computed per calendar month rather than across all months?
// EXT: Our SPI-type index is a z-score of totals. True SPI fits a gamma distribution, then transforms to a standard normal.
//      Ready to run in ENV506 challenge A at the end of this script. Compare the gamma SPI map with the z-score map and
//      explain the differences in arid central Australia.
// EXT: Evaluate each index as a trigger for drought assistance to pastoralists: lag, false alarms and spatial resolution.

// #####################################################################################################################
// ##  ENV506 COHORT ONLY — CHALLENGE A: Gamma-fitted SPI (3- and 12-month)
// ##  ENV306 students: you do not need this block. Leave it commented out; it does not affect the rest of the script.
// #####################################################################################################################
// HOW TO RUN (ENV506): delete the line  /* ENV506-A START  and the line  ENV506-A END */  below, then click Run.
//   Nothing else needs editing to run it. With USE_MY_TILE = true (RUN ON block) it uses your tile and TARGET
//   (October of your focus year) automatically.
// USES: chirps, TARGET, AREA, CHART_REGION, spa3 and spa12 (the z-score SPI-type maps) from the main script.
// FOR YOUR ASSESSMENT (ENV506): with USE_MY_TILE = true, report the gamma SPI for your tile in your focus year, with its drought category;
//   explain why it differs from the z-score version.
// READING THE OUTPUT:
//   - Layers "ENV506-A: SPI-3 (gamma)" and "SPI-12 (gamma)": the standard SPI (McKee et al., 1993).
//     Categories: ≤ −2 extremely dry, −2 to −1.5 severely dry, −1.5 to −1 moderately dry, −1 to 1 near normal,
//     ≥ 1 moderately wet or wetter.
//   - Layer "SPI-3: gamma minus z-score": where rainfall totals are skewed (arid areas, dry-season windows with many
//     zero totals) the z-score version can be misleading; this shows where and by how much.
//   - Console: a check of the gammainc argument order, and mean SPI (gamma and z-score) over your region.
/* ENV506-A START
// Method: for each pixel, fit a gamma distribution to the 30 baseline totals (1991–2020) of the same n-month window
// by the method of moments (shape k = mean² / variance, scale θ = variance / mean, using non-zero totals),
// allow for zero-rain totals (share q), turn the current total into a cumulative probability H, then convert H to a
// standard normal value: SPI = √2 × erfInv(2H − 1), written here as √2 × erfcInv(2 − 2H) (the same thing).
// Check which argument gammainc treats as x: P(a = 1, x = 2) = 1 − e^−2 ≈ 0.865, P(a = 2, x = 1) ≈ 0.264.
var gTest = ee.Number(2).gammainc(1);
var X_FIRST = gTest.gt(0.5);   // true if a.gammainc(b) computes P(shape b, value a)
print('ENV506-A: gammainc check (≈0.865 means value first, ≈0.264 means shape first)', gTest);
function spiGamma(date, nMonths) {
  var endD = date.advance(1, 'month');   // window ends at the end of the target month
  var current = chirps.filterDate(endD.advance(-nMonths, 'month'), endD).sum();
  var m = date.get('month');   // baseline windows end in the same calendar month as the target month (1991–2020)
  var hist = ee.ImageCollection.fromImages(ee.List.sequence(1991, 2020).map(function(y) {
    var e = ee.Date.fromYMD(y, m, 1).advance(1, 'month');
    return chirps.filterDate(e.advance(-nMonths, 'month'), e).sum().rename('precipitation');
  }));
  var q = hist.map(function(img) { return img.eq(0); }).mean();               // share of zero totals
  var nz = hist.map(function(img) { return img.updateMask(img.gt(0)); });     // non-zero totals only
  var mu = nz.mean(), vr = nz.reduce(ee.Reducer.variance());
  var k = mu.pow(2).divide(vr);    // gamma shape
  var theta = vr.divide(mu);       // gamma scale (mm)
  var x = current.divide(theta);
  var G = ee.Image(ee.Algorithms.If(X_FIRST, x.gammainc(k), k.gammainc(x)));   // regularised lower incomplete gamma
  var H = q.add(ee.Image(1).subtract(q).multiply(G)).where(current.eq(0), q);   // probability of a total ≤ current
  H = H.clamp(0.0014, 0.9986);   // keeps SPI within about ±3
  return ee.Image(2).subtract(H.multiply(2)).erfcInv().multiply(Math.SQRT2).rename('SPI' + nMonths);
}
var spiG3 = spiGamma(TARGET, 3).clip(AREA);
var spiG12 = spiGamma(TARGET, 12).clip(AREA);
var spiVis = {min: -2.5, max: 2.5, palette: ['#8c510a', '#d8b365', '#f6e8c3', '#f5f5f5', '#c7eae5', '#5ab4ac', '#01665e']};
Map.addLayer(spiG3, spiVis, 'ENV506-A: SPI-3 (gamma)');
Map.addLayer(spiG12, spiVis, 'ENV506-A: SPI-12 (gamma)', false);
Map.addLayer(spiG3.subtract(spa3), {min: -1, max: 1, palette: ['#b2182b', '#f7f7f7', '#2166ac']}, 'ENV506-A: SPI-3 gamma minus z-score', false);
var SPI_REGION = CHART_REGION;   // Alice Springs region (example), or your tile when USE_MY_TILE = true
var spiStats = spiG3.addBands(spa3).addBands(spiG12).addBands(spa12)
  .reduceRegion({reducer: ee.Reducer.mean(), geometry: SPI_REGION, scale: 5566, maxPixels: 1e10});
print('ENV506-A: mean SPI over region — gamma (SPI3, SPI12) vs z-score (SPA3, SPA12)', spiStats);
ENV506-A END */
// ##################################### end of ENV506 challenge A #################################################
