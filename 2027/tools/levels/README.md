# Separate ENV306 and ENV506 versions (staff)

ENV306 and ENV506 are taught together, but each unit's students get their own pages, so that ENV306 students see only
the core and ENV506 students see clearly everything extra they must do (2026 tutor feedback).

**Edit only the master pages** in `2027/` (`pracs/`, `weeks/`, `assessments/`, `reference/`, `scripts/`), then run:

    python3 tools/sync_pages.py                    # embedded scripts in the prac pages
    python3 tools/levels/build_levels.py           # writes env306/ and env506/
    python3 tools/levels/build_levels.py --check   # confirms they are up to date (use before committing)

| Script | What it makes |
| --- | --- |
| `build_levels.py` | `env306/` and `env506/`: prac pages, week pages, assessment details, reference pages and scripts for each unit. Both units use the 2027 ULO numbering (the master pages carry the 2026 ENV306 numbers; `PRAC_ULO_506` and `WEEK_ULO_506` convert them for both units). ENV306: Pracs 01–09 only (Extensions E1–E3, their pages, scripts, reading and allocation settings are left out); no Extension (ENV506) questions, ENV506 brackets, ENV506 challenge code or `// EXT:` lines; PCA in Prac 01b off by default; the ENV306 assessment page is the master page with the edits in `assessment_306.py` (shorter lengths and times, ENV306 ULO statements, rubric wording). Text written `ENV306 <a>; ENV506 <b>` in a master page becomes `<a>` or `<b>`. ENV506: on each prac page, a box that points to section 4 of the page and to the assessment details (`REQ_506` is left empty in 2027), and an "ENV506 extra this week" list on each week page. |
| `assessment_306.py` | The edits that make the ENV306 assessment from the master (ENV506) assessment page; the build stops if one no longer matches. |
| `build_ultra_levels.py <out>` | The Learnline (Blackboard Ultra) package for the one combined ENV306/506 site: an ENV306 and an ENV506 folder in each week module, released to two course groups (instructions in the package). |
| `build_assessment_docx.py <reference.docx> <out>` | The Assessment Details Word files (ENV306, ENV506 and the combined staff copy) from the assessment pages; `reference.docx` here gives A4 and Calibri. Set `SOFFICE_CMD` to re-save through LibreOffice for strict schema order. |

The website: run `tools/init_site.py` and `tools/rebuild_site.py` with `SITE_ROOT=2027/env306` (or `env506`) to build each
unit's site into a sub-folder of the 2027 site (`2027/env306/`, `2027/env506/`).
