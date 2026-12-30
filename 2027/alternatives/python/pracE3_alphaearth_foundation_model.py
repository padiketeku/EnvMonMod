# %% [markdown]
# # Extension E3 (Python): validating AlphaEarth satellite embeddings
# Optional Python version of `pracE3_alphaearth_foundation_model.js`.
# Python extra: download a sample of embeddings and draw the learning curves with scikit-learn (kNN on embeddings vs
# random forest on Sentinel-2 bands).

# %%
import ee, geemap, pandas as pd, matplotlib.pyplot as plt
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import nt_common as nt
nt.init("YOUR-CLOUD-PROJECT")
aoi = ee.Geometry.Rectangle([130.80, -12.75, 131.30, -12.35])
emb = ee.ImageCollection("GOOGLE/SATELLITE_EMBEDDING/V1/ANNUAL")
E = lambda y: emb.filterDate(f"{y}-01-01", f"{y+1}-01-01").filterBounds(aoi).mosaic().clip(aoi)
# Teaching example: 2018 vs 2024. For your allocation MY_ALPHA_PAIR ([2018, 2024], [2019, 2024], [2018, 2023] or
# [2019, 2023]) set YEAR_A, YEAR_B to your pair. AlphaEarth covers 2017–2024 only.
YEAR_A, YEAR_B = 2018, 2024   # <-- edit for your MY_ALPHA_PAIR
eB, eA = E(YEAR_B), E(YEAR_A)
A = [f"A{i:02d}" for i in range(64)]

# %% Sample embeddings + S2 bands + WorldCover labels, then learning curves locally
wc = ee.ImageCollection("ESA/WorldCover/v200").first().clip(aoi)
labels = wc.remap([10, 20, 30, 40, 50, 60, 80, 90, 95], [0, 1, 1, 2, 3, 4, 5, 1, 0]).rename("class")
s2 = nt.s2_sr(aoi, f"{YEAR_B}-05-01", f"{YEAR_B}-10-01").median().select(["B2", "B3", "B4", "B5", "B6", "B7", "B8", "B11", "B12"])
pool = nt.fc_to_df(eB.addBands(s2).addBands(labels).stratifiedSample(
    numPoints=400, classBand="class", region=aoi, scale=10, seed=7, tileScale=4)).dropna()
test = pool.sample(frac=0.4, random_state=9)
trainpool = pool.drop(test.index).sample(frac=1, random_state=9)   # shuffled, so head(n) per class is a random n (as limit(n, "r") in the .js)
S2B = ["B2", "B3", "B4", "B5", "B6", "B7", "B8", "B11", "B12"]
rows = []
for n in [5, 10, 25, 50, 100]:
    tr = trainpool.groupby("class").head(n)
    accE = accuracy_score(test["class"], KNeighborsClassifier(3).fit(tr[A], tr["class"]).predict(test[A]))
    accS = accuracy_score(test["class"], RandomForestClassifier(100, random_state=1).fit(tr[S2B], tr["class"]).predict(test[S2B]))
    rows.append({"labels_per_class": n, "embeddings_kNN": accE, "s2_RF": accS})
curve = pd.DataFrame(rows).set_index("labels_per_class"); print(curve)
curve.plot(logx=True, marker="o", title="Accuracy vs labels per class"); plt.show()

# %% Clustering in GEE and change detection (dot product YEAR_A vs YEAR_B)
clusters = eB.cluster(ee.Clusterer.wekaKMeans(8).train(eB.sample(region=aoi, scale=10, numPixels=5000, seed=1)))
change = eA.multiply(eB).reduce("sum").rename(f"cosine_{YEAR_A}_{YEAR_B}")
m = geemap.Map(center=[-12.5, 131.0], zoom=11)
m.addLayer(eB, {"bands": ["A01", "A16", "A09"], "min": -0.3, "max": 0.3}, f"Embedding {YEAR_B}")
m.addLayer(clusters.randomVisualizer(), {}, "k-means (8)")
m.addLayer(change, {"min": 0.3, "max": 1, "palette": ["red", "orange", "white"]}, f"Similarity {YEAR_A} vs {YEAR_B}")
m

# %% Similarity search from a reference point
ref = eB.reduceRegion(ee.Reducer.mean(), ee.Geometry.Point([131.05, -12.55]).buffer(30), 10)
ref_img = ee.Image.constant(ref.values(A)).rename(A)
ref_img = ref_img.divide(ref_img.pow(2).reduce("sum").sqrt())   # rescale the averaged vector to unit length, as in the .js
sim = eB.multiply(ref_img).reduce("sum")                          # cosine similarity
m.addLayer(sim.gt(0.9).selfMask(), {"palette": ["FF00FF"]}, "Similarity > 0.9")
