# 2027 weekly lecture decks: how they were built

The twelve 2027 decks (`ENV306-506_WeekNN_Lecture_2027.pptx`) are not stored in this repository, as the 2026 decks were not. They go to Learnline.
They were built from the ten 2026 day decks (`ENV306-506_DayNN_Lecture.pptx`) with these scripts:

| File | What it does |
|---|---|
| `spec.py` | For each week, which 2026 slides (day deck, slide number) are used, in order. Also every text and voice-over change: Wednesday dates, "this week" for "today", the semester assessment dates, the Week 12 guest lecture and recorded lecture, "rubric" removed, and the new voice credit. |
| `merge.py` | Copies the chosen slides, with their media and speaker notes, into one deck. Sets the week footer and label. |
| `build.py` | Applies `spec.py`, renumbers the slides, and re-voices every slide from its speaker note with Piper TTS. Run `python3 build.py [week ...]`. |
| `tts.py` | Piper voices and speeds: Kristin, John (US English, public domain); Southern English Female, Northern English Male (British English, CC BY-SA 4.0). Each slide uses the voice named in the first line of its speaker note. |
| `w2s_2027.png` | The Week 12 "A week to submission" figure with October 2027 dates (16–22 Oct). |

Inputs the scripts expect: the 2026 decks unzipped to `/tmp/decks/D01` … `D10`, and the Piper voice files in `/tmp/pv`. Edit the paths at the top of `build.py` and `tts.py` to change them.

The speaker note of each slide holds the exact voice-over script, so the text a student hears can be checked against the slide.
