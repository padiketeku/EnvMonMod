/**** Prac 02a — Non-parametric trend analysis: Sen's slope and Mann–Kendall (Northern Territory)
 * Variable: annual mean NDVI (MODIS MOD13A3, 1 km), 2001–2024. Swap in rainfall, LST or fire frequency.
 * Mann–Kendall S statistic computed pairwise (after the GEE "non-parametric trend" tutorial);
 * variance formula ignores ties (fine for continuous NDVI, where exact ties are rare).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks "Where in the NT has vegetation greenness gone up or down since 2001?" For every 1 km pixel it makes a
 *   24-year series of annual mean NDVI, estimates the trend with Sen's slope (NDVI per year), tests whether the
 *   trend is significant with the Mann–Kendall test, and maps and sums the significant greening and browning.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set USE_MY_TILE (RUN ON block): false = the whole NT (class example), true = your own tile (your assessment tasks).
 *       Optional edits: START and END years (section 1) and ALPHA (significance level, section 3b). Click the map to
 *       chart any pixel.
 *   (3) Click Run. The NT-wide calculations can take a minute or two.
 *   (4) Read the Console (right panel), turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map: AREA outline, Sen's slope for all pixels (off), Mann–Kendall p-value (off), and Sen's slope only where
 *   p < ALPHA (layer name shows the value, e.g. "Sen's slope where p < 0.05").
 *   Console: size of AREA, area (km²) of significant greening and browning; annual NDVI chart at the probe with a
 *   trend line; Sen slope, Kendall's tau and p at the probe; with USE_MY_TILE = true also annual NDVI for the tile mean.
 *
 * DATA:
 *   MODIS/061/MOD13A3 — MODIS Terra monthly vegetation indices, 1 km; 2001–2024 used (NDVI band).
 *   FAO/GAUL/2015/level1 — state/territory boundaries (vector, 2015).
 *
 * LINKS:
 *   Prac page: pracs/prac02-monitoring-vegetation-condition-trends-and-seasonality.md
 *   Assessment: Prac 02; AT1 (trend and significance map for your tile).
 *
 * KEY GEE IDEAS:
 *   - Building a new ImageCollection with ee.List.sequence(...).map() (one image per year).
 *   - Per-pixel statistics with collection reducers (ee.Reducer.sensSlope, sum).
 *   - Joins (ee.Join.saveAll) to pair every image with all later images.
 *   - reduceRegion with scale and maxPixels for area totals (pixelArea).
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
// The teaching example is the whole NT. With true, every map layer, area total, probe and the export use MY_TILE.
// The trend years (START–END below) include every focus year (MY_FOCUS_YEAR is between 2005 and 2024).

// ---------- 1 Study area ----------
// The study area (AREA), and the range of years to analyse.
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
var TEACHING_AREA = nt.geometry();   // teaching example: the whole Northern Territory
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: whole Northern Territory');
print('Focus year (MY_FOCUS_YEAR)', MY_FOCUS_YEAR);
// Size of AREA, for checking: greening + browning (section 4) can never be more than this.
print('Size of AREA (km²)', AREA.area(1000).divide(1e6));
Map.centerObject(AREA, USE_MY_TILE ? 11 : 5);
Map.addLayer(ee.FeatureCollection([ee.Feature(AREA)]).style({color: 'black', fillColor: '00000000', width: 2}),
  {}, 'AREA outline');
var START = 2001, END = 2024;   // first and last year of the trend (both included)

// ---------- 2 Data: annual mean NDVI ----------
// Average the 12 monthly MODIS images in each year, giving one NDVI image per year. Using annual values
// removes the strong wet–dry seasonal cycle, so what is left is the year-to-year change.
var modis = ee.ImageCollection('MODIS/061/MOD13A3').select('NDVI');
var annual = ee.ImageCollection.fromImages(ee.List.sequence(START, END).map(function(y) {
  y = ee.Number(y);
  // calendarRange(y, y, 'year') keeps images from year y; × 0.0001 converts stored integers to NDVI (−1 to 1).
  return modis.filter(ee.Filter.calendarRange(y, y, 'year')).mean().multiply(0.0001)
    // store the year, and a date (1 July) that the join and charts can use
    .rename('NDVI').set('year', y).set('system:time_start', ee.Date.fromYMD(y, 7, 1).millis());
}));
var n = END - START + 1;   // number of years (24). This is plain JavaScript, worked out in your browser.

// ---------- 3a Sen's slope (median of all pairwise slopes) ----------
// For every pair of years, slope = change in NDVI ÷ change in years. Sen's slope is the median of these,
// so a single unusual year (drought, big fire) has little effect — unlike an ordinary least-squares line.
var sens = annual.map(function(img) {
  // sensSlope needs two bands per image: first the x value (year), then the y value (NDVI).
  return ee.Image.constant(img.get('year')).float().rename('year').addBands(img);
}).reduce(ee.Reducer.sensSlope()).clip(AREA);   // bands: slope (NDVI/yr), offset

// ---------- 3b Mann–Kendall S ----------
// Mann–Kendall compares every year with every later year and adds up +1 (later is higher) or −1 (later is lower).
// A large positive S suggests an upward trend; large negative S a downward trend. Z and p then test significance.
// Join: for each annual image, save the list of all LATER images (time_start of this < time_start of the other).
var afterFilter = ee.Filter.lessThan({leftField: 'system:time_start', rightField: 'system:time_start'});
var joined = ee.ImageCollection(ee.Join.saveAll('after').apply({primary: annual, secondary: annual, condition: afterFilter}));
// sign(i, j): +1 if NDVI rose from year i to the later year j, −1 if it fell, 0 if it is unchanged (a tie).
// signum() returns exactly −1, 0 or +1, which is what Mann–Kendall counts. (Clamping the difference to −1…1 and
// converting to an integer would not work here: NDVI differences are fractions, so int() would turn them all into 0.)
var sign = function(i, j) {
  return ee.Image(j).subtract(i).signum().int();
};
var S = ee.ImageCollection(joined.map(function(current) {
  var afterCol = ee.ImageCollection.fromImages(current.get('after'));   // all years after the current one
  return afterCol.map(function(image) { return ee.Image(sign(current, image)).unmask(0); });   // masked pixels count as 0
}).flatten()).reduce('sum', 2).rename('S');   // add up all pairs per pixel; 2 = parallelScale (helps avoid memory errors)

// Variance of S when there are no tied values: n(n − 1)(2n + 5) / 18.
var varS = ee.Image.constant(n * (n - 1) * (2 * n + 5) / 18);
// Z score with a continuity correction (move S one step towards 0); Z = 0 when S = 0.
var Z = ee.Image(0).where(S.gt(0), S.subtract(1).divide(varS.sqrt()))
                   .where(S.lt(0), S.add(1).divide(varS.sqrt())).rename('Z');
// Two-sided p-value: p = 2 * (1 − Φ(|Z|)),  Φ(z) = 0.5 * (1 + erf(z/√2))
// which simplifies to p = 1 − erf(|Z|/√2). Small p = trend unlikely to be chance.
var p = ee.Image(1).subtract(Z.abs().divide(Math.SQRT2).erf()).rename('p').clip(AREA);
// Kendall's tau = S / (n(n−1)/2)
// tau runs from −1 (always decreasing) to +1 (always increasing).
var tau = S.divide(n * (n - 1) / 2).rename('tau').clip(AREA);

var ALPHA = 0.05;   // significance level: a conventional starting value — test others (e.g. 0.01)
var sigSlope = sens.select('slope').updateMask(p.lt(ALPHA));   // hide pixels whose trend is not significant

// ---------- 4 Analysis ----------
// Add up the area of pixels with a significant positive (greening) or negative (browning) trend.
var area = ee.Image.pixelArea().divide(1e6);   // pixelArea() gives m² per pixel; ÷ 1 000 000 → km²
var sigInc = area.updateMask(p.lt(ALPHA).and(sens.select('slope').gt(0)));
var sigDec = area.updateMask(p.lt(ALPHA).and(sens.select('slope').lt(0)));
// Positional arguments: reducer, geometry, scale (1000 m = MODIS pixel), crs, crsTransform, bestEffort, maxPixels.
// Both totals are summed over AREA (the NT, or your tile when USE_MY_TILE = true).
print('Area with significant greening (km²)', sigInc.reduceRegion(ee.Reducer.sum(), AREA, 1000, null, null, false, 1e11));
print('Area with significant browning (km²)', sigDec.reduceRegion(ee.Reducer.sum(), AREA, 1000, null, null, false, 1e11));

// Inspect one pixel: series + Sen line
// The probe is a Douglas–Daly pixel in the teaching example and the centre of your tile when USE_MY_TILE = true.
// To look at any other place, simply click on the map: the click handler below charts the pixel you click.
var probe = USE_MY_TILE ? MY_TILE.centroid(1) : ee.Geometry.Point([131.19, -13.83]);   // tile centre, or Douglas–Daly
// The red line on the chart is the chart's own least-squares trend line, drawn for reference — it is not Sen's slope.
print(ui.Chart.image.series(annual, probe, ee.Reducer.mean(), 1000, 'year')   // 'year' = x-axis property
  .setOptions({title: 'Annual NDVI at probe', trendlines: {0: {color: 'red'}}, pointSize: 4}));
// Reducer.first() simply reads the value of the pixel under the point.
print('Probe: Sen slope / tau / p', sens.select('slope').addBands(tau).addBands(p).reduceRegion(ee.Reducer.first(), probe, 1000));
// Click anywhere on the map: Map.onClick runs this function with the clicked longitude and latitude,
// and prints a new chart and the Sen slope / tau / p for that pixel in the Console.
Map.onClick(function(coords) {
  var pt = ee.Geometry.Point([coords.lon, coords.lat]);
  print(ui.Chart.image.series(annual, pt, ee.Reducer.mean(), 1000, 'year')
    .setOptions({title: 'Annual NDVI at ' + coords.lon.toFixed(3) + ', ' + coords.lat.toFixed(3),
                 trendlines: {0: {color: 'red'}}, pointSize: 4}));
  print('Clicked pixel: Sen slope / tau / p', sens.select('slope').addBands(tau).addBands(p).reduceRegion(ee.Reducer.first(), pt, 1000));
});
// Your tile only: annual NDVI averaged over the whole tile, so you can read the value for your focus year (MY_FOCUS_YEAR).
if (USE_MY_TILE) {
  print(ui.Chart.image.series(annual, AREA, ee.Reducer.mean(), 1000, 'year')
    .setOptions({title: 'Annual NDVI, mean of my tile', trendlines: {0: {color: 'red'}}, pointSize: 4}));
}

// ---------- 5 Visualise ----------
// Brown = browning (negative slope), white = no change, teal-green = greening (positive slope).
var slopeVis = {min: -0.006, max: 0.006, palette: ['#8c510a', '#d8b365', '#f6e8c3', '#f5f5f5', '#c7eae5', '#5ab4ac', '#01665e']};
Map.addLayer(sens.select('slope'), slopeVis, "Sen's slope (NDVI/yr), all pixels", false);
Map.addLayer(p, {min: 0, max: 0.1, palette: ['black', 'white']}, 'Mann–Kendall p-value', false);   // dark = small p
Map.addLayer(sigSlope, slopeVis, "Sen's slope where p < " + ALPHA);   // the name shows the ALPHA used (e.g. p < 0.05)

// ---------- 6 Export ----------
// Save slope, tau, p and Z as one 4-band GeoTIFF in Google Drive. Start it in the Tasks tab.
// crs EPSG:3577 = GDA94 / Australian Albers (equal-area); bounds() = the rectangle around AREA.
// Z is clipped to AREA here so all four bands cover the same area.
Export.image.toDrive({image: sens.select('slope').addBands([tau, p, Z.clip(AREA)]).float(),
  description: 'Prac02a_NDVI_trend_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: AREA.bounds(), scale: 1000, crs: 'EPSG:3577', maxPixels: 1e11});

// Q: Where is the NT greening or browning? Propose landscape processes (rainfall trend, woody thickening, clearing, fire).
// Q: Why use Sen's slope and Mann–Kendall rather than OLS regression for NDVI?
// Q: Even with no real trends, about 5% of pixels would test "significant" by chance at α = 0.05. Why is this a problem for a map of ~1.4 million pixels?
// EXT: Benjamini–Hochberg false-discovery-rate correction: ready to run in ENV506 challenge A at the end of this script.
// EXT: Autocorrelated series inflate significance. Implement pre-whitening (Yue–Pilon) or the modified MK test for one region.
// EXT: RESTREND (trend in NDVI residuals after removing rainfall): ready to run in ENV506 challenge B at the end of this script.

// #####################################################################################################################
// ##  ENV506 COHORT ONLY — CHALLENGE A: Benjamini–Hochberg false-discovery-rate (FDR) correction
// ##  ENV306 students: you do not need this block. Leave it commented out; it does not affect the rest of the script.
// #####################################################################################################################
// HOW TO RUN (ENV506): delete the line  /* ENV506-A START  and the line  ENV506-A END */  below, then click Run.
//   Nothing else needs editing to run it. It works on AREA from the RUN ON block: set USE_MY_TILE = true at the top
//   and it runs on your tile automatically. The EDIT line (BH_STEPS) is optional.
// USES: p (Mann–Kendall p-values), sens, ALPHA, area, slopeVis and AREA from the main script above.
// FOR YOUR ASSESSMENT (ENV506): map greening and browning that stays significant after the FDR correction, and report both areas (raw p < 0.05 and FDR).
// READING THE OUTPUT:
//   - "BH cut-off p-value" is the new significance threshold. It is always ≤ ALPHA; the more pixels tested, the
//     smaller it usually gets. A cut-off of 0 means no pixel survives the correction.
//   - Compare "pixels significant at raw p < ALPHA" with "after BH": the difference is roughly the number of
//     trends you would otherwise report that could be chance.
//   - Map layer "ENV506-A: Sen's slope, significant after BH" — compare it with "Sen's slope where p < ALPHA" (e.g. p < 0.05).
/* ENV506-A START
// Benjamini–Hochberg (1995): rank the m p-values; the cut-off is the largest p(i) with p(i) ≤ (i / m) × ALPHA.
// Sorting a million pixels is slow, so we use a fine histogram of p between 0 and ALPHA instead:
// for each bin end t, k(t) = number of pixels with p < t, and t passes if t ≤ (k(t) / m) × ALPHA.
var BH_REGION = AREA;            // the NT, or your tile when USE_MY_TILE = true (the correction is applied within it)
var BH_STEPS = 2000;             // EDIT (optional): histogram bins between 0 and ALPHA (finer = more exact cut-off)
var bhM = ee.Number(p.reduceRegion({reducer: ee.Reducer.count(), geometry: BH_REGION, scale: 1000,
  maxPixels: 1e11}).get('p'));   // m = number of pixels tested
var bhHist = ee.Array(p.reduceRegion({reducer: ee.Reducer.fixedHistogram(0, ALPHA, BH_STEPS),
  geometry: BH_REGION, scale: 1000, maxPixels: 1e11}).get('p'));   // rows: [bin start, count]
var bhEnds = bhHist.slice(1, 0, 1).project([0]).add(ALPHA / BH_STEPS);   // upper edge t of each bin
var bhK = bhHist.slice(1, 1, 2).project([0]).accum(0);                    // k(t): cumulative count of p < t
var bhPass = bhEnds.lte(bhK.divide(bhM).multiply(ALPHA));                // 1 where t ≤ (k(t) / m) × ALPHA
var bhCut = ee.Number(bhEnds.multiply(bhPass).reduce(ee.Reducer.max(), [0]).get([0]));   // largest passing t (0 if none)
var bhSig = p.lte(bhCut).and(p.lt(ALPHA));   // significant after FDR correction
print('ENV506-A: pixels tested (m)', bhM);
print('ENV506-A: BH cut-off p-value (compare with ALPHA = ' + ALPHA + ')', bhCut);
print('ENV506-A: pixels significant at raw p < ALPHA', p.lt(ALPHA).reduceRegion({reducer: ee.Reducer.sum(), geometry: BH_REGION, scale: 1000, maxPixels: 1e11}).get('p'));
print('ENV506-A: pixels significant after BH', bhSig.reduceRegion({reducer: ee.Reducer.sum(), geometry: BH_REGION, scale: 1000, maxPixels: 1e11}).get('p'));
var bhGreen = area.updateMask(bhSig.and(sens.select('slope').gt(0)));
var bhBrown = area.updateMask(bhSig.and(sens.select('slope').lt(0)));
print('ENV506-A: significant greening after BH (km²)', bhGreen.reduceRegion({reducer: ee.Reducer.sum(), geometry: BH_REGION, scale: 1000, maxPixels: 1e11}).get('area'));
print('ENV506-A: significant browning after BH (km²)', bhBrown.reduceRegion({reducer: ee.Reducer.sum(), geometry: BH_REGION, scale: 1000, maxPixels: 1e11}).get('area'));
Map.addLayer(sens.select('slope').updateMask(bhSig).clip(BH_REGION), slopeVis, "ENV506-A: Sen's slope, significant after BH");
ENV506-A END */
// ##################################### end of ENV506 challenge A #################################################

// #####################################################################################################################
// ##  ENV506 COHORT ONLY — CHALLENGE B: RESTREND — trend in NDVI residuals after removing rainfall
// ##  ENV306 students: you do not need this block. Leave it commented out; it does not affect the rest of the script.
// #####################################################################################################################
// HOW TO RUN (ENV506): delete the line  /* ENV506-B START  and the line  ENV506-B END */  below, then click Run.
//   Nothing else needs editing to run it. It works on AREA from the RUN ON block: set USE_MY_TILE = true at the top
//   and it runs on your tile automatically. The EDIT line (RAIN_START_MONTH) is optional.
// USES: annual (annual NDVI), START, END, n, ALPHA, area, slopeVis, sens, probe and AREA from the main script; CHIRPS rainfall.
// FOR YOUR ASSESSMENT (ENV506): compare the NDVI trend map with the RESTREND map for your tile: where NDVI trends disappear, rainfall explains them;
//   where RESTREND stays negative, something other than rainfall (clearing, fire, grazing) is reducing vegetation.
// READING THE OUTPUT:
//   - Layer "ENV506-B: NDVI–rainfall correlation (r)": high r = vegetation tracks rainfall closely. RESTREND is only
//     meaningful where this relationship is positive and significant (Wessels et al., 2007), so the trend layer is masked to those pixels.
//   - Layer "ENV506-B: RESTREND slope (p < ALPHA)": brown = vegetation declining more than rainfall predicts.
//   - Console: areas of significant positive/negative residual trend, to set beside the NDVI greening/browning areas.
//   - Chart: actual NDVI, NDVI predicted from rainfall, and the residuals at the probe point.
/* ENV506-B START
// RESTREND (Evans & Geerken, 2004; Wessels et al., 2007): fit NDVI = offset + scale × rainfall in every pixel over all
// years, take the residuals (NDVI − predicted), and test the residuals for a trend with Sen's slope and Mann–Kendall.
var RAIN_START_MONTH = 10;   // EDIT (optional): rainfall window = 12 months starting 1 Oct of the previous year (the wet season
                             //       that feeds this year's growth). Justify your window in your report.
var chirpsR = ee.ImageCollection('UCSB-CHG/CHIRPS/PENTAD').select('precipitation');
var rsPairs = annual.map(function(img) {
  var y = ee.Number(img.get('year'));
  var s = ee.Date.fromYMD(y.subtract(1), RAIN_START_MONTH, 1);
  var rain = chirpsR.filterDate(s, s.advance(12, 'month')).sum().rename('rain');   // 12-month rainfall (mm)
  return rain.addBands(img.select('NDVI')).copyProperties(img, ['year', 'system:time_start']);
});
// linearFit expects two bands, x then y: it returns 'scale' (NDVI per mm) and 'offset'.
var rsFit = rsPairs.select(['rain', 'NDVI']).reduce(ee.Reducer.linearFit());
var rsCor = rsPairs.select(['rain', 'NDVI']).reduce(ee.Reducer.pearsonsCorrelation());   // bands: correlation, p-value
var rsResid = rsPairs.map(function(img) {
  var pred = rsFit.select('offset').add(rsFit.select('scale').multiply(img.select('rain')));
  return img.select('NDVI').subtract(pred).rename('resid').copyProperties(img, ['year', 'system:time_start']);
});
// Sen's slope of the residuals (NDVI per year)
var rsSens = rsResid.map(function(img) {
  return ee.Image.constant(img.get('year')).float().rename('year').addBands(img);
}).reduce(ee.Reducer.sensSlope()).select('slope').clip(AREA);
// Mann–Kendall p-value of the residuals (same method as section 3b)
function mkP(col) {
  var later = ee.Filter.lessThan({leftField: 'system:time_start', rightField: 'system:time_start'});
  var j = ee.ImageCollection(ee.Join.saveAll('after').apply({primary: col, secondary: col, condition: later}));
  var s = ee.ImageCollection(j.map(function(cur) {
    return ee.ImageCollection.fromImages(cur.get('after')).map(function(img) {
      return ee.Image(img).subtract(cur).signum().int().unmask(0);
    });
  }).flatten()).reduce('sum', 2).rename('S');
  var v = ee.Image.constant(n * (n - 1) * (2 * n + 5) / 18);
  var z = ee.Image(0).where(s.gt(0), s.subtract(1).divide(v.sqrt())).where(s.lt(0), s.add(1).divide(v.sqrt()));
  return ee.Image(1).subtract(z.abs().divide(Math.SQRT2).erf()).rename('p');
}
var rsP = mkP(rsResid).clip(AREA);
// Use RESTREND only where NDVI responds positively and significantly to rainfall
var rsValid = rsCor.select('correlation').gt(0).and(rsCor.select('p-value').lt(ALPHA));
var rsSig = rsP.lt(ALPHA).and(rsValid);
Map.addLayer(rsCor.select('correlation').clip(AREA), {min: -0.2, max: 0.9, palette: ['#f7f7f7', '#9ecae1', '#08519c']}, 'ENV506-B: NDVI–rainfall correlation (r)', false);
Map.addLayer(rsSens.updateMask(rsSig), slopeVis, 'ENV506-B: RESTREND slope (p < ALPHA)');
var rsRegion = AREA;   // the NT, or your tile when USE_MY_TILE = true
print('ENV506-B: area where RESTREND is valid (km²)', area.updateMask(rsValid).reduceRegion({reducer: ee.Reducer.sum(), geometry: rsRegion, scale: 1000, maxPixels: 1e11}).get('area'));
print('ENV506-B: significant positive residual trend (km²)', area.updateMask(rsSig.and(rsSens.gt(0))).reduceRegion({reducer: ee.Reducer.sum(), geometry: rsRegion, scale: 1000, maxPixels: 1e11}).get('area'));
print('ENV506-B: significant negative residual trend (km²)', area.updateMask(rsSig.and(rsSens.lt(0))).reduceRegion({reducer: ee.Reducer.sum(), geometry: rsRegion, scale: 1000, maxPixels: 1e11}).get('area'));
// Chart at the probe point: actual NDVI, NDVI predicted from rainfall, and residuals
var rsChartCol = rsPairs.map(function(img) {
  var pred = rsFit.select('offset').add(rsFit.select('scale').multiply(img.select('rain'))).rename('NDVI_predicted');
  return img.select('NDVI').addBands(pred).addBands(img.select('NDVI').subtract(pred).rename('residual'))
    .copyProperties(img, ['year', 'system:time_start']);
});
print(ui.Chart.image.series(rsChartCol, probe, ee.Reducer.mean(), 1000, 'year')
  .setOptions({title: 'ENV506-B: NDVI, NDVI predicted from rainfall, and residual at the probe', pointSize: 4}));
ENV506-B END */
// ##################################### end of ENV506 challenge B #################################################
