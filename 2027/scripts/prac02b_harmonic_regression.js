/**** Prac 02b — Harmonic regression of seasonality (Northern Territory)
 * Model: NDVI(t) = b0 + b1*t + b2*cos(2πt) + b3*sin(2πt) [+ b4*cos(4πt) + b5*sin(4πt)]
 * Data: Landsat 8/9 NDVI, 2014–2024. Amplitude & phase describe seasonal greenness; t in years.
 *
 * WHAT THIS SCRIPT DOES:
 *   Describes the shape of each pixel's yearly greenness cycle in the Darwin hinterland (savanna, Adelaide River
 *   floodplain, cropping and rural blocks). It fits a smooth wave (sine and cosine terms) plus a straight-line
 *   trend to every Landsat NDVI value from 2014–2024, then maps how big the seasonal swing is (amplitude),
 *   when greenness peaks (phase / day of year), the long-term trend, and how well the model fits (RMSE).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set USE_MY_TILE (RUN ON block): false = Darwin hinterland (class example), true = your own tile (your assessment tasks).
 *       Edit the line marked HARMONICS (section 1): 1 = one peak per year, 2 = allows a second peak.
 *       Click the map to chart observed vs fitted NDVI for any pixel inside the area.
 *   (3) Click Run.
 *   (4) Read the charts in the Console (right panel), turn layers on/off in the Map's Layers list, and start the
 *       export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Charts: observed vs fitted NDVI at the probe sites (three in the example; your tile centre with USE_MY_TILE = true),
 *   and one more chart for every map click. Console: mean regression RMSE over AREA.
 *   Map: seasonality colour composite (hue = peak timing, saturation = amplitude, brightness = constant term),
 *   amplitude, day of year of peak NDVI, linear trend term, and regression RMSE.
 *
 * DATA:
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 surface reflectance, 30 m;
 *   2014–2024 used (red and NIR bands only, for NDVI).
 *
 * LINKS:
 *   Prac page: pracs/prac02-monitoring-vegetation-condition-trends-and-seasonality.md
 *   Assessment: Prac 02; AT2 and AT3, group topic A (seasonal cycle of your tile: amplitude and peak timing).
 *
 * KEY GEE IDEAS:
 *   - map() to add predictor bands (constant, time, cos, sin) to every image.
 *   - Per-pixel least-squares regression with ee.Reducer.linearRegression and array images.
 *   - Server-side vs client-side: a JavaScript for-loop builds band names in the browser; evaluate() brings
 *     server results back to the browser to make one chart per site.
 *   - Exports of multi-band results with float() and a stated crs and scale.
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
// With true, the model is fitted in MY_TILE, the probe chart is drawn at the centre of your tile, and you add
// more probes by clicking the map (one chart per click: click two different land covers inside your tile).

// ---------- 1 Study area ----------
// Area of interest, probe points for charts, and the number of harmonics (waves per year) to fit.
var TEACHING_AREA = ee.Geometry.Rectangle([130.70, -13.00, 131.40, -12.40]);   // Darwin hinterland: savanna, floodplain, cropping
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
var aoi = AREA;   // the rest of the script uses aoi
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Darwin hinterland');
var TEACHING_PROBES = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Point([131.1501, -12.4952]), {name: 'Howard Springs savanna'}),   // [lon, lat]
  ee.Feature(ee.Geometry.Point([131.30, -12.60]), {name: 'Adelaide River floodplain'}),
  ee.Feature(ee.Geometry.Point([131.04, -12.73]), {name: 'Mixed rural blocks'})
]);
var probes = USE_MY_TILE ? ee.FeatureCollection([ee.Feature(MY_TILE.centroid(1), {name: 'My tile centre'})])
                         : TEACHING_PROBES;
Map.centerObject(aoi, USE_MY_TILE ? 12 : 10);
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'black', fillColor: '00000000', width: 2}),
  {}, 'AREA outline');
Map.addLayer(probes, {color: 'red'}, 'Probes');
var HARMONICS = 1;   // try 2 for a bimodal season
// EDIT HARMONICS: 1 = one cycle per year (annual wave); 2 = also a half-year wave, so the fitted curve can have two peaks.

// ---------- 2 Data ----------
// Make a cloud-masked NDVI image for every Landsat 8/9 scene over the area, 2014–2024.
function prep(img) {
  var qa = img.select('QA_PIXEL');
  // Keep pixels where QA bits 1 (dilated cloud), 3 (cloud) and 4 (cloud shadow) are all 0 (= clear).
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  var sr = img.select(['SR_B4', 'SR_B5']).multiply(0.0000275).add(-0.2);   // red, NIR → reflectance (scale and offset)
  return sr.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDVI').updateMask(mask)   // (NIR − red) / (NIR + red)
    .copyProperties(img, ['system:time_start']);   // keep the date: the model needs it
}
var ndvi = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
  .filterBounds(aoi).filterDate('2014-01-01', '2025-01-01').map(prep);   // end date exclusive → through 2024

// ---------- 3 Build independent variables ----------
// The regression needs the predictors (x variables) as bands on every image: a constant (intercept),
// time t (for the trend) and a cos and sin band for each harmonic.
var harmonicNames = [];
// Ordinary JavaScript loop (runs in your browser): builds the band names, e.g. ['cos1', 'sin1'].
for (var k = 1; k <= HARMONICS; k++) { harmonicNames.push('cos' + k, 'sin' + k); }
var independents = ['constant', 't'].concat(harmonicNames);   // e.g. ['constant', 't', 'cos1', 'sin1']
function addVars(img) {
  var t = img.date().difference(ee.Date('2014-01-01'), 'year');   // time in years since 1 Jan 2014 (decimal)
  var out = img.addBands(ee.Image.constant(1).rename('constant'))   // 1 everywhere → gives the intercept b0
               .addBands(ee.Image.constant(t).float().rename('t'));
  for (var k = 1; k <= HARMONICS; k++) {
    var w = ee.Image.constant(t).multiply(2 * Math.PI * k);   // angle: one full cycle (2π) per year for k = 1
    out = out.addBands(w.cos().rename('cos' + k)).addBands(w.sin().rename('sin' + k));
  }
  return out.float();   // same data type for all bands, required by the regression reducer
}
var withVars = ndvi.map(addVars);

// ---------- 4 Fit ----------
// Fit the model separately in every pixel by least squares, using all clear observations of that pixel.
var fit = withVars.select(independents.concat(['NDVI']))   // x bands first, then the y band (NDVI) last
  .reduce(ee.Reducer.linearRegression({numX: independents.length, numY: 1}));
// The result is an array image; arrayProject/arrayFlatten turn it into one ordinary band per coefficient.
var coefs = fit.select('coefficients').arrayProject([0]).arrayFlatten([independents]).clip(aoi);
var rmse = fit.select('residuals').arrayFlatten([['rmse']]).clip(aoi);   // root-mean-square of the residuals (NDVI units)

// Amplitude = height of the seasonal wave = √(cos1² + sin1²). Large = strong wet/dry contrast.
var amplitude = coefs.select('cos1').hypot(coefs.select('sin1')).rename('amplitude');
// Phase = where in the yearly cycle the wave peaks, as an angle from −π to π.
var phase = coefs.select('sin1').atan2(coefs.select('cos1')).rename('phase');   // radians
// Day of year of peak greenness from phase (t measured from 1 January)
// phase ÷ 2π = fraction of a year; × 365.25 = days; + 365.25 then mod 365.25 makes negative values wrap into 0–365.
var peakDoy = phase.divide(2 * Math.PI).multiply(365.25).add(365.25).mod(365.25).rename('peak_doy');

// Mean RMSE over AREA: one number to compare fits (e.g. HARMONICS = 1 vs 2). Lower = closer fit.
// Computed at 90 m (not 30 m) so it finishes in the Console; use the same setting when you compare runs.
print('Mean regression RMSE over AREA (NDVI units, 90 m), HARMONICS = ' + HARMONICS,
  rmse.reduceRegion({reducer: ee.Reducer.mean(), geometry: aoi, scale: 90, maxPixels: 1e10, tileScale: 4}).get('rmse'));

// Predicted NDVI for every image: multiply each predictor band by its coefficient and add them up.
var fitted = withVars.map(function(img) {
  return img.select('NDVI').addBands(img.select(independents).multiply(coefs).reduce('sum').rename('fitted'));
});
// evaluate() fetches the probe features to the browser, so we can loop over them and print one chart each.
probes.toList(10).evaluate(function(list) {
  list.forEach(function(f) {   // f is now a plain JavaScript object (GeoJSON), not an ee object
    var g = ee.Feature(f).geometry();   // turn it back into an ee geometry for the chart
    print(ui.Chart.image.series(fitted, g, ee.Reducer.mean(), 30)   // scale 30 m = Landsat pixel
      .setSeriesNames(['NDVI', 'fitted'])
      .setOptions({title: f.properties.name + ': observed vs harmonic fit', lineWidth: 1, pointSize: 2,
                   series: {0: {lineWidth: 0}, 1: {pointSize: 0, lineWidth: 2}}}));   // observed = dots, fitted = line
  });
});
// Click the map: Map.onClick runs this function with the clicked longitude and latitude and prints an
// observed-vs-fit chart for that pixel, plus its amplitude, peak day of year and RMSE. Use it to add probes on
// different land covers (inside AREA: outside it the fitted values are empty).
Map.onClick(function(coords) {
  var pt = ee.Geometry.Point([coords.lon, coords.lat]);
  var label = coords.lon.toFixed(4) + ', ' + coords.lat.toFixed(4);
  print(ui.Chart.image.series(fitted, pt, ee.Reducer.mean(), 30)
    .setSeriesNames(['NDVI', 'fitted'])
    .setOptions({title: 'Clicked ' + label + ': observed vs harmonic fit', lineWidth: 1, pointSize: 2,
                 series: {0: {lineWidth: 0}, 1: {pointSize: 0, lineWidth: 2}}}));
  print('Clicked ' + label + ': amplitude / peak_doy / rmse',
    amplitude.addBands(peakDoy).addBands(rmse).reduceRegion(ee.Reducer.first(), pt, 30));
});

// ---------- 5 Visualise ----------
// Map the seasonality results. Most layers start switched off — turn them on in the Layers list.
// Phase–amplitude–constant as HSV → RGB: hue = timing of peak, saturation = amplitude, value = constant term
// unitScale maps phase −π…π to 0–1 (hue); amplitude × 2.5 stretches typical amplitudes towards 0–1 (saturation);
// the constant term gives brightness (value). Because the model also has a trend term t (t = 0 on 1 Jan 2014),
// the constant is the level of the trend line at the start of 2014, not the mean NDVI of the whole period
// (the two are equal only where the trend term is 0).
var hsv = phase.unitScale(-Math.PI, Math.PI)
  .addBands(amplitude.multiply(2.5))
  .addBands(coefs.select('constant')).hsvToRgb();
Map.addLayer(hsv, {}, 'Seasonality (hue = peak timing, sat = amplitude, value = constant term)');
Map.addLayer(amplitude, {min: 0, max: 0.3, palette: ['white', 'darkgreen']}, 'Amplitude', false);
Map.addLayer(peakDoy, {min: 1, max: 365, palette: ['#2c7bb6', '#abd9e9', '#ffffbf', '#fdae61', '#d7191c']}, 'Day of year of peak NDVI', false);
Map.addLayer(coefs.select('t'), {min: -0.02, max: 0.02, palette: ['brown', 'white', 'green']}, 'Linear trend term (NDVI/yr)', false);
Map.addLayer(rmse, {min: 0, max: 0.15, palette: ['white', 'red']}, 'Regression RMSE (NDVI units)', false);   // red = poor fit

// ---------- 6 Export ----------
// Save the coefficients, amplitude, phase and peak day as one GeoTIFF in Google Drive. Start it in the Tasks tab.
// crs EPSG:3577 = GDA94 / Australian Albers (valid for the whole NT); scale 30 m = Landsat pixel size.
Export.image.toDrive({image: coefs.addBands([amplitude, phase, peakDoy]).float(),
  description: 'Prac02b_harmonic_coefs_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: aoi, scale: 30, crs: 'EPSG:3577', maxPixels: 1e10});

// Q: Which land covers have the largest amplitude? When does each peak?
// Q: The wet season brings cloud; how does uneven sampling affect the fit?
// Q: Set HARMONICS = 2. Where does the fit improve (lower RMSE) and why?
// EXT: Use the coefficients as classification predictors (Prac 04a) and test whether they improve accuracy.
// EXT: Fit separate models for 2014–2018 and 2020–2024 and map the change in amplitude/phase — a phenology-shift analysis.
