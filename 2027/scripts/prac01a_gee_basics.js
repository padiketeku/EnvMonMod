/**** Prac 01a — Google Earth Engine basics (Northern Territory)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Learning goals: ee objects, filtering, cloud masking, scaling, reducers, charts, export.
 *
 * WHAT THIS SCRIPT DOES:
 *   Builds cloud-free dry-season 2024 images of a circle of 20 km radius around Darwin from Landsat 8/9 and Sentinel-2,
 *   calculates NDVI (a greenness index), summarises it with a mean and standard deviation, and exports it.
 *   It is a tour of the basic Earth Engine workflow: find data → clean it → combine it → summarise → export.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) Set STUDENT_NUMBER (MY ALLOCATION block); nothing else needs editing. Later, try changing the buffer distance (section 1) or the dates (section 2) yourself.
 *   (3) Click Run.
 *   (4) Read the Console (right panel), turn layers on/off in the Map's Layers list, and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Map: NT boundary, Landsat 8/9 and Sentinel-2 true-colour composites, an NDVI layer (brown = bare, green = vegetated)
 *   and a yellow 'Darwin CBD point'.
 *   Console: number of Landsat and Sentinel-2 scenes, NDVI mean and SD, and an NDVI histogram chart.
 *   Checks: both scene counts must be more than 0; NDVI_mean must lie between −1 and 1 and NDVI_stdDev must be more than 0.
 *
 * DATA:
 *   FAO/GAUL/2015/level1 — state/territory boundaries (vector, 2015).
 *   LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 surface reflectance, 30 m; May–Sep 2024 used.
 *   COPERNICUS/S2_SR_HARMONIZED — Sentinel-2 surface reflectance, 10–20 m (10 m for the bands used in NDVI); May–Sep 2024 used.
 *   GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED — Cloud Score+ per-pixel clear-sky score for Sentinel-2, 10 m.
 *
 * LINKS:
 *   Prac page: pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md
 *   Assessment: Prac 01 practice (AT1 uses prac00 and prac01c).
 *
 * KEY GEE IDEAS:
 *   - ImageCollection filtering (filterBounds, filterDate) and map() to apply a function to every image.
 *   - Cloud masking with bit flags (bitwiseAnd) and with Cloud Score+; scale factors to get reflectance.
 *   - Compositing (median) and reducers (reduceRegion with scale and maxPixels).
 *   - Lazy evaluation: nothing is computed until you print, display or export something.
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
// ---------- 1 Study area ----------
// Define where we are working: the NT boundary (for context) and a circle of 20 km radius around Darwin (for analysis).
var nt = ee.FeatureCollection('FAO/GAUL/2015/level1')
  .filter(ee.Filter.eq('ADM1_NAME', 'Northern Territory'));   // keep only the feature whose name is Northern Territory
var darwin = ee.Geometry.Point([130.8456, -12.4634]);   // [longitude, latitude] in degrees — GEE always uses lon first
var aoi = darwin.buffer(20000);           // 20 km buffer around Darwin
Map.centerObject(aoi, 10);   // zoom the map to the area of interest (aoi)
Map.addLayer(nt.style({color: 'black', fillColor: '00000000'}), {}, 'NT boundary');   // outline only, transparent fill

// ---------- 2 Data ----------
// Load two satellite collections for the same area and dates, remove clouds, and convert stored numbers
// to surface reflectance (0–1) so the two sensors can be compared.
// Landsat 8/9 Collection 2 Level 2 (surface reflectance). Scale: SR * 0.0000275 - 0.2
function prepLandsat(img) {
  var qa = img.select('QA_PIXEL');   // quality band: each bit (0/1 flag) records one condition for the pixel
  // bit 1 dilated cloud, 3 cloud, 4 cloud shadow
  // 1 << n is the number with only bit n switched on. bitwiseAnd(...).eq(0) is true where that flag is OFF (clear).
  var mask = qa.bitwiseAnd(1 << 1).eq(0)
    .and(qa.bitwiseAnd(1 << 3).eq(0))
    .and(qa.bitwiseAnd(1 << 4).eq(0));   // keep a pixel only if it is not dilated cloud, cloud or shadow
  // Landsat stores reflectance as integers; multiply by 0.0000275 and add −0.2 to get reflectance (about 0–1).
  var sr = img.select('SR_B.').multiply(0.0000275).add(-0.2);   // 'SR_B.' = every band named SR_B + one character
  return img.addBands(sr, null, true).updateMask(mask)   // true = overwrite the original bands with the scaled ones
    .select(['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'],
            ['blue', 'green', 'red', 'nir', 'swir1', 'swir2']);   // rename to common names shared with Sentinel-2
}
var landsat = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))   // combine Landsat 8 and 9 into one collection
  .filterBounds(aoi)   // keep only scenes that overlap the aoi
  .filterDate('2024-05-01', '2024-10-01')   // NT dry season = fewer clouds
  .map(prepLandsat);   // apply the cloud mask and scaling to every image
print('Number of Landsat scenes', landsat.size());

// Sentinel-2 with Cloud Score+ masking. Scale: reflectance / 10000
var csPlus = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(aoi)
  .filterDate('2024-05-01', '2024-10-01')
  .linkCollection(csPlus, ['cs_cdf'])   // attach the matching Cloud Score+ band (cs_cdf) to each Sentinel-2 image
  .map(function(img) {
    // cs_cdf runs from 0 (cloudy) to 1 (clear). Keep pixels ≥ 0.6 — a starting value, test others (see EXT).
    return ee.Image(img.updateMask(img.select('cs_cdf').gte(0.6))
      .select(['B2', 'B3', 'B4', 'B8', 'B11', 'B12'],
              ['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
      .divide(10000)   // Sentinel-2 stores reflectance × 10 000
      .copyProperties(img, ['system:time_start', 'MGRS_TILE']));   // keep the image date and tile ID (lost by the band maths above)
  });
print('Number of Sentinel-2 scenes', s2.size());

// ---------- 3 Processing ----------
// Combine each collection into one cloud-free image (a composite) and calculate NDVI.
// median() takes the middle value of each pixel through time; it ignores leftover cloud (too bright)
// and shadow (too dark) better than mean(). clip() trims the result to the aoi for display.
var lsComposite = landsat.median().clip(aoi);
var s2Composite = s2.median().clip(aoi);
// NDVI = (NIR − red) / (NIR + red). Unitless, −1 to 1; dense green vegetation is usually above about 0.6.
var ndvi = s2Composite.normalizedDifference(['nir', 'red']).rename('NDVI');

// ---------- 4 Analysis: reducers ----------
// A reducer turns many pixel values into a summary number. reduceRegion summarises all pixels inside a geometry.
var stats = ndvi.reduceRegion({
  // combine() calculates mean and SD in one pass; true = share inputs, giving outputs NDVI_mean and NDVI_stdDev
  reducer: ee.Reducer.mean().combine(ee.Reducer.stdDev(), null, true),
  // scale = pixel size (m) used for the calculation (10 m = Sentinel-2 native).
  // maxPixels raises GEE's default pixel limit so a large area does not fail.
  geometry: aoi, scale: 10, maxPixels: 1e10
});
print('NDVI mean and SD (Darwin, 2024 dry season)', stats);

// ---------- 5 Visualise ----------
// Add the composites and NDVI to the map, and chart the spread of NDVI values.
var rgb = {bands: ['red', 'green', 'blue'], min: 0, max: 0.3};   // stretch reflectance 0–0.3 to full brightness
Map.addLayer(lsComposite, rgb, 'Landsat 8/9 true colour');
Map.addLayer(s2Composite, rgb, 'Sentinel-2 true colour');
Map.addLayer(ndvi, {min: 0, max: 0.8, palette: ['#a6611a', '#f5f5f5', '#018571']}, 'NDVI');   // brown → white → green
// The point the 20 km-radius circle is built around (130.8456 E, 12.4634 S = Darwin city centre). Use it as your
// "CBD" Inspector check: click on or next to it with the Inspector tab open.
Map.addLayer(darwin, {color: 'yellow'}, 'Darwin CBD point');

// Histogram = how many pixels fall in each NDVI range. scale 30 m keeps it quick (coarser than the 10 m data).
print(ui.Chart.image.histogram({image: ndvi, region: aoi, scale: 30, maxPixels: 1e9})
  .setOptions({title: 'NDVI histogram, Darwin 20 km buffer'}));

// ---------- 6 Export ----------
// Save the NDVI image as a GeoTIFF in your Google Drive. Start it in the Tasks tab (click RUN).
Export.image.toDrive({
  // description = task and file name; folder = Drive folder (created if missing); crs = map projection of the output
  image: ndvi, description: 'Prac01a_NDVI_Darwin_2024', folder: 'GEE_NT',
  region: aoi, scale: 10, crs: 'EPSG:32752', maxPixels: 1e10   // UTM zone 52S
});

// Q: Why do we composite over May–September in the Top End?
// Q: Compare the number of Landsat and Sentinel-2 scenes. Why do they differ?
// Q: What happens to the NDVI mean if you set scale to 250? Why?
// EXT: Replace median() with qualityMosaic() on NDVI. Explain the difference and when each is preferable.
// EXT: Change the Cloud Score+ threshold (0.5, 0.6, 0.7) and quantify the effect on valid pixel counts.
