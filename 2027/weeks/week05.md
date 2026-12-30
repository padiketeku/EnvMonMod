[Home](../README.md) · [Weekly guide](README.md) · [← Week 4](week04.md) · [Week 6 →](week06.md)

# Week 5 · Wednesday 18 August 2027: Land cover and landscape pattern

**Theme.** You classify land cover, test its accuracy (and, after class, estimate its area-adjusted accuracy and class areas), and turn the map into landscape metrics: group topic B for AT2 and AT3, and the land cover part of your AT4 oral. Next week Prac 05a uses the same 7 classes. By default it trains on WorldCover points, as in Activity 4.1; if you prefer, it can train on your own polygons from this week (Activity 4.1 step 12).

**This week you will:**

- Classify land cover with Random Forest and SVM, and assess accuracy with an error matrix (ULO 2, 3).
- Estimate area-adjusted accuracy and class areas, with 95 % confidence intervals, from a stratified random sample of your map (ULO 1, 2).
- Calculate landscape metrics and explain how grain and metric choice change the result (ULO 1, 2).

**Before class:**

- Re-read the "Read first" box in [Prac 04](../pracs/prac04-land-cover-mapping-and-landscape-metrics.md) and [article review notes](../reference/article-review-notes.md) 1.1 and 1.2 (about 10 minutes).
- Read your AT1 feedback.

**Lecture:** Land cover mapping (Random Forest and SVM), accuracy assessment and landscape metrics.

**Laboratory:**

| Part | Activity | What to do |
| --- | --- | --- |
| 1 | [Prac 04](../pracs/prac04-land-cover-mapping-and-landscape-metrics.md): land cover mapping of your Daly tile (Random Forest and SVM) | Activity 4.1 steps 1–8 (teaching example, then your tile). |
| 2 | [Prac 04](../pracs/prac04-land-cover-mapping-and-landscape-metrics.md): your own polygons, accuracy assessment and landscape metrics | Activity 4.1 steps 9–12, then Activity 4.2. |
| 3 | Groups for AT2 and AT3 | Meet your group of 2–3 students from your own unit (formed in this lab; ENV306 and ENV506 groups are separate) and choose your topic: A seasonality and drought, B land cover and landscape pattern, or C land cover change. See AT2 and AT3 in the [assessment details](../assessments/README.md). |

**Assessment this week:** No deadline this week. **AT1 feedback returned by Fri 20 Aug.** Groups and the AT2 running order are posted in Learnline by Fri 20 Aug.

**End-of-week checklist:**

- [ ] At least 30 of your own training polygons drawn in `prac04a` for your tile (Activity 4.1 step 9); keep your saved script for AT4.
- [ ] Your RF class areas compared with your Week 2 tile profile (Activity 4.1 step 8), and your tile description updated if needed.
- [ ] Optional (only if you want your Prac 05a matrix trained on your own polygons): `prac04_my_polygons` exported (Activity 4.1 step 12), its Table ID pasted into `prac05a`, and the script shown running to a tutor **before the Week 6 lab**. Otherwise Prac 05a uses WorldCover points and needs no asset.
- [ ] Random Forest map of your tile with error matrix, producer's and user's accuracy and mapped area per class (the area-adjusted values come from Activity 4.3).
- [ ] Random Forest compared with SVM for your tile.
- [ ] Landscape metrics for your tile for 2017 and 2024.
- [ ] Group joined and topic chosen (AT2 and AT3).
- [ ] During the break, before the Week 6 lab (about 1 hour): area-adjusted accuracy and class areas of your Random Forest map with `prac04c` (Activity 4.3): sample exported, every point labelled, results recorded (topic B; AT4 part 1).

**Get ready for next week:**

- **Semester break, 23 Aug – 27 Aug: no class.**
- The Week 6 lab (after the break) builds your transition matrix ([Prac 05](../pracs/prac05-change-detection-bi-temporal-transitions-landtrendr-and-ccdc.md) Activity 5.1). All AT2 group presentations are in the Week 8 class (Wed 15 Sep, 9:00 am – 1:00 pm), to the class.
- Optional preview: [article review notes](../reference/article-review-notes.md) 2.3 and 2.4, which explain the LandTrendr reading link.

---

[Home](../README.md) · [Weekly guide](README.md) · [← Week 4](week04.md) · [Week 6 →](week06.md)
