/**** Prac 07a — Burned area and severity with dNBR (Arnhem Land / Kakadu, NT)
 * Data: Sentinel-2 SR (NBR from B8A and B12, 20 m), MODIS MCD64A1 for burn dates.
 * Approach: pre-fire (early dry season) vs post-fire (late dry season) composites for one year.
 * Section 4b compares the NT season-based severity convention (EDS = low, LDS = high; Russell-Smith & Edwards 2006)
 * with the Key & Benson (2006) dNBR classes, using event-matched pre/post windows for each season.
 *
 * WHAT THIS SCRIPT DOES:
 *   Maps where fire burned and how severe it was across eastern Kakadu / western Arnhem Land (or your tile) in one year.
 *   It compares Sentinel-2 NBR before and after the fire season (dNBR), classes the result with the
 *   Key & Benson thresholds, and uses MODIS burn dates to split fires into early and late dry season.
 *   Section 4b then tests the NT rule of thumb "EDS fires are low severity, LDS fires are high severity".
 *
 * NT FIRE SEASONS (used throughout):
 *   EDS = early dry season, fires before 1 August. Fuels are still partly green and nights are cool and humid,
 *         so fires are usually patchy and mild. Savanna burning programs light EDS fires on purpose.
 *   LDS = late dry season, fires from 1 August. Grass is fully cured and weather is hot, dry and windy,
 *         so fires are usually larger, hotter and more damaging. 1 August = day of year (DOY) 213 in a non-leap year
 *         (in a leap year such as 2020, DOY 213 is 31 July; the scripts ignore this one-day shift).
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER in MY ALLOCATION. USE_MY_TILE (RUN ON section): false = teaching example
 *       (TEACHING_AREA, TEACHING_YEAR); true = your tile, with YEAR = the last year of your fire window (≤ 2020).
 *       Optionally edit the PRE/POST windows (section 1) and SEVERE_T (section 4b).
 *       Section 4b runs several 20 m reductions: it is slow over the large teaching box and quicker on your tile.
 *   (3) Click Run.
 *   (4) Read the Console (right panel) for scene counts, area tables, agreement and kappa; turn layers on/off
 *       in the Map's Layers list; start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   - Map: pre- and post-fire Sentinel-2 SWIR false colour, dNBR, Key & Benson severity (with a legend),
 *     MODIS early vs late fires, and (section 4b) event-matched Key & Benson classes and the EDS/LDS fires tested.
 *   - Console: number of pre/post scenes (and per 4b window), area (ha) per severity class, mean dNBR by season,
 *     a season × Key & Benson area table, a 2 × 2 agreement table, proportion agreement and Cohen's kappa.
 *
 * DATA:
 *   - Sentinel-2 surface reflectance, COPERNICUS/S2_SR_HARMONIZED, 20 m used (B8A, B12), windows within YEAR.
 *   - Cloud Score+, GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED, 10 m, matched to each Sentinel-2 image.
 *   - MODIS burned area, MODIS/061/MCD64A1, 500 m, monthly, band BurnDate (day of year), Jan–Dec of YEAR.
 *
 * LINKS: pracs/prac07-fire-regime-burn-severity-frequency-and-seasonality.md (course repository).
 *   Feeds Prac 07 and AT4 (the fire option, and fire as a disturbance driver).
 *
 * KEY GEE IDEAS:
 *   - filterDate/filterBounds + map() to build cloud-masked collections; median() composites.
 *   - Building classes with ee.Image(0).where(...) and masking with updateMask/selfMask/blend.
 *   - Grouped reducers in reduceRegion (area per class) — and why scale (20 m vs 500 m) matters.
 *   - Server-side numbers (ee.Number) for agreement statistics; ui.Panel for a map legend; Export.image.toDrive.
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
var TEACHING_AREA = ee.Geometry.Rectangle([132.70, -13.00, 133.60, -12.30]);   // eastern Kakadu / western Arnhem Land
var TEACHING_YEAR = 2023;   // EDIT (teaching example only): fire year to analyse
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
// Your tile: YEAR = the last year of your fire window (MY_FIRE_START to MY_FIRE_START + 9), capped at 2020.
// The window ends in 2019 or 2020, so YEAR is 2019 or 2020. Always check the scene counts printed below.
var YEAR = USE_MY_TILE ? Math.min(MY_FIRE_START + 9, 2020) : TEACHING_YEAR;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: eastern Kakadu / western Arnhem Land', 'fire year', YEAR);

// ---------- 1 Study area & parameters ----------
// One area (AREA), one year (YEAR), and two date windows: PRE (start of the dry season) and POST (end of the dry season).
var PRE = [YEAR + '-05-01', YEAR + '-06-16'];   // 1 May – 15 Jun (end date exclusive): after the wet, before most fires
var POST = [YEAR + '-10-15', YEAR + '-11-21'];  // 15 Oct – 20 Nov (end date exclusive): before the first wet-season green-up
Map.centerObject(AREA, USE_MY_TILE ? 12 : 9);
Map.addLayer(ee.Image().paint(AREA, 0, 2), {palette: 'black'}, 'Study area outline');   // outline only (width 2 px)

// ---------- 2 Data ----------
// s2(start, end) returns cloud-masked Sentinel-2 images for a date window, each with an extra NBR band.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
function s2(start, end) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA).filterDate(start, end)
    .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band to each S2 image
    .map(function(img) {
      // cs_cdf: 0 = cloudy, 1 = clear; keep ≥ 0.6 (a starting value — test others). ÷ 10000 → reflectance 0–1.
      var r = img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000);
      // NBR = (NIR − SWIR2) / (NIR + SWIR2). B8A = narrow NIR (20 m), B12 = SWIR2 (20 m), so both share a pixel size.
      return r.addBands(r.normalizedDifference(['B8A', 'B12']).rename('NBR'));
    });
}
var preCol = s2(PRE[0], PRE[1]);
var postCol = s2(POST[0], POST[1]);
print('Pre / post scenes', preCol.size(), postCol.size());   // check there are enough images in each window
print('Pre / post check', ee.Algorithms.If(preCol.size().min(postCol.size()).gt(0),
  'both windows have Sentinel-2 scenes: OK',
  'WARNING: PRE or POST has 0 Sentinel-2 scenes, so dNBR cannot be computed for this YEAR and AREA (layers will show errors).'));
// Median composites are robust to residual cloud and smoke.
var pre = preCol.median().clip(AREA);
var post = postCol.median().clip(AREA);
// EXT: try a "most burnt" post-fire mosaic: postCol.map(function(i){return i.addBands(i.select('NBR').multiply(-1).rename('negNBR'));}).qualityMosaic('negNBR')

// ---------- 3 Processing ----------
// dNBR = NBR before − NBR after. Fire removes green leaves (NIR falls) and leaves dry, charred ground
// (SWIR2 rises), so NBR drops and dNBR is positive. Larger dNBR = more severe change. Unitless.
var dNBR = pre.select('NBR').subtract(post.select('NBR')).rename('dNBR');
// RdNBR (Miller & Thode 2007) — relative, less dependent on pre-fire cover
// Divides by √|pre-fire NBR|; max(0.001) stops division by zero where pre-fire NBR ≈ 0.
var RdNBR = dNBR.divide(pre.select('NBR').abs().sqrt().max(0.001)).rename('RdNBR');

// USGS FIREMON thresholds (Key & Benson 2006), developed in temperate forests.
// keyBenson(d) turns any dNBR image into classes 1–7 (see sevNames below). Each .where() overwrites
// pixels that fall in that dNBR range. updateMask keeps the input's no-data areas as no-data.
function keyBenson(d) {
  return ee.Image(0)
    .where(d.lt(-0.25), 1)
    .where(d.gte(-0.25).and(d.lt(-0.1)), 2)
    .where(d.gte(-0.1).and(d.lt(0.1)), 3)
    .where(d.gte(0.1).and(d.lt(0.27)), 4)
    .where(d.gte(0.27).and(d.lt(0.44)), 5)
    .where(d.gte(0.44).and(d.lt(0.66)), 6)
    .where(d.gte(0.66), 7)
    .updateMask(d.mask()).rename('severity');
}
// The same classes written out in full for the whole-season dNBR (identical thresholds to keyBenson()).
var sev = ee.Image(0)
  .where(dNBR.lt(-0.25), 1)
  .where(dNBR.gte(-0.25).and(dNBR.lt(-0.1)), 2)
  .where(dNBR.gte(-0.1).and(dNBR.lt(0.1)), 3)
  .where(dNBR.gte(0.1).and(dNBR.lt(0.27)), 4)
  .where(dNBR.gte(0.27).and(dNBR.lt(0.44)), 5)
  .where(dNBR.gte(0.44).and(dNBR.lt(0.66)), 6)
  .where(dNBR.gte(0.66), 7)
  .updateMask(dNBR.mask()).clip(AREA).rename('severity');
// Class names and colours, in order 1–7 (used for the legend and the 4b table).
var sevNames = ['Enhanced regrowth, high', 'Enhanced regrowth, low', 'Unburned', 'Low severity',
                'Moderate-low', 'Moderate-high', 'High severity'];
var sevPal = ['#7a8737', '#acbe4d', '#0ae042', '#fff70b', '#ffaf38', '#ff641b', '#a41fd6'];

// ---------- 4 Analysis ----------
// How much area falls in each severity class, and does severity differ between early and late fires?
var areaHa = ee.Image.pixelArea().divide(1e4);   // pixel area in m² ÷ 10 000 = hectares
// Grouped reducer: sum band 0 (ha) for each value of band 1 (severity class). scale 20 = S2 NBR pixel size;
// maxPixels lifts the pixel limit; tileScale 4 splits the job into smaller tiles to avoid memory errors.
var sevArea = areaHa.addBands(sev).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}),
  geometry: AREA, scale: 20, maxPixels: 1e11, tileScale: 4});
print('Area (ha) by severity class 1–7', sevArea);

// MODIS burn date for the same year: early (Jan–Jul) vs late (Aug–Dec) dry season
// BurnDate = day of year (1–366) the 500 m pixel burned; 0 = not burned. max() keeps the LAST burn date of the year.
var burnDate = ee.ImageCollection('MODIS/061/MCD64A1').filterDate(YEAR + '-01-01', (YEAR + 1) + '-01-01')
  .select('BurnDate').max().clip(AREA);
// Season classes: 1 = EDS (burned before 1 August), 2 = LDS (burned from 1 August). selfMask hides unburnt (0) pixels.
var season = ee.Image(0).where(burnDate.gt(0).and(burnDate.lt(213)), 1)  // DOY 213 ≈ 1 Aug
  .where(burnDate.gte(213), 2).selfMask();

// Compare dNBR with burn timing — early fires may have partially recovered by November
// Mean dNBR per season. scale 500 = MODIS pixel size, so dNBR is averaged to match the burn-date grid.
var dnbrBySeason = dNBR.addBands(season).reduceRegion({
  reducer: ee.Reducer.mean().group({groupField: 1, groupName: 'season'}),
  geometry: AREA, scale: 500, maxPixels: 1e10});
print('Mean dNBR: season 1 = early dry, 2 = late dry', dnbrBySeason);
// Q: With ONE pre (May–Jun) and ONE post (Oct–Nov) image, why is this comparison biased against EDS fires?
//    (Hint: some EDS fires burn before or during the PRE window; others re-green or lose their ash before November.)

// ---------- 4b NT season-based severity vs Key & Benson dNBR classes (event-matched) ----------
// NT convention: EDS fires (before 1 Aug) are treated as low severity, LDS fires (from 1 Aug) as high severity.
// That is a PROXY for expected intensity (fuel curing, fire weather). Key & Benson classes measure the spectral
// EFFECT of the fire. Comparing them tests the convention: are LDS fires really more severe on the ground?
// Each season gets its own pre/post windows so both are measured soon after they burn.
// WHY EVENT-MATCHED WINDOWS: with the single PRE/POST pair above, an EDS fire in May may already be burnt in the
// PRE image (so dNBR misses it), and by November its ash has blown away and grass has re-sprouted (so dNBR is small).
// That would make EDS fires look mild even if they were not. Giving each season a "just before" and "just after"
// window measures every fire at a similar time since burning, so the EDS vs LDS comparison is fair.
// min() over the year keeps the FIRST burn date (DOY); the map() first masks 0 (unburnt) so it is not the minimum.
var firstBurn = ee.ImageCollection('MODIS/061/MCD64A1').filterDate(YEAR + '-01-01', (YEAR + 1) + '-01-01')
  .select('BurnDate').map(function(i) { return i.updateMask(i.gt(0)); }).min().clip(AREA);   // first burn of the year (DOY)
// Window pairs. EDS: pre 1 Apr–10 May, post 15–31 Jul. LDS: pre July, post = the main POST window (15 Oct–20 Nov).
var W = {EDS_PRE: [YEAR + '-04-01', YEAR + '-05-11'], EDS_POST: [YEAR + '-07-15', YEAR + '-08-01'],   // end dates exclusive
         LDS_PRE: [YEAR + '-07-01', YEAR + '-08-01'], LDS_POST: POST};
// nbrMedian(w): median NBR for one window. If the window has no Sentinel-2 scenes it returns a fully masked image
// (instead of an error), so the 4b statistics below come out as "not computed" rather than stopping the script.
function nbrMedian(w) {
  var col = s2(w[0], w[1]).select('NBR');
  return ee.Image(ee.Algorithms.If(col.size().gt(0), col.median(), ee.Image.constant(0).rename('NBR').selfMask()));
}
// Check: each window needs at least one scene. The EDS post-fire window (15–31 July) is short and can be empty or cloudy.
print('4b: Sentinel-2 scenes per window', ee.Dictionary({
  EDS_PRE: s2(W.EDS_PRE[0], W.EDS_PRE[1]).size(), EDS_POST: s2(W.EDS_POST[0], W.EDS_POST[1]).size(),
  LDS_PRE: s2(W.LDS_PRE[0], W.LDS_PRE[1]).size(), LDS_POST: s2(W.LDS_POST[0], W.LDS_POST[1]).size()}));
// Only fires that burned BETWEEN their windows are tested: EDS DOY 131–195 (11 May–14 Jul); LDS DOY 213–288 (1 Aug–15 Oct)
var isEDS = firstBurn.gte(131).and(firstBurn.lte(195));
var isLDS = firstBurn.gte(213).and(firstBurn.lte(288));
// EDS dNBR (from EDS windows) inside EDS fires, blended with LDS dNBR (from LDS windows) inside LDS fires → one image.
var dNBR_event = ee.Image(nbrMedian(W.EDS_PRE).subtract(nbrMedian(W.EDS_POST))).updateMask(isEDS)
  .blend(nbrMedian(W.LDS_PRE).subtract(nbrMedian(W.LDS_POST)).updateMask(isLDS)).rename('dNBR_event').clip(AREA);
var kbEvent = keyBenson(dNBR_event);   // Key & Benson classes 1–7 for the event-matched dNBR
var seasonCls = ee.Image(0).where(isEDS, 1).where(isLDS, 2).selfMask().rename('season');   // 1 = EDS ("low"), 2 = LDS ("high")

// Cross-tabulation: area (ha) of each Key & Benson class within EDS and LDS fires
// Trick: code = season × 10 + class (e.g. 25 = LDS fire in class 5), so one grouped reducer gives every table cell.
var ct = areaHa.addBands(seasonCls.multiply(10).add(kbEvent).rename('code')).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'code'}),
  geometry: AREA, scale: 20, maxPixels: 1e11, tileScale: 8});
var ctFc = ee.FeatureCollection(ee.List(ct.get('groups')).map(function(d) { return ee.Feature(null, d); }));
// cell(code): area for one code, or 0 if that combination never occurs (ee.Algorithms.If is a server-side "if").
function cell(code) {
  var m = ctFc.filter(ee.Filter.eq('code', code));
  return ee.Number(ee.Algorithms.If(m.size().gt(0), m.first().get('sum'), 0));
}
// Build a 2-row table (EDS, LDS) with one column per burnt class 3–7, plus classes 1–2 lumped as regrowth/noise.
var table4b = ee.FeatureCollection([1, 2].map(function(sc) {
  var props = {season: sc === 1 ? 'EDS (NT: low)' : 'LDS (NT: high)'};
  [3, 4, 5, 6, 7].forEach(function(k) { props['KB' + k + '_' + sevNames[k - 1].replace(/[^A-Za-z]/g, '')] = cell(sc * 10 + k).round(); });
  props.regrowth_or_noise = cell(sc * 10 + 1).add(cell(sc * 10 + 2)).round();
  return ee.Feature(null, props);
}));
print('4b: Area (ha) by Key & Benson class within EDS and LDS fires', table4b);

// Binary agreement: NT "high" = LDS; Key & Benson "high" = moderate-high or high (dNBR ≥ SEVERE_T)
var SEVERE_T = 0.44;   // try 0.27 (moderate-low and above) and 0.66 (high only)
var sevBin = dNBR_event.gte(SEVERE_T);   // 1 = "severe" by Key & Benson
var lds = seasonCls.eq(2);               // 1 = LDS ("high" by the NT convention), 0 = EDS
// n(mask): total hectares where mask = 1. 'area' is the band name of ee.Image.pixelArea().
var n = function(maskImg) {
  return ee.Number(areaHa.updateMask(maskImg).reduceRegion({reducer: ee.Reducer.sum(), geometry: AREA, scale: 20,
    maxPixels: 1e11, tileScale: 8}).get('area'));
};
var NOT_COMPUTED = 'not computed (null): no tested EDS/LDS fire area. Check "4b: Sentinel-2 scenes per window" and the 2 × 2 table.';
// The four cells of the 2 × 2 table (ha): a = LDS & severe, b = LDS & not, c = EDS & severe, d = EDS & not.
var a = n(lds.and(sevBin)), b = n(lds.and(sevBin.not())), c = n(lds.not().and(sevBin)), d = n(lds.not().and(sevBin.not()));
var N = a.add(b).add(c).add(d);
// po = observed agreement: share of area where both systems say the same thing.
// pe = agreement expected by chance from the row and column totals; kappa = (po − pe) / (1 − pe).
// GUARD: if a denominator is 0 (no tested fire area, e.g. an empty 4b window) the value is null and the
// NOT_COMPUTED message is printed instead, so nothing is divided by zero.
var poRaw = a.add(d).divide(N);
var peRaw = a.add(b).multiply(a.add(c)).add(c.add(d).multiply(b.add(d))).divide(N.pow(2));
var kappaOk = N.gt(0).and(peRaw.neq(1));
var po = ee.Algorithms.If(N.gt(0), poRaw, null);
var kappa = ee.Algorithms.If(kappaOk, poRaw.subtract(peRaw).divide(ee.Number(1).subtract(peRaw)), null);
print('4b: 2 × 2 (ha) [LDS&severe, LDS&not, EDS&severe, EDS&not]', [a, b, c, d]);
print('4b: Agreement (proportion) and Cohen\'s kappa',
  ee.Algorithms.If(N.gt(0), po, NOT_COMPUTED), ee.Algorithms.If(kappaOk, kappa, NOT_COMPUTED));
print('4b: Share of EDS area that Key & Benson calls severe; share of LDS area that it calls severe',
  ee.Algorithms.If(c.add(d).gt(0), c.divide(c.add(d)), NOT_COMPUTED),
  ee.Algorithms.If(a.add(b).gt(0), a.divide(a.add(b)), NOT_COMPUTED));
Map.addLayer(kbEvent, {min: 1, max: 7, palette: ['#7a8737', '#acbe4d', '#0ae042', '#fff70b', '#ffaf38', '#ff641b', '#a41fd6']},
  '4b: Key & Benson class, event-matched windows', false);
Map.addLayer(seasonCls, {min: 1, max: 2, palette: ['#4daf4a', '#e41a1c']}, '4b: Tested fires: EDS (green) / LDS (red)', false);
// Q: Do the two systems agree? Which cell of the 2 × 2 table is largest after the diagonal, and what does it mean ecologically?
// Q: List three reasons they can disagree (surface vs crown fire, fuel load and time since fire, MODIS 500 m vs S2 20 m,
//    timing of the post image, US-forest thresholds, patchiness within an EDS fire).
// EXT: Repeat 4b for three years (wet and dry) and for SEVERE_T = 0.27, 0.44, 0.66; report kappa with a bootstrap CI.
// EXT: Replace dNBR with the pre–post difference in SWIR (S2 B11, ≈1.6 µm), which Edwards et al. (2013) found best in NT savanna,
//      and compare its agreement with the season classes.

// ---------- 5 Visualise ----------
// SWIR false colour (R = B12 SWIR2, G = B8A NIR, B = B4 red): healthy vegetation looks green,
// fresh burn scars look dark red to black. Reflectance 0–0.4 is stretched to full brightness.
var swir = {bands: ['B12', 'B8A', 'B4'], min: 0, max: 0.4};
Map.addLayer(pre, swir, 'Pre-fire S2 (SWIR false colour)');
Map.addLayer(post, swir, 'Post-fire S2 (SWIR false colour)');
Map.addLayer(dNBR, {min: -0.3, max: 0.7, palette: ['green', 'white', 'yellow', 'orange', 'red', 'purple']}, 'dNBR');
Map.addLayer(sev, {min: 1, max: 7, palette: sevPal}, 'Severity (Key & Benson)');
Map.addLayer(season, {min: 1, max: 2, palette: ['#4daf4a', '#e41a1c']}, 'MODIS: early (green) vs late (red) fire', false);

// Legend: one row per severity class (coloured box + name), placed in the bottom-left of the map.
var legend = ui.Panel({style: {position: 'bottom-left'}});
sevNames.forEach(function(n, i) {
  legend.add(ui.Panel([ui.Label('', {backgroundColor: sevPal[i], padding: '8px', margin: '2px'}),
    ui.Label(n, {margin: '4px'})], ui.Panel.Layout.Flow('horizontal')));
});
Map.add(legend);

// ---------- 6 Export ----------
// 3-band GeoTIFF (dNBR, RdNBR, severity) to Google Drive; start it in the Tasks tab. .float() gives all bands one type.
// scale 20 = S2 NBR pixel size; crs EPSG:3577 = GDA94 / Australian Albers (equal-area, metres, valid for the whole NT,
// so it suits both the Kakadu example and Daly tiles); maxPixels lifts the default pixel limit.
// The task name ends in 'example' or 'mytile' so the two runs do not overwrite each other.
Export.image.toDrive({image: dNBR.addBands(RdNBR).addBands(sev).float(),
  description: 'Prac07a_dNBR_' + YEAR + '_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: AREA, scale: 20, crs: 'EPSG:3577', maxPixels: 1e11});

// Q: Describe the spatial pattern of severity. Where are the high-severity patches (plateau, lowlands, riparian)?
// Q: Why use SWIR (B12) in NBR? What happens physically to NIR and SWIR after fire?
// Q: Why must post-fire imagery be acquired before the first wet-season storms?
// EXT: The Key & Benson thresholds were calibrated on US conifer forests (Composite Burn Index plots). Argue whether they apply to
//      NT grassy savanna, and propose a local calibration (e.g. leaf-scorch-height field plots, as in Russell-Smith & Edwards 2006).
// EXT: Compare dNBR and RdNBR across areas of different pre-fire cover. Which is better for savanna, and why?
// EXT: Build a per-fire workflow: pre = image just before the MODIS BurnDate, post = first clear image after it.
