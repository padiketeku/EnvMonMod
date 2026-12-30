/**** Prac 08b — Lidar: canopy height and biomass from GEDI, and optical–SAR–lidar fusion (NT savanna)
 * GEDI = full-waveform spaceborne lidar on the ISS (2019–2023, resumed 2024), ~25 m footprints, 51.6°N–51.6°S.
 * Part A: explore GEDI L2A canopy height (rh98) and L4A biomass footprints along the NT rainfall gradient.
 * Part B: wall-to-wall canopy height — train Random Forest regression on GEDI footprints with
 *         Sentinel-2 (optical) + Sentinel-1 (C-band SAR) + ALOS PALSAR-2 (L-band SAR) predictors.
 * Run entirely in the GEE Code Editor.
 * Units: SAR statistics in linear σ⁰/γ⁰; dB for display only (see the SAR units convention below).
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how tall is the NT savanna canopy, how does it change with rainfall, and which satellites best map it?
 *   GEDI lidar measures height only at scattered footprints. The script trains a Random Forest on those footprints
 *   using optical, radar and terrain layers, compares sensor combinations, and predicts a continuous height map.
 *   Teaching example: the Adelaide River (west) and Mary River (east) floodplains and their surrounding woodland.
 *   Floodplains carry much low vegetation (grass, sedge, wetland) as well as trees, so many footprints are short;
 *   keep this in mind when you judge the height model. With USE_MY_TILE = true it runs on your own 20 km Daly tile.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository and set STUDENT_NUMBER in the MY ALLOCATION block.
 *   (2) The only other EDIT line is USE_MY_TILE (section RUN ON): false = teaching example, true = your tile.
 *       You may also move the transect sites (Part A) and change the block size BLOCK_M (section 3, optional).
 *   (3) Click Run. The script stops at the first mute marker (see BLOCK MUTES below), so on the first Run you see
 *       only the study area and the GEDI layers. Delete one "/*" marker at a time and click Run again to add
 *       the next section. The model comparison can take a minute or two.
 *   (4) Read the Console, turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE (each item appears only once the mute marker above its section has been deleted):
 *   Map: AREA outline; GEDI L4B 1 km biomass (off); GEDI rh98 height footprints; GEDI L4A biomass footprints (off);
 *   PALSAR-2 and Sentinel-1 false colour (dB, off); hold-out residuals (off); predicted canopy height (B).
 *   Console: rh98 median, p90 and footprint count per transect site, with a column chart; train/test sizes (blocks);
 *   RMSE (m) and R² for optical only, C-band SAR only, L-band SAR only, SAR (C + L), and optical + SAR + terrain
 *   (all on a 5 km spatial-block split), then optical + SAR + terrain on a random split for comparison;
 *   observed vs predicted scatter plot; residual histogram; GEDI rh98 by WorldCover class in AREA (section 6).
 *
 * DATA:
 *   - FAO/GAUL/2015/level1 — state boundaries (NT outline).
 *   - LARSE/GEDI/GEDI02_A_002_MONTHLY — GEDI L2A canopy height (rh98, m), ~25 m footprints, Apr 2019–Mar 2023 used.
 *   - LARSE/GEDI/GEDI04_A_002_MONTHLY — GEDI L4A aboveground biomass density (agbd, Mg/ha), ~25 m footprints, same period.
 *   - LARSE/GEDI/GEDI04_B_002 — GEDI L4B gridded mean biomass (MU, Mg/ha), 1 km, mission-period mean.
 *   - COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m, May–Sep 2021.
 *   - GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ clear-sky score (cs_cdf) for Sentinel-2.
 *   - COPERNICUS/S1_GRD_FLOAT — linear σ⁰; Sentinel-1 C-band SAR, VV/VH, 10 m, May–Sep 2021.
 *   - JAXA/ALOS/PALSAR/YEARLY/SAR_EPOCH — ALOS PALSAR-2 L-band HH/HV yearly mosaic, 25 m, 2021.
 *   - NASA/NASADEM_HGT/001 — NASADEM elevation, 30 m.
 *   - ESA/WorldCover/v200 — ESA WorldCover land cover 2021, 10 m (section 6: GEDI height by land cover class).
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08 (Activities 8.2–8.4) and AT4 (option (b), lidar, Activity 8.4).
 *
 * KEY GEE IDEAS:
 *   - Quality-masking each image with map() before mosaicking an ImageCollection.
 *   - reduceRegions with combined reducers (median, percentile, count) for zonal statistics.
 *   - sample() to build a training table, and a train/test split by spatial blocks (with a random split for comparison).
 *   - ee.Classifier.smileRandomForest in REGRESSION mode, and classify() to make a map.
 *
 * BLOCK MUTES FOR DISCUSSION OF CODE SECTIONS
 *   - You will see the following line throughout the script:
 * //--------------------------------------------------
 * /*
 * //--------------------------------------------------
 *   - These stop the script progressing for us to discuss steps and sections in class.
 *   - Delete the "/*" character between the two horizontal lines to unmute the following section.
 *   - Everything below a remaining "/*" is switched off (it is treated as a comment), so delete the markers in order,
 *     from the top down. The prac page lists each marker, the section it unmutes and what you should then see.
 *   - Working alone (or for your tile)? Delete every marker line that holds only "/*". Leave the final
 *     marker (just above the Q: questions; it also holds a closing star-slash) in place.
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
// Teaching example: Adelaide River (west) and Mary River (east) floodplains, with the woodland around them.
var TEACHING_AREA = ee.Geometry.Rectangle([131.15, -13.00, 131.90, -12.30]);
var AREA = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Adelaide and Mary River floodplains');
// (This prac has no year settings: GEDI 2019–2023 and the 2021 predictors are the same for everyone.)

// ---------- 1 Study area ----------
// The NT boundary (for the 1 km biomass layer) and the study area (AREA) for the modelling.
// The teaching rectangle covers floodplain (grassland, sedgeland and wetland with few trees) and the surrounding
// woodland and riparian forest, so footprints range from low floodplain vegetation to tree canopy. Because many
// footprints fall on low floodplain vegetation, the height model must separate "no trees" from "short trees" as
// well as predict tree height: keep this in mind when you read the RMSE, R² and residuals below.
// (Earlier cohorts used a Darwin–Litchfield–Adelaide River woodland rectangle, [130.90, -13.10, 131.50, -12.50].)
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1').filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));
Map.centerObject(AREA, USE_MY_TILE ? 12 : 10);
Map.addLayer(ee.FeatureCollection(AREA).style({color: 'red', fillColor: '00000000', width: 2}), {}, 'AREA outline');

// ---------- 2 Data: GEDI ----------
// Load GEDI height (L2A) and biomass (L4A, L4B). Footprints are stored as monthly rasters: only footprint
// pixels have values, everything else is masked. Low-quality shots are removed before use.
// L2A monthly rasterised footprints. Quality filter: quality_flag = 1, degrade_flag = 0, sensitivity > 0.95.
// sensitivity > 0.95 keeps shots whose laser could penetrate dense canopy and find the ground (needed for a true height).
function qaL2A(img) {
  return img.updateMask(img.select('quality_flag').eq(1))   // 1 = shot passed GEDI's quality tests
            .updateMask(img.select('degrade_flag').eq(0))   // 0 = instrument not in a degraded state
            .updateMask(img.select('sensitivity').gt(0.95));
}
// rh98 = height (m) above ground at which 98 % of the returned laser energy has been received ≈ top-of-canopy height.
// mosaic() stacks all months into one image of footprints.
var gediH = ee.ImageCollection('LARSE/GEDI/GEDI02_A_002_MONTHLY').filterBounds(AREA)
  .filterDate('2019-04-01', '2023-04-01').map(qaL2A).select('rh98').mosaic().clip(AREA).rename('height');
// L4A monthly biomass footprints (Mg/ha)
// agbd = aboveground biomass density in Mg/ha (1 Mg = 1 tonne). Same quality idea, with L4A's own flag.
var gediB = ee.ImageCollection('LARSE/GEDI/GEDI04_A_002_MONTHLY').filterBounds(AREA)
  .filterDate('2019-04-01', '2023-04-01')
  .map(function(img) { return img.updateMask(img.select('l4_quality_flag').eq(1)).updateMask(img.select('degrade_flag').eq(0)); })
  .select('agbd').mosaic().clip(AREA);
// L4B gridded 1 km mean biomass for the whole NT
// MU = mean biomass (Mg/ha) estimated from all footprints in each 1 km cell.
var gedi4b = ee.Image('LARSE/GEDI/GEDI04_B_002').select('MU').clip(nt);

// Zoom in to see individual footprints: they appear as small dots along the ISS ground tracks.
Map.addLayer(gedi4b, {min: 0, max: 80, palette: ['#ffffcc', '#a1dab4', '#41b6c4', '#225ea8']}, 'A: GEDI L4B mean biomass 1 km (Mg/ha)', false);
// Height colours from 0 m (pale) to 30 m (dark green), reused for the predicted map below.
var hVis = {min: 0, max: 30, palette: ['#ffffcc', '#c2e699', '#78c679', '#31a354', '#006837']};
Map.addLayer(gediH, hVis, 'A: GEDI rh98 canopy height footprints (m)');
Map.addLayer(gediB, {min: 0, max: 120, palette: ['#fff7bc', '#fe9929', '#993404']}, 'A: GEDI L4A biomass footprints (Mg/ha)', false);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2a Part A analysis: canopy height along the rainfall gradient ----------
// Darwin → Katherine → Daly Waters → Tennant Creek. These four sites are fixed (they do not follow AREA).
// Four 20 km-radius circles (buffer(20000) is in metres) from the wet north to the dry south. Rainfall is mean annual.
var transect = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Point([131.15, -12.50]).buffer(20000), {site: '1 Darwin hinterland (~1700 mm)'}),
  ee.Feature(ee.Geometry.Point([132.26, -14.47]).buffer(20000), {site: '2 Katherine (~1100 mm)'}),
  ee.Feature(ee.Geometry.Point([133.37, -16.25]).buffer(20000), {site: '3 Daly Waters (~650 mm)'}),
  ee.Feature(ee.Geometry.Point([134.19, -19.65]).buffer(20000), {site: '4 Tennant Creek (~450 mm)'})
]);
var gediAll = ee.ImageCollection('LARSE/GEDI/GEDI02_A_002_MONTHLY').filterBounds(transect)
  .filterDate('2019-04-01', '2023-04-01').map(qaL2A).select('rh98').mosaic();
// reduceRegions: statistics for every site at once. combine() joins reducers so one pass gives the median,
// the 90th percentile (tallest trees) and the number of footprints. scale: 25 m ≈ GEDI footprint size.
// Output properties are named 'median', 'p90' and 'count'.
var transectStats = gediAll.reduceRegions({collection: transect,
  reducer: ee.Reducer.median().combine(ee.Reducer.percentile([90]), null, true).combine(ee.Reducer.count(), null, true), scale: 25});
print('A: GEDI rh98 by site (median, p90, n footprints)', transectStats);
print(ui.Chart.feature.byFeature(transectStats, 'site', ['median', 'p90']).setChartType('ColumnChart')
  .setOptions({title: 'A: Canopy height (m) along the NT rainfall gradient', vAxis: {title: 'rh98 (m)'}}));

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2b Predictors: optical + C-band SAR + L-band SAR + terrain ----------
// Build one multi-band image of predictors (the X variables). All are from the 2021 dry season (or year),
// within the GEDI period, so vegetation is in a similar state to when it was measured.
// Sentinel-2: link each image to its Cloud Score+ image. cs_cdf is a clear-sky score (0 = cloud, 1 = clear);
// ≥ 0.6 is a common starting value — test others. ÷ 10000 converts the stored integers to reflectance (0–1).
// median() over the dry season removes leftover cloud and haze.
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(AREA).filterDate('2021-05-01', '2021-10-01')
  .linkCollection(csPlus, ['cs_cdf'])
  .map(function(img) { return img.updateMask(img.select('cs_cdf').gte(0.6)).divide(10000); }).median();
// Blue, green, red, red-edge, NIR and two SWIR bands, plus NDVI (greenness) and NDMI (canopy moisture), both unitless −1 to 1.
var optical = s2.select(['B2', 'B3', 'B4', 'B5', 'B8', 'B11', 'B12'])
  .addBands(s2.normalizedDifference(['B8', 'B4']).rename('NDVI'))
  .addBands(s2.normalizedDifference(['B8', 'B11']).rename('NDMI'));

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- SAR units convention (ENV306/506) ----------
// COPERNICUS/S1_GRD_FLOAT stores backscatter (σ⁰) as LINEAR power (its twin, COPERNICUS/S1_GRD, stores the same
// values in dB). So the data arrive in linear units: averages, medians of composites, ratios, filters, thresholds and
// all statistics are computed in LINEAR power units; dB is used ONLY for display (map layers, chart axes).
// Thresholds quoted in dB in the literature are converted to linear with dbToLin().
// Here that means: medians and the VH/VV ratio are in linear units, and the model is trained on linear values.
function toDb(img) { return ee.Image(img).log10().multiply(10); }                                                    // display only
function dbToLin(x) { return Math.pow(10, x / 10); }   // not used in this script; kept so all SAR scripts share the same helpers
// Sentinel-1 dry-season 2021: IW mode, dual-pol (VV+VH), already linear σ⁰ (S1_GRD_FLOAT), so the median is of power values.
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD_FLOAT').filterBounds(AREA).filterDate('2021-05-01', '2021-10-01')
  .filter(ee.Filter.eq('instrumentMode', 'IW')).filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))
  .select(['VV', 'VH']).median();   // median of linear σ⁰
// VH/VV: cross-pol (volume scattering from branches and leaves) relative to co-pol. A ratio must use linear values.
var sarC = s1.addBands(s1.select('VH').divide(s1.select('VV')).rename('VH_VV'));   // cross-pol ratio, linear

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2c L-band SAR: ALOS PALSAR-2 ----------
// ALOS PALSAR-2 yearly mosaic (L-band, 25 m): γ⁰ (dB) = 10·log10(DN²) − 83  →  linear γ⁰ = DN² · 10^(−8.3)
// PALSAR is stored as digital numbers (DN), not dB, so it is converted straight to linear γ⁰ with JAXA's calibration.
// L-band (~24 cm wavelength) penetrates leaves and responds to trunks and branches — useful for woody structure.
var palsar = ee.ImageCollection('JAXA/ALOS/PALSAR/YEARLY/SAR_EPOCH').filterDate('2021-01-01', '2022-01-01').first();
var sarL = palsar.select(['HH', 'HV']).pow(2).multiply(Math.pow(10, -8.3)).rename(['L_HH', 'L_HV']);   // linear γ⁰
// False-colour SAR displays: converted to dB for display only; per-band min/max in dB.
// NOTE: the PALSAR display uses [HV, HH, HV] and the S1 display uses [VH, VV, VH].
//       A band cannot be shown in two colours, so duplicate it under a new name (as in Extension E2).
// select the specific band and rename with a '2' suffix
var sarL_HV = sarL.select('L_HV').rename('L_HV2');
// create a separate display image with the duplicate band
var sarL2 = sarL.addBands(sarL_HV);
// you can check bands have populated as expected by printing both to console and comparing
print('Palsar img', sarL);
print('Palsar img + HV duplicate', sarL2);
// same for VH polarisation on S1
var s1_VH = s1.select('VH').rename('VH2');
var s12 = s1.addBands(s1_VH);
// converted to dB for display only; per-band min/max in dB.
// applied to band duplicate images
Map.addLayer(toDb(sarL2.select(['L_HV', 'L_HH', 'L_HV2'])), {min: [-25, -15, -25], max: [-10, 0, -10]}, 'PALSAR-2 L-band (HV-HH-HV, dB)', false);
Map.addLayer(toDb(s12.select(['VH', 'VV', 'VH2'])), {min: [-25, -15, -25], max: [-10, 0, -10]}, 'Sentinel-1 C-band (VH-VV-VH, dB)', false);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 2d Terrain and the predictor stack ----------
var dem = ee.Image('NASA/NASADEM_HGT/001').select('elevation');   // metres
// Use the GEE Terrain tools to calculate slope (degrees) from the DEM
var slope = ee.Terrain.slope(dem);
// Stack everything into one image: optical + C-band + L-band + elevation + slope (degrees).
// Band names: B2 B3 B4 B5 B8 B11 B12 NDVI NDMI | VV VH VH_VV | L_HH L_HV | elevation | slope (all different).
// float() gives all bands the same data type, which sample() and export need.
var predictors = optical.addBands(sarC).addBands(sarL).addBands(dem).addBands(slope.rename('slope')).clip(AREA).float();
var bands = predictors.bandNames();   // server-side list of all predictor band names
print('Predictor Variables:', predictors);
print('Predictor band names (should be 16, ending elevation, slope)', bands);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 3 Training data: sample predictors at GEDI footprints ----------
// Add the GEDI height band (the Y variable) to the predictors and sample random pixels. Pixels without a GEDI
// footprint are masked, so only footprint locations end up in the table.
// sample(): numPixels = random pixels to try (far fewer survive, because most pixels have no footprint);
// scale: 25 m ≈ footprint size; seed: 1 makes the sample repeatable; geometries: true keeps point locations;
// tileScale: 4 helps avoid memory errors.
var samples = predictors.addBands(gediH).sample({region: AREA, scale: 25, numPixels: 20000, seed: 1, geometries: true, tileScale: 4})
  .filter(ee.Filter.notNull(['height']));   // safety: drop any row without a height value
// Train / test split by 5 km SPATIAL BLOCKS (about 70 % / 30 % of blocks). GEDI footprints lie about 60 m apart
// along each track, so a random split puts test footprints next to training footprints with almost the same
// canopy, and the test error looks better than it is. Here every footprint in a 5 km block goes to the same set.
// Block number: x and y in metres (Australian Albers) ÷ 5000, rounded down. Set: (7·bx + 13·by) mod 10, made
// positive; 0, 1 or 2 = test (3 in 10 blocks), 3–9 = train. Same idea as the spatial blocks in Prac 09.
var BLOCK_M = 5000;   // EDIT (optional): block size in metres
samples = samples.map(function(f) {
  var xy = f.geometry().transform('EPSG:3577', 1).coordinates();
  var bx = ee.Number(xy.get(0)).divide(BLOCK_M).floor(), by = ee.Number(xy.get(1)).divide(BLOCK_M).floor();
  return f.set('blockSet', bx.multiply(7).add(by.multiply(13)).mod(10).abs());
}).randomColumn('r', 2);   // 'r' (random 0–1, seed 2) is used only for the random-split comparison in 3b
var train = samples.filter(ee.Filter.gte('blockSet', 3)), test = samples.filter(ee.Filter.lt('blockSet', 3));
print('GEDI footprints with predictors: train / test (5 km blocks)', train.size(), test.size());
// Self-check: a Random Forest regression predicts averages of training heights, so every predicted height
// (test predictions and the map in section 4) must lie between these two numbers.
print('Training rh98 range (m): min, max', train.aggregate_min('height'), train.aggregate_max('height'));

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 3b Model comparison: which sensors predict canopy height best? ----------
// fitAndTest(): train a Random Forest regression on the training rows using the listed bands,
// predict the test rows, and print RMSE (typical error, m) and R² (share of height variance explained).
function fitAndTest(inputBands, name, trainSet, testSet) {
  trainSet = trainSet || train; testSet = testSet || test;   // default: the spatial-block split above
  // 200 trees; minLeafPopulation: 5 stops trees splitting down to single points (less overfitting); seed for repeatability.
  // setOutputMode('REGRESSION') predicts a number (height) instead of a class.
  var rf = ee.Classifier.smileRandomForest({numberOfTrees: 200, minLeafPopulation: 5, seed: 1})
    .setOutputMode('REGRESSION').train(trainSet, 'height', inputBands);
  var pred = testSet.classify(rf, 'pred');   // adds the prediction to each test row as 'pred'
  // Squared error per test footprint: (observed − predicted)².
  var resid = pred.map(function(f) { return f.set('sq', ee.Number(f.get('height')).subtract(f.get('pred')).pow(2)); });
  var rmse = ee.Number(resid.aggregate_mean('sq')).sqrt();   // root mean squared error, in metres
  // R² = 1 − (sum of squared errors ÷ total sum of squares around the mean height).
  var meanH = ee.Number(testSet.aggregate_mean('height'));
  var ssTot = testSet.map(function(f) { return f.set('d', ee.Number(f.get('height')).subtract(meanH).pow(2)); }).aggregate_sum('d');
  var r2 = ee.Number(1).subtract(ee.Number(resid.aggregate_sum('sq')).divide(ssTot));
  print(name + ': RMSE (m), R²', rmse, r2);
  return {rf: rf, pred: pred};   // a client-side object holding the trained model and test predictions
}
// Compare sensor combinations — the key question of this lab
var opticalBands = ['B2', 'B3', 'B4', 'B5', 'B8', 'B11', 'B12', 'NDVI', 'NDMI'];
fitAndTest(opticalBands, 'Optical only');
fitAndTest(['VV', 'VH', 'VH_VV'], 'C-band SAR only (Sentinel-1)');   // compare these two lines for the C- vs L-band question
fitAndTest(['L_HH', 'L_HV'], 'L-band SAR only (PALSAR-2)');
fitAndTest(['VV', 'VH', 'VH_VV', 'L_HH', 'L_HV'], 'SAR only (C + L band)');
// All 16 predictors: optical + C-band + L-band + elevation + slope. This model is used for the map.
var best = fitAndTest(bands, 'Optical + SAR + terrain');
// The same model scored on a RANDOM 70/30 split of footprints, for comparison only. Expect a lower RMSE and a
// higher R² than the block split: that gap is how much the random split flatters the model. Report the block figures.
fitAndTest(bands, 'Optical + SAR + terrain, RANDOM split (optimistic, comparison only)',
  samples.filter(ee.Filter.lt('r', 0.7)), samples.filter(ee.Filter.gte('r', 0.7)));

// Scatter of observed vs predicted for up to 2,000 test points (limit keeps the chart fast).
// Points on the 1:1 line are perfect; a flattened cloud at high values shows saturation.
print(ui.Chart.feature.byFeature(best.pred.limit(2000), 'height', 'pred').setChartType('ScatterChart')
  .setOptions({title: 'Observed GEDI rh98 vs predicted (m)', hAxis: {title: 'GEDI rh98'}, vAxis: {title: 'Predicted'}, pointSize: 1}));

// Residuals of the best model at the hold-out (test) footprints: observed − predicted (m).
// Positive (blue) = the model UNDER-predicts (GEDI saw taller canopy); negative (red) = the model OVER-predicts.
var residFC = best.pred.map(function(f) {
  return f.set('resid', ee.Number(f.get('height')).subtract(f.get('pred')));
});
print(ui.Chart.feature.histogram(residFC, 'resid', 40)
  .setOptions({title: 'B: Hold-out residuals, observed − predicted (m)', hAxis: {title: 'residual (m)'}, legend: {position: 'none'}}));
// Each test footprint is drawn as a 30 m circle coloured by its residual (buffer() only makes it visible when zoomed in).
var residImg = ee.Image().float().paint(residFC.map(function(f) { return f.buffer(30); }), 'resid');
Map.addLayer(residImg, {min: -10, max: 10, palette: ['#b2182b', '#f7f7f7', '#2166ac']},
  'B: Hold-out residuals, observed − predicted (m)', false);

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 4 Wall-to-wall canopy height map ----------
// Apply the best model to every pixel of the predictor stack to get a continuous canopy height map (m).
// Pixels where any predictor is missing (e.g. no cloud-free Sentinel-2 pixel) stay empty.
var heightMap = predictors.classify(best.rf).rename('canopy_height');
Map.addLayer(heightMap, hVis, 'B: Predicted canopy height 10 m (m)');

// Optional comparison: Meta / WRI 1 m global canopy height (community/partner asset — check availability)
// var meta = ee.ImageCollection('projects/meta-forest-monitoring-okw37/assets/CanopyHeight').mosaic();
// Map.addLayer(meta.clip(AREA), hVis, 'Meta 1 m canopy height', false);

// ---------- 5 Export ----------
// Save the height map as a GeoTIFF to Google Drive (start it in the Tasks tab).
// scale: 10 m (Sentinel-2 resolution); crs 'EPSG:3577' = GDA94 / Australian Albers (metres, valid for the whole NT).
// The task name ends in _example (teaching area) or _mytile (your tile).
Export.image.toDrive({image: heightMap.float(), description: 'Prac08b_canopy_height_' + (USE_MY_TILE ? 'mytile' : 'example'),
  folder: 'GEE_NT', region: AREA, scale: 10, crs: 'EPSG:3577', maxPixels: 1e11});

//--------------------------------------------------
/*
//--------------------------------------------------

// ---------- 6 GEDI canopy height by land cover class in AREA (AT4 lidar) ----------
// Uses only real GEDI measurements (no model): the quality-filtered rh98 footprints (gediH, section 2) inside AREA,
// grouped by ESA WorldCover v200 class (2021). With USE_MY_TILE = true this is the canopy table for your tile (AT4 lidar).
// WorldCover is a 2021 map, inside the GEDI period (2019–2023) used here.
var WC_NAMES = ee.Dictionary({'10': 'Tree cover', '20': 'Shrubland', '30': 'Grassland', '40': 'Cropland',
  '50': 'Built-up', '60': 'Bare / sparse vegetation', '70': 'Snow and ice', '80': 'Permanent water bodies',
  '90': 'Herbaceous wetland', '95': 'Mangroves', '100': 'Moss and lichen'});
var worldCover = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map').rename('wc_class');
// Band 0 = rh98 (the values summarised), band 1 = WorldCover class (the groups). Only footprint pixels have a
// height, so only they are counted. scale: 25 m ≈ footprint size (the same as Part A).
var byClass = gediH.addBands(worldCover).reduceRegion({
  reducer: ee.Reducer.count().combine(ee.Reducer.mean(), null, true).combine(ee.Reducer.median(), null, true)
    .group({groupField: 1, groupName: 'wc_class'}),
  geometry: AREA, scale: 25, maxPixels: 1e10, tileScale: 4});
var classTable = ee.FeatureCollection(ee.List(byClass.get('groups')).map(function(g) {
  g = ee.Dictionary(g);
  var code = ee.Number(g.get('wc_class')).int().format('%d');
  return ee.Feature(null, {wc_code: code, wc_class: WC_NAMES.get(code, 'unknown'),
    n_footprints: g.get('count'), mean_rh98_m: g.get('mean'), median_rh98_m: g.get('median')});
}));
print('6: GEDI rh98 by WorldCover class in AREA (table below: n_footprints, mean_rh98_m, median_rh98_m)');
print(ui.Chart.feature.byFeature(classTable, 'wc_class', ['n_footprints', 'mean_rh98_m', 'median_rh98_m']).setChartType('Table'));
// Self-check: the n_footprints column should add up to about this total (it can be slightly lower if a few
// footprints fall where WorldCover has no value, e.g. at sea).
print('6: Total quality-filtered GEDI footprints in AREA', gediH.reduceRegion({reducer: ee.Reducer.count(),
  geometry: AREA, scale: 25, maxPixels: 1e10, tileScale: 4}).get('height'));

//--------------------------------------------------
/* */
//--------------------------------------------------

// Q: How do lidar, SAR and optical sensors "see" vegetation differently (height vs structure/moisture vs greenness)?
// Q: How does canopy height change along the rainfall gradient? Link to savanna structure and fire.
// Q: Which sensor combination predicts canopy height best? Does L-band SAR help more than C-band here, and why would it be expected to in woodland?
// Q: Where does the model under- or over-predict (tall riparian forest, burnt areas)? Why does saturation occur?
// EXT: GEDI geolocation error is ~10 m. How does this affect training at 10 m? Test aggregating predictors to 30 m.
// EXT: Use GEDI L4A biomass instead of height and map aboveground biomass; discuss use for savanna carbon accounting.
// EXT: Airborne lidar (e.g. NT/GA surveys via the ELVIS portal) gives full-coverage canopy models. Discuss how it could validate this map.
