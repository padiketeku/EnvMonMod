/**** Prac 00 — My study tile and years (run in the Week 2 lab: Prac 01, Activity 1.0, before any own-tile work)
 * ENV306/506 Environmental Monitoring and Modelling (2027)
 * Every student gets a personal 20 km tile in the Daly River catchment and personal years / sites for the
 * summative assessments. The values are reproducible from your student number, so markers can re-run this
 * script and check that your figures and numbers came from YOUR tile (all four assessment tasks).
 * Copy your outputs into your results log. Do not swap tiles or years without written approval.
 *
 * WHAT THIS SCRIPT DOES:
 *   Works out YOUR study area and YOUR years for the assessments. It splits the Daly River catchment (NT) into
 *   20 km × 20 km squares ("tiles"), then uses your student number to choose one tile, plus years, a species,
 *   a river and an urban site. Nothing is random: the same student number always gives the same answers.
 *
 * HOW TO USE IT:
 *   (1) Save a copy in your Owner repository (Save as).
 *   (2) Edit ONE line only: STUDENT_NUMBER in section 0 (look for the line marked "EDIT HERE").
 *       (Section 6 suggests an optional extra edit for exploring data coverage on your tile.)
 *       Type your digits only — for s123456 type 123456. Do not change COHORT_SALT.
 *   (3) Click Run.
 *   (4) Read the Console (right panel) and copy every printed value into your results log.
 *       Turn layers on/off in the Map's Layers list.
 *   (5) Later scripts work out the same tile and years from your student number (their MY ALLOCATION block),
 *       so you do not need to export or paste anything. The "Prac00_my_tile" export in the Tasks tab is optional.
 *
 * WHAT YOU WILL SEE:
 *   Map: the Daly catchment outline (blue), the 20 km tile grid (grey, off by default), MY TILE (red), and the tile-profile
 *   layers (WorldCover 2021 land cover and water seen 1984–2021; both off by default).
 *   Console: number of tiles, your tile index and TILE_ID, your change-detection years, focus year, clearing period and fire window, and your species (Prac 09) and Extension E1–E3 settings,
 *   an allocation code for the staff master sheet, your tile profile (land cover by class with a chart, the dominant
 *   surface type, water and mangrove areas: section 4b) and your tile's corner coordinates.
 *
 * DATA:
 *   'WWF/HydroATLAS/v1/Basins/level05 — HydroATLAS level-5 river basins (vector polygons, derived from ~15 arc-second
 *   (~500 m) elevation data; static, no time period). Only used to get the Daly catchment outline.
 *   ESA/WorldCover/v200 — ESA WorldCover land cover, 10 m, 2021 (tile profile, section 4b).
 *   JRC/GSW1_4/GlobalSurfaceWater ('occurrence') — 30 m, 1984–2021 (tile profile).
 *   LANDSAT/MANGROVE_FORESTS — Giri et al. (2011) mangroves, 30 m, c. 2000 (tile profile).
 *
 * LINKS:
 *   Prac page: pracs/prac01-earth-engine-image-processing-fundamentals-and-vegetation-dynamics.md (Activity 1.0).
 *   Assessment: all tasks (AT1–AT4): your personal tile, years and settings.
 *
 * KEY GEE IDEAS:
 *   - FeatureCollection filtering with filterBounds (keep the basin that touches a point).
 *   - coveringGrid in a chosen projection (EPSG:3577 at 20 km) to make a regular tile grid.
 *   - Server-side ee.Number / ee.List maths: values are computed on Google's servers, then shown with print().
 *   - Exporting a feature to your Assets with Export.table.toAsset (start it in the Tasks tab).
 *   - Inspecting the data coverage of your tile, and where satellite image tiles overlap (sections 5–6).
 *
 * Q = core (ENV306 and ENV506).  EXT = ENV506 extension.
 ****/

// ---------- 0 EDIT: your student number (digits only, e.g. s123456 → 123456) ----------
// This is the ONLY line you need to change. Replace 123456 with your own student number (no "s", no quotes).
// Everything below is calculated from this number, so a typo here gives you someone else's tile.
var STUDENT_NUMBER = 123456;   // <-- EDIT HERE
var COHORT_SALT = 2027;   // staff: change each year so tiles and years rotate between cohorts
// COHORT_SALT ("salt" = an extra number mixed in) is set by staff. Students: leave it alone.
// Because it changes each year, the same student number gets a different tile in a different year.

// ---------- 1 Daly River catchment and the 20 km tile grid ----------
// Find the Daly River catchment, then cover it with a grid of 20 km squares. Only squares lying almost
// fully inside the catchment are kept, so every tile is a fair, complete study area.
// HydroATLAS level-5 basin containing the Daly River near Oolloo. Staff: check the outline each year.
var daly = ee.FeatureCollection('WWF/HydroATLAS/v1/Basins/level05')
  .filterBounds(ee.Geometry.Point([131.25, -14.07]));   // keep only the basin that contains this point (near Oolloo)
var dalyGeom = daly.geometry();   // turn the basin feature(s) into one geometry (an outline) we can measure against
var proj = ee.Projection('EPSG:3577').atScale(20000);   // GDA94 / Australian Albers, 20 km cells
// EPSG:3577 is an equal-area projection for Australia (units are metres), so every 20 km cell has the same area.
var gridAlbers = dalyGeom.coveringGrid(proj)   // make a grid of 20 km squares that covers the whole catchment
  .map(function(cell) {   // map() runs this function on every grid cell
    // inside = fraction of the cell's area that falls inside the catchment (0 = none, 1 = all).
    // The "100" values are the error margin (in metres) GEE may use when computing the shapes and areas.
    var inside = cell.geometry().intersection(dalyGeom, 100).area(100).divide(cell.geometry().area(100));
    return cell.set('inside', inside);   // store the fraction as a property of the cell
  })
  .filter(ee.Filter.gt('inside', 0.99))   // keep only cells more than 99% inside the catchment (drops edge cells)
  .sort('system:index');   // put the tiles in a fixed order, so "tile number 5" always means the same square

// The Australian Albers projection lets us confidently establish equal 20 km cells.
// However, our cells inherit the projected coordinate system describing a flattened surface covering Australia.
// To ensure our cells can be accurately positioned on the globe from corner coordinates we transform the grid to WGS84,
// a geographic coordinate system common across sensors (e.g. Landsat, Sentinel) using lat lon to describe the globe.
var grid = gridAlbers.map(function(cell){    // .map() to again apply the function to all grid cells
  // Each cell is returned with geometry set to the WGS 84 transform (i.e. 'EPSG:4326').
  // A tolerance of 10 (metres) is set to keep corners without adding extra points where edges curve to fit the globe. 
  return cell.setGeometry(cell.geometry().transform('EPSG:4326', 10));
}).sort('system:index'); // retain the order we specified earlier

var n = grid.size();   // how many tiles are available to choose from

// ---------- 2 Deterministic picks ----------
// "Deterministic" means: no randomness. The same student number always gives the same picks.
// The idea: multiply your student number by a fixed number, add the cohort salt, then take the remainder
// after dividing by the length of the list (that is what mod() does). The remainder is always between 0 and
// (length − 1), so it can be used as a position in the list. Example: list of 4 years, remainder 2 → the 3rd year.
// Each pick uses a different multiplier (k), so your tile, years and sites do not all move together.
function pick(list, k) {
  list = ee.List(list);   // make sure the list is a server-side ee.List
  // position = (STUDENT_NUMBER × k + COHORT_SALT) mod (number of items); then return the item at that position
  return list.get(ee.Number(STUDENT_NUMBER).multiply(k).add(COHORT_SALT).mod(list.length()));
}
// Your tile: same recipe, using the multiplier 7919 (a prime number, which spreads students across tiles).
var tileIndex = ee.Number(STUDENT_NUMBER).multiply(7919).add(COHORT_SALT).mod(n);   // a number from 0 to n − 1
var tile = ee.Feature(grid.toList(n).get(tileIndex));   // take the tile at that position in the sorted grid
var TILE = tile.geometry();   // your tile's square outline — later scripts call this TILE

// Your assessment years and sites. Each line picks one item from a list using pick(list, multiplier).
var focusYear = ee.Number(pick(ee.List.sequence(2005, 2024), 31));          // focus year
var changeGap = ee.Number(pick([5, 6, 7, 8], 17));   // number of years between your two change-detection dates
var changeYearA = ee.Number(pick(ee.List.sequence(2014, ee.Number(2024).subtract(changeGap)), 37));   // Landsat 8/9 era
// YEAR_A is chosen from 2014 up to (2024 − gap), so that YEAR_B = YEAR_A + gap is never later than 2024.
var changeYearB = changeYearA.add(changeGap);                                                               // ≤ 2024
// The lists below were changed in Dec 2026 so every personal period fits the data the pracs use:
//   clearing period 2019–2023 or 2020–2024 = Sentinel-2 surface-reflectance detection years (Prac 06; composites
//   to 2025) and Hansen GFC v1.12 loss years (to 2024);
//   fire windows end 2019–2020 = inside FireCCI51 (to Dec 2020) and contain 2019 or 2020, years with global Sentinel-2
//   surface reflectance for burn severity (Prac 07; ESA's global Level-2A production began Dec 2018);
//   AlphaEarth pairs lie in 2018–2024 (embeddings 2017–2024).
// Staff reproducing a 2026 allocation made before this change: the 2026 lists were
//   clearing [2016, 2017, 2018, 2019]; fire [2003, 2005, 2007, 2009, 2011, 2013];
//   AlphaEarth [[2017, 2024], [2018, 2024], [2017, 2023], [2019, 2024]] (same multipliers).
// If you change a list here, change it identically in tools/allocation_block.js and run tools/sync_allocation.py.
var clearingStart = ee.Number(pick([2019, 2020], 13));   // first year of your 5-year clearing period (2019–2023 or 2020–2024)
var fireStart = ee.Number(pick([2010, 2011], 11));   // first year of your 10-year fire window (ends 2019 or 2020)
var crocRiver = pick(['Adelaide', 'Mary', 'Daly', 'Liverpool', 'Blyth', 'Glyde'], 19);   // Extension E1 river system
var urbanSite = pick(['Palmerston', 'Darwin northern suburbs', 'Litchfield rural fringe', 'Katherine', 'Alice Springs', 'Nhulunbuy'], 23);
// Extension E2: urbanSite (above) is your town; urbanPair (below) is your [start year, end year].
var urbanPair = ee.List(pick([[2016, 2024], [2017, 2025], [2018, 2025], [2016, 2023]], 29));
// Prac 09 species (assessed in AT4): staff check Atlas of Living Australia record counts (and coordinate generalisation of
// sensitive species) before the cohort starts, and edit this list if needed.
var species = pick(['Gouldian finch (Erythrura gouldiae)', 'Partridge pigeon (Geophaps smithii)',
                    'Northern quoll (Dasyurus hallucatus)', 'Black-footed tree-rat (Mesembriomys gouldii)',
                    'Brush-tailed rabbit-rat (Conilurus penicillatus)', 'Red goshawk (Erythrotriorchis radiatus)'], 43);
var alphaPair = ee.List(pick([[2018, 2024], [2019, 2024], [2018, 2023], [2019, 2023]], 41));   // Extension E3 year pair

// ---------- 3 Print (copy these into your results log) ----------
// print() sends each value to the Console. The values are worked out on Google's servers, so they may take
// a few seconds to appear. Copy all of them into your results log.
print('Student number', STUDENT_NUMBER, 'cohort', COHORT_SALT);   // check this is YOUR number before copying anything
print('Tiles available in the Daly catchment', n);
print('Your tile index', tileIndex, 'tile centroid (lon, lat)', TILE.centroid(1).coordinates());   // centre point, degrees
print('Change-detection years (Prac 05): YEAR_A, YEAR_B', changeYearA, changeYearB);
print('Focus year (Pracs 02–03)', focusYear);
print('Clearing period (Prac 06)', clearingStart, '→', clearingStart.add(4));   // 5 years, inclusive
print('Fire window (Prac 07)', fireStart, '→', fireStart.add(9));   // 10 years, inclusive
print('Species (Prac 09, AT4)', species);
print('AlphaEarth years (Extension E3)', alphaPair);
print('Focal river system (Extension E1)', crocRiver);
print('Urban site and years (Extension E2)', urbanSite, urbanPair);
// TILE_ID is your tile index written with 3 digits, e.g. tile 7 → "DALY-007".
// Your AT2/AT3 group and the AT2 running order (posted by Fri 20 Aug) and your AT4 slot (booked by Fri 1 Oct) are in Learnline.
print('AT2/AT3 group and AT4 slot', 'see Learnline (groups by Fri 20 Aug; AT4 booking by Fri 1 Oct)');
var TILE_ID = ee.String('DALY-').cat(tileIndex.int().format('%03d'));
print('Your TILE_ID (label every figure with it and your student ID)', TILE_ID);
// Allocation code = tile index × 1000 + (last two digits of focus year) × 10 + change gap. Staff use it to check your allocation.
print('Allocation code (staff master sheet)', tileIndex.multiply(1000).add(focusYear.mod(100).multiply(10)).add(changeGap));

// ---------- 4 Map ----------
// Draw the catchment, the grid and your tile so you can see where you will be working.
Map.centerObject(TILE, 10);   // zoom to your tile (zoom level 10 ≈ the whole 20 km square on screen)
// style() draws outlines; fillColor '00000000' is fully transparent (the last two hex digits are opacity).
Map.addLayer(daly.style({color: '#08519c', fillColor: '00000000', width: 2}), {}, 'Daly catchment (HydroATLAS level 5)');
// The grid layer starts switched off (false); MY TILE has a light red, mostly see-through fill ('ff000022').
Map.addLayer(grid.style({color: '#999999', fillColor: '00000000', width: 1}), {}, '20 km tile grid', false);
Map.addLayer(ee.FeatureCollection([tile]).style({color: 'red', fillColor: 'ff000022', width: 3}), {}, 'MY TILE');
Map.setOptions('HYBRID');   // satellite basemap with labels

// ---------- 4b Your tile profile: what covers the ground? ----------
// Tiles differ: most of the Daly is savanna woodland, some tiles hold floodplain and river channels, a few reach the
// coast. Record this profile now: AT1 describes your tile with it, Prac 04 checks your own map against it, and it
// tells you early which AT4 options (part 4) your tile is likely to permit (confirmed by the Prac 08 tile check).
// ESA WorldCover 2021 is another map, not ground truth: check its classes against the satellite basemap.
var haImg = ee.Image.pixelArea().divide(1e4);   // pixel area in m² ÷ 10,000 = hectares
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map').clip(TILE);
var wcNames = ee.Dictionary({'10': 'Tree cover', '20': 'Shrubland', '30': 'Grassland', '40': 'Cropland', '50': 'Built-up',
  '60': 'Bare / sparse vegetation', '70': 'Snow and ice', '80': 'Permanent water', '90': 'Herbaceous wetland',
  '95': 'Mangroves', '100': 'Moss and lichen'});
// Sum the hectares of each WorldCover class in your tile (grouped reducer: band 1 holds the class code).
var wcGroups = ee.List(ee.Dictionary(haImg.addBands(wc).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}), geometry: TILE, scale: 10,
  maxPixels: 1e11, tileScale: 4})).get('groups'));
var tileHa = TILE.area(1).divide(1e4);   // about 40,000 ha for a 20 km tile
var profile = ee.FeatureCollection(wcGroups.map(function(g) {
  g = ee.Dictionary(g);
  var code = ee.Number(g.get('class')).int();
  var ha = ee.Number(g.get('sum'));
  return ee.Feature(null, {class_code: code, class_name: wcNames.get(code.format('%d')), area_ha: ha.round(),
                           percent: ha.divide(tileHa).multiply(1000).round().divide(10)});   // one decimal place
})).sort('area_ha', false);   // largest class first
print('Tile profile 1: land cover in your tile, ESA WorldCover 2021 (class_name, area_ha, percent; largest first)', profile);
print(ui.Chart.feature.byFeature(profile, 'class_name', 'percent').setChartType('ColumnChart')
  .setOptions({title: 'Your tile: % of area by WorldCover class (2021)', legend: {position: 'none'}, vAxis: {title: '% of tile'}}));
print('Tile profile 2: dominant surface type (largest class)', profile.first().get('class_name'));
// Water and mangroves matter for the AT4 options: water seen at least once by Landsat, 1984–2021 (JRC), and
// mangroves c. 2000 (Giri). Both are 0 on many tiles.
var everWater = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(0);
print('Tile profile 3: area where water was seen at least once, 1984–2021 (ha, JRC)', haImg.updateMask(everWater)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: TILE, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));
var mangroves = ee.ImageCollection('LANDSAT/MANGROVE_FORESTS').mosaic().gt(0);   // whole collection: never empty
print('Tile profile 4: mangrove area c. 2000 (ha, Giri)', haImg.updateMask(mangroves)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: TILE, scale: 30, maxPixels: 1e11, tileScale: 4}).get('area'));
// Layers start switched off (false): tick them in the Layers list. Colours are the official WorldCover legend:
// dark green tree, orange shrub, yellow grass, pink crop, red built-up, grey bare, blue water, teal herbaceous wetland,
// bright green mangroves. remap() turns the codes 10…100 into 0…10 so each class gets one palette colour.
Map.addLayer(wc.remap([10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  {min: 0, max: 10, palette: ['006400', 'ffbb22', 'ffff4c', 'f096ff', 'fa0000', 'b4b4b4', 'f0f0f0', '0064c8', '0096a0', '00cf75', 'fae6a0']},
  'Tile profile: WorldCover 2021 land cover', false);
Map.addLayer(everWater.selfMask().clip(TILE), {palette: '#08519c'}, 'Tile profile: water seen 1984–2021 (JRC)', false);

// Later scripts recompute your tile from STUDENT_NUMBER, so nothing needs saving. The corners and export are optional extras.
print('Your tile corners (optional: lon, lat pairs to rebuild the tile with ee.Geometry.Polygon outside these scripts)', TILE.coordinates());
print('Note: 5 coordinates for 4 corners. The first is the same as the last, to close the tile polygon.');
// This export does not run by itself: open the Tasks tab and click RUN next to "Prac00_my_tile".
// It saves your tile as a table called "my_tile" in your Assets (optional: no prac script needs it).
Export.table.toAsset({collection: ee.FeatureCollection([tile]), description: 'Prac00_my_tile', assetId: 'my_tile'});

// ---------- 5 Inspect Data Coverage ----------

// Satellite imagery is acquired over multiple orbits and often delivered as individual tiles.
// To ensure full coverage, tiles often have areas of overlap which can hold exact duplicates of the neighbouring tile.
// These areas of overlap can cause issues for landscape-scale analysis.
// Knowing where they are and how they affect your site is the first step in solving these problems.
// The below code will highlight the geometric footprints of Landsat and Sentinel-2 imagery over the Daly.
// To prepare for your assessments, this helps you identify any problem areas for your TILE and the steps needed to correct them.

// We'll start with Sentinel-2, which delivers imagery based on the Military Grid Reference System (MGRS).

// Over a given year, we can be quite confident that all tiles will be imaged for a given region, here 2024 and the Daly catchment
var s2 = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED").filterBounds(daly).filterDate('2024-01-01', '2025-01-01');
// Metadata structures are reliably constant. To inspect metadata properties from a dataset we can inspect any random image
// or we can use the search bar at the top of your screen, select the dataset, and select the properties tab
// print the first image in the 2024 S2 dataset and inspect the metadata (click drop down arrow > properties)
print('First S2 image to inspect metadata:', s2.first());
// First we want to know how many different orbit paths occur over the Daly ('SENSING_ORBIT_NUMBER' value in metadata)
// aggregate_array collects one metadata property from every image into a list; distinct() keeps each value once
print('S2 orbits', s2.aggregate_array('SENSING_ORBIT_NUMBER').distinct()); // when written (2024 data): orbits 131 and 31
// We can also check which specific tiles cover the site
print('S2 tiles:', s2.aggregate_array('MGRS_TILE').distinct()); // when written: 16 S2 tiles cover the Daly (check your own output)

// MGRS is a fixed global grid, not a record of what each orbit imaged, so we check the tiles orbit by orbit
// We want to know the tiles that belong to orbit 131. We also want a list of them that we can use in later code
// ee.List() gives us a list to use later. Filter.eq() returns only images where 'SENSING_ORBIT_NUMBER' = 131
var tiles131 = ee.List(s2.filter(ee.Filter.eq('SENSING_ORBIT_NUMBER', 131))
// now we're only looking at imagery from orbit 131, we can aggregate for distinct MGRS_TILE labels
  .aggregate_array('MGRS_TILE').distinct());
// print the list to see which tiles belong to orbit 131
print('Orbit 131 tiles:', tiles131); // when written: 13 tiles for orbit 131

// Same steps as above, but for orbit 31
var tiles31 = ee.List(s2.filter(ee.Filter.eq('SENSING_ORBIT_NUMBER', 31))
  .aggregate_array('MGRS_TILE').distinct());
print('Orbit 31 tiles list:', tiles31); // when written: 6 tiles for orbit 31
// 13 + 6 = 19? If we had 16 total over the Daly we clearly have overlap

// See which tiles are in both orbits using the .inList() filter
var sharedTiles = tiles131.filter(ee.Filter.inList('item', tiles31));
print('Tiles in both orbit 131 and 31:', sharedTiles); // when written: 3 shared, which explains the 19

// To visualise tile boundaries we'll use the footprint geometry for each
// this function takes an orbit number as input and gives us a footprint polygon for each tile
function s2Footprint(orbit) {
  return function(mgrs_tile) {
    var image = s2
      .filter(ee.Filter.eq('SENSING_ORBIT_NUMBER', orbit))
      .filter(ee.Filter.eq('MGRS_TILE', mgrs_tile))
      .first();
    return ee.Feature(image.geometry());
  };
}
// Specify the output as a feature collection (collection of vectors not of images) and specify each orbit
var fp131 = ee.FeatureCollection(tiles131.map(s2Footprint(131)));
var fp31  = ee.FeatureCollection(tiles31.map(s2Footprint(31)));

// Add tile footprints from each S2 orbit to the map. Orbit 131 tiles are orange and orbit 31 tiles are purple
Map.addLayer(fp131.style({color: 'orange', fillColor: '00000000', width: 2}), {}, 'S2 orbit 131 tiles', false);
Map.addLayer(fp31.style({color: 'purple', fillColor: '00000000', width: 2}), {}, 'S2 orbit 31 tiles', false);

// You should be able to clearly see the tiles that require partial coverage from both orbits for full data coverage.
// You might also notice the overlap in orbit 131's easternmost tile rows.
// This is due to a shift in UTM zone (52 to 53) in the MGRS grid.
// If this seems annoying, that's only because it is!
// Bauer-Marschallinger & Falkner state in no uncertain terms just how wasteful the MGRS system is in their 2023 paper:
// "Wasting petabytes: A survey of the Sentinel-2 UTM tiling grid and its spatial overhead" 
//  ISPRS Journal of Photogrammetry and Remote Sensing, 202, 682–690. https://doi.org/10.1016/j.isprsjprs.2023.07.015
// The positive trade-off is that S2 imagery is delivered in constant tile geometries. 


// Landsat uses its own grid, the Worldwide Reference System (WRS-2), based on path and row.
// This is also a static grid but scenes can shift slightly.
// Using the same imagery footprint trick we can still get a good idea of general coverage.

// Because WRS is defined by a separate PATH and ROW value, it can be annoying to filter.
// To make life easier, we can give each tile a unique ID by combining both
// this function joins the WRS_PATH and WRS_ROW values (3 digits each, e.g. 104_069) into a single Tile_ID
function IDl8(image) {
  var path = ee.Number(image.get('WRS_PATH')).format('%03d');
  var row = ee.Number(image.get('WRS_ROW')).format('%03d');
  var ID = ee.String(path).cat('_').cat(row);
  return image.set({'Tile_ID': ID});
}
// Filter Landsat 8 imagery to the same year, site, and map the Tile_ID function over the images
var l8 = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2").filterBounds(daly).filterDate('2024-01-01', '2025-01-01').map(IDl8);
// Check out original WRS values and the Tile_ID value we added to the metadata
print('First L8 image to inspect metadata:', l8.first());
// Check how many tiles we have and their names - NOTE: Orbit is WRS_PATH so we don't need to filter to orbit for Landsat
var l8tiles = ee.List(l8.aggregate_array('Tile_ID').distinct());
print('L8 tiles', l8tiles);

// To visualise tile boundaries we'll use the footprint geometry for each image
// this function takes a single Tile_ID and returns the footprint of the first image for that tile
function l8Footprint(wrs_tile) {
  var image = l8
    .filter(ee.Filter.eq('Tile_ID', wrs_tile))
    .first();
  return ee.Feature(image.geometry(), {Tile_ID: wrs_tile});
}
// Map over the list of tile IDs
var l8fp = ee.FeatureCollection(l8tiles.map(l8Footprint));
Map.addLayer(l8fp.style({color: 'yellow', fillColor: '00000000', width: 2}), {}, 'L8 tiles', false);


// ---------- 6 Inspect YOUR TILE Coverage ---------- 
// How do potential tile overlaps affect YOUR TILE?
// Change .filterBounds(daly) to .filterBounds(TILE) in two places: where the variable s2 is defined (section 5,
// Sentinel-2) and where the variable l8 is defined (section 5, Landsat). Note: the variable is lowercase daly.
// Hit 'Run' after these changes and see how your tile is affected by data overlaps. 
// NOTE: you may get some errors or empty lists, specifically for Sentinel-2 orbits no longer relevant to your tile. 


