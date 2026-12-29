# Weekly plan generators (staff)

`weeks.py` is the single source for the 2027 Semester 2 week plan (dates, lecture topics, laboratory parts, due dates).
After editing it, run from `2027/`:

    python3 tools/weekly/gen_weeks.py      # rewrites weeks/README.md and weeks/week01.md … week12.md
    python3 tools/weekly/gen_schedule.py   # rewrites schedule-2027.md
    node tools/weekly/word_schedule.js ENV306-506_LEARNING_SCHEDULE_2027_2.docx   # Word schedule (edit word_schedule_rows.json first)

The Word schedule's short cell text is in `word_schedule_rows.json` and must be kept in step with `weeks.py` by hand.
