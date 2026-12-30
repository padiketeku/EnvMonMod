/**** Prac 08d — Mangrove dynamics: the 2015–16 Gulf of Carpentaria dieback (Limmen Bight, NT)
 * Context: ~7,400 ha of mangroves died along ~1,000 km of coast between the Roper River (NT) and Karumba (Qld)
 * over summer 2015–16; the NT lost ~5,500 ha (Duke et al. 2017). Drought, heat and a temporary sea-level drop
 * during a strong El Niño are the likely causes.
 *
 * WHAT THIS SCRIPT DOES:
 *   Asks: how much mangrove died in the 2015–16 event near Limmen Bight, and has any of it recovered?
 *   Builds one dry-season (Jun–Oct) median NDVI image per year (2014–2024) from Landsat 8/9, inside the
 *   2000 mangrove extent. It flags dieback as a large NDVI drop from 2015 to 2017, then checks NDVI in 2024.
 *   Change is measured with ONE consistent record (Landsat NDVI). The 2000 (Giri) and 2021 (WorldCover) mangrove
 *   maps were made with different sensors, pixel sizes and methods, so the script reports how far they AGREE,
 *   not the difference between them as a change in area.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository.
 *   (2) EDIT line: USE_MY_TILE (section 1): false = teaching example, true = your tile (AT4 mangrove option, coastal
 *       tiles only). Optional: YEAR_BEFORE, YEAR_AFTER, RECOVERY_YEAR (section 1) and the thresholds (section 4).
 *   (3) Click Run.
 *   (4) Read the Console (chart and areas in ha), turn layers on/off in the Map's Layers list,
 *       and start the export in the Tasks tab.
 *
 * WHAT YOU WILL SEE:
 *   Console: a chart of mean dry-season NDVI per year inside the 2000 mangroves; mangrove areas (ha) in the
 *   2000 and 2021 maps; their agreement (ha mapped by both, by Giri only, by WorldCover only); dieback area
 *   2015→2017 (ha); dieback area that is green again by 2024 (ha).
 *   Map: Mangroves 2000, Mangroves 2021 (off), Map agreement (off), dNDVI 2015→2017, Dieback (magenta),
 *   Recovered by 2024 (off).
 *
 * DATA:
 *   - LANDSAT/MANGROVE_FORESTS — Giri et al. (2011) global mangrove map, 30 m, circa 2000.
 *   - ESA/WorldCover/v200 — ESA WorldCover land cover, 10 m, 2021 (class 95 = mangroves).
 *   - LANDSAT/LC08/C02/T1_L2 and LANDSAT/LC09/C02/T1_L2 — Landsat 8/9 Collection 2 surface reflectance,
 *     30 m, 2013–present (used here for 2014–2024).
 *
 * LINKS: pracs/prac08-radar-and-lidar-floods-canopy-structure-and-sensor-fusion.md
 *   (course repository). Feeds Prac 08, Activity 8.6 (AT4 option (d), mangrove change, coastal tiles only).
 *
 * KEY GEE IDEAS:
 *   - Cloud masking with QA bits (bitwiseAnd) and applying Collection 2 scale factors.
 *   - map() over an ImageCollection, and building a new collection from a list of years.
 *   - Masks (updateMask, selfMask) to restrict analysis to mangroves.
 *   - reduceRegion with pixelArea() to turn a mask into an area in hectares.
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
// ---------- 1 Study area ----------
// A rectangle (west, south, east, north in decimal degrees) around the NT section of the dieback.
// All filtering and statistics below use this area of interest (aoi).
// RUN ON: false = the teaching example (Limmen Bight); true = your own 20 km tile (the AT4 mangrove option, coastal
// tiles only: run the tile check in prac08c first). Nothing else needs editing to switch.
var USE_MY_TILE = false;   // <-- EDIT: true for your own tile
var TEACHING_AREA = ee.Geometry.Rectangle([135.30, -15.60, 136.60, -14.60]);   // Roper River mouth to Limmen Bight & beyond
var aoi = USE_MY_TILE ? MY_TILE : TEACHING_AREA;
print('Running on', USE_MY_TILE ? MY_TILE_ID : 'teaching example: Roper River mouth to Limmen Bight');
Map.centerObject(aoi, USE_MY_TILE ? 12 : 9);   // zoom 9 shows the whole teaching coastline; 12 shows a 20 km tile
var RUN_TAG = USE_MY_TILE ? 'mytile' : 'example';
// Years compared: the 2015–16 Gulf dieback by default. For your tile you may choose other years and say why.
// All three must lie in 2014–2024 (the years of the annual composites) with YEAR_BEFORE < YEAR_AFTER < RECOVERY_YEAR.
var YEAR_BEFORE = 2015, YEAR_AFTER = 2017, RECOVERY_YEAR = 2024;   // <-- EDIT (optional)
var PERIOD = YEAR_BEFORE + '→' + YEAR_AFTER;
if (!(2014 <= YEAR_BEFORE && YEAR_BEFORE < YEAR_AFTER && YEAR_AFTER < RECOVERY_YEAR && RECOVERY_YEAR <= 2024)) {
  print('⚠ Years must satisfy 2014 ≤ YEAR_BEFORE < YEAR_AFTER < RECOVERY_YEAR ≤ 2024. Fix them in section 1.');
}

// ---------- 2 Data ----------
// Two independently made mangrove maps (c. 2000 and 2021) plus Landsat 8/9 for yearly NDVI.
// Using a mask from BEFORE the dieback (2000) means dead mangroves are still inside the area we measure.
// Limitation: mangroves that established after 2000 are outside the mask, so they are not analysed.
// Pre-dieback mangrove extent: Giri et al. (2011), Landsat 2000
// The collection is stored as tiles: filterBounds keeps tiles touching the aoi, mosaic() joins them into one image,
// and selfMask() hides the 0 (not mangrove) pixels so only mangroves remain.
var mangrove2000 = ee.ImageCollection('LANDSAT/MANGROVE_FORESTS').mosaic().clip(aoi).selfMask();   // whole collection: never empty, even where a tile has no mangroves
// Post-dieback reference: ESA WorldCover 2021, class 95 = mangroves
// eq(95) makes a 1/0 image (1 where the class is mangrove); selfMask() then hides the 0s.
var mangrove2021 = ee.ImageCollection('ESA/WorldCover/v200').first().clip(aoi).eq(95).selfMask();
// Optional: Global Mangrove Watch v3 in the GEE community catalogue (check path at gee-community-catalog.org)

// prep(): cloud-mask one Landsat Collection 2 image and convert its digital numbers to surface reflectance.
function prep(img) {
  var qa = img.select('QA_PIXEL');   // QA_PIXEL holds per-pixel quality flags as bits
  // Bit 1 = dilated cloud, bit 3 = cloud, bit 4 = cloud shadow. (1 << 3) is 8 and (1 << 4) is 16; a result of 0 means
  // the flag is NOT set. Keep pixels where all three flags are off (clear sky).
  var mask = qa.bitwiseAnd(1 << 1).eq(0).and(qa.bitwiseAnd(1 << 3).eq(0)).and(qa.bitwiseAnd(1 << 4).eq(0));
  // Collection 2 Level-2 scale factor (0.0000275) and offset (-0.2) convert the stored integers to reflectance (0–1).
  var sr = img.select('SR_B.').multiply(0.0000275).add(-0.2);   // 'SR_B.' is a regex: all optical SR_B1 … SR_B7 bands
  return img.addBands(sr, null, true).updateMask(mask);   // true = overwrite the original bands with the scaled ones
}
// Merge Landsat 8 and 9 (same sensor design) to get more clear observations per year.
// filterBounds keeps only scenes that overlap the aoi; map() runs the function on every image in the collection.
var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
  .filterBounds(aoi).map(function(img) {
    var p = prep(img);
    // NDVI = (NIR − Red) / (NIR + Red); on Landsat 8/9 NIR is SR_B5 and Red is SR_B4. Unitless, −1 to 1.
    return p.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDVI')
      .copyProperties(img, ['system:time_start']);   // keep the date so we can filter by year later
  });

// ---------- 3 Processing: annual dry-season NDVI inside the 2000 mangrove mask ----------
// One image per year: the median NDVI of all clear Jun–Oct scenes. The dry season has fewer clouds and
// steadier canopy, so years are comparable. The median ignores leftover cloud or haze better than the mean.
var years = ee.List.sequence(2014, 2024);   // server-side list of years 2014 … 2024
var annual = ee.ImageCollection.fromImages(years.map(function(y) {
  y = ee.Number(y);   // list items arrive as generic objects; cast to a number before use
  return l8.filter(ee.Filter.calendarRange(y, y, 'year'))   // scenes from this year only
    .filter(ee.Filter.calendarRange(6, 10, 'month')).median()   // June to October (dry season), then per-pixel median
    .updateMask(mangrove2000).set('year', y)   // keep only pixels that were mangrove in 2000; tag the year
    .set('system:time_start', ee.Date.fromYMD(y, 8, 1).millis());   // a mid-season date (1 Aug) so charts can plot it
}));

// ---------- 4 Analysis ----------
// Chart the mangrove NDVI over time, then map dieback (2015→2017 drop) and recovery (green again by 2024),
// and convert each mask to an area in hectares.
// series(): for each image, average (mean reducer) NDVI over the aoi at 90 m (aggregated from 30 m Landsat resolution for speed).
print(ui.Chart.image.series(annual, aoi, ee.Reducer.mean(), 90)
  .setOptions({title: 'Mean dry-season NDVI within 2000 mangrove extent', pointSize: 4}));

// Pull single years out of the annual collection: YEAR_BEFORE (default 2015), YEAR_AFTER (2017) and RECOVERY_YEAR (2024).
var ndvi2015 = annual.filter(ee.Filter.eq('year', YEAR_BEFORE)).first();   // names kept from the teaching example:
var ndvi2017 = annual.filter(ee.Filter.eq('year', YEAR_AFTER)).first();    // "2015" = YEAR_BEFORE, "2017" = YEAR_AFTER,
var ndvi2024 = annual.filter(ee.Filter.eq('year', RECOVERY_YEAR)).first(); // "2024" = RECOVERY_YEAR
var dNDVI = ndvi2017.subtract(ndvi2015).rename('dNDVI');   // negative = canopy lost greenness between YEAR_BEFORE and YEAR_AFTER
// Dieback rule: NDVI fell by more than 0.2 from YEAR_BEFORE to YEAR_AFTER AND YEAR_AFTER NDVI is below 0.3 (sparse or dead canopy).
// These are starting values — test others and see how the area changes.
var dieback = dNDVI.lt(-0.2).and(ndvi2017.lt(0.3)).selfMask();   // teaching thresholds — test them
// Recovery: a dieback pixel whose RECOVERY_YEAR NDVI is above 0.45 (a starting value for "green canopy again" — test others).
var recovery = dieback.and(ndvi2024.gt(0.45)).selfMask();

// pixelArea() gives each pixel's area in m²; dividing by 1e4 (10,000 m² per ha) gives hectares.
var areaHa = ee.Image.pixelArea().divide(1e4);
// sumHa(): add up the hectares of all unmasked pixels in a mask.
function sumHa(mask) {
  // scale: 30 = work at Landsat's 30 m pixels. maxPixels: raise the default cap so large areas don't fail.
  // tileScale: 4 splits the job into smaller pieces to avoid memory errors (slower but safer).
  return areaHa.updateMask(mask).reduceRegion({reducer: ee.Reducer.sum(), geometry: aoi,
    scale: 30, maxPixels: 1e11, tileScale: 4}).get('area');   // pixelArea's band is named 'area'
}
// print() sends each server-side result to the Console once it has been computed.
var m2000 = ee.Number(sumHa(mangrove2000));   // 0 where the area has no mangroves
print('Mangrove area 2000 (Giri), ha', m2000);
print('Mangrove status', ee.Algorithms.If(m2000.lt(50),
  'Under 50 ha of mangrove in this area: the mangrove option does not suit it. Choose another AT4 option (prac08c tile check).',
  'OK: enough mangrove for the analysis.'));
print('Mangrove area 2021 (WorldCover), ha', sumHa(mangrove2021));
// Map agreement at 30 m (WorldCover's 10 m pixels are counted as mangrove in a 30 m cell if any of them is).
// The two maps differ in sensor, pixel size, date and method, so 'Giri only' and 'WorldCover only' mix real
// change with mapping differences. Do NOT report (2021 area − 2000 area) as mangrove loss or gain.
var wc30 = ee.ImageCollection('ESA/WorldCover/v200').first().eq(95)
  .reduceResolution({reducer: ee.Reducer.max(), maxPixels: 16}).reproject(ee.Projection('EPSG:4326').atScale(30));
var giri = mangrove2000.unmask(0).gt(0), wc = wc30.unmask(0).gt(0);
var agree = giri.multiply(1).add(wc.multiply(2)).selfMask().clip(aoi);   // 1 = Giri only, 2 = WorldCover only, 3 = both
print('Map agreement (ha): mapped by both maps', sumHa(agree.eq(3).selfMask()));
print('Map agreement (ha): Giri 2000 only', sumHa(agree.eq(1).selfMask()));
print('Map agreement (ha): WorldCover 2021 only', sumHa(agree.eq(2).selfMask()));
print('Dieback ' + PERIOD + ' (NDVI rule), ha', sumHa(dieback));
print('Of which NDVI > 0.45 by ' + RECOVERY_YEAR + ', ha', sumHa(recovery));

// ---------- 5 Visualise ----------
// Add layers to the Map. The last argument false means "added but switched off" — tick it in the Layers list.
Map.addLayer(mangrove2000, {palette: '#1b7837'}, 'Mangroves 2000 (Giri)');
Map.addLayer(mangrove2021, {palette: '#a6dba0'}, 'Mangroves 2021 (WorldCover)', false);
// Agreement colours: dark green = both maps; orange = Giri 2000 only; blue = WorldCover 2021 only.
Map.addLayer(agree, {min: 1, max: 3, palette: ['#e08214', '#4393c3', '#1b7837']}, 'Map agreement (both / Giri only / WorldCover only)', false);
// dNDVI colours: dark red = large NDVI loss, white = little change, blue = NDVI gain.
Map.addLayer(dNDVI, {min: -0.5, max: 0.2, palette: ['#67001f', '#f4a582', '#f7f7f7', '#4393c3']}, 'dNDVI ' + PERIOD);
Map.addLayer(dieback, {palette: '#ff00ff'}, 'Dieback (NDVI rule)');
Map.addLayer(recovery, {palette: '#00ff00'}, 'Recovered by ' + RECOVERY_YEAR, false);

// ---------- 6 Export ----------
// Save dNDVI and a 0/1 dieback band as a GeoTIFF to Google Drive (start it in the Tasks tab).
// unmask(0) turns masked (no dieback) pixels into 0 so the band is a full 0/1 layer; float() gives both bands one type.
// folder: Drive folder name. scale: 30 m. crs: 'EPSG:32753' = WGS 84 / UTM zone 53S (metres), which covers the teaching
// coast; your Daly tile uses 'EPSG:3577' (Australian Albers, metres), as in the other pracs.
Export.image.toDrive({image: dNDVI.addBands(dieback.unmask(0).rename('dieback')).float(),
  description: 'Prac08d_mangrove_dieback_' + RUN_TAG, folder: 'GEE_NT', region: aoi, scale: 30,
  crs: USE_MY_TILE ? 'EPSG:3577' : 'EPSG:32753', maxPixels: 1e11});

// Q: Where along the coast is dieback concentrated: the seaward fringe or the landward edge next to saltpans? Why?
// Q: Compare the Giri 2000 and WorldCover 2021 maps using the agreement areas. List reasons (other than real change)
// they differ. Hint: think about pixel size (30 m vs 10 m), mapping method and accuracy, and image dates and tides.
// Q: An NDVI drop can also come from tidal water or haze in the composite. How would you confirm that a dieback
// pixel is dead mangrove (for example, very high-resolution imagery, or NDVI staying low for several years)?
// Q: Is there evidence of recovery by 2024?
// EXT: Rainfall (CHIRPS) and sea-level data are drivers. Build a monthly NDVI series 2013–2018 and align it with CHIRPS anomalies (Prac 03a).
// EXT: Separate dieback (dead standing stems, NDVI drop) from erosion/shoreline retreat (land→water) using MNDWI.
// EXT: Repeat with Global Mangrove Watch v3 and quantify how the choice of baseline map changes the dieback estimate.
