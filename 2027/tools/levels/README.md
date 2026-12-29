# Separate ENV306 and ENV506 versions (staff)

ENV306 and ENV506 are taught together, but each unit's students get their own pages, so that ENV306 students see only
the core and ENV506 students see clearly everything extra they must do (2026 tutor feedback).

**Edit only the master pages** in `2027/` (`pracs/`, `weeks/`, `assessments/`, `reference/`, `scripts/`), then run:

    python3 tools/sync_pages.py                    # embedded scripts in the prac pages
    python3 tools/levels/build_levels.py           # writes env306/ and env506/
    python3 tools/levels/build_levels.py --check   # confirms they are up to date (use before committing)

| Script | What it makes |
| --- | --- |
| `build_levels.py` | `env306/` and `env506/`: prac pages, week pages, assessment details, reference pages and scripts for each unit. ENV306: no Extension (ENV506) questions, ENV506 brackets, ENV506 challenge code or `// EXT:` lines; PCA in Prac 01b off by default. ENV506: on each prac page, a box that points to section 4 of the page and to the assessment details (in 2027 every ENV506 student does the same four tasks, so `REQ_506` in the script is left empty), ENV506 ULO numbers on the prac and week pages, and an "ENV506 extra this week" list on each week page. |
| `build_ultra_levels.py <out>` | The Learnline (Blackboard Ultra) package for the one combined ENV306/506 site: an ENV306 and an ENV506 folder in each week module, released to two course groups (instructions in the package). |
| `build_assessment_docx.py <reference.docx> <out>` | The Assessment Details Word files (ENV306, ENV506 and the combined staff copy) from the assessment pages; `reference.docx` here gives A4 and Calibri. Set `SOFFICE_CMD` to re-save through LibreOffice for strict schema order. |

The website: run `tools/init_site.py` and `tools/rebuild_site.py` with `SITE_ROOT=2027/env306` (or `env506`) to build each
unit's site into a sub-folder of the 2027 site (`2027/env306/`, `2027/env506/`).
