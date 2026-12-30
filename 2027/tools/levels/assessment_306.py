"""ENV306 assessment 2027: edits that turn the master (ENV506) assessment page into the ENV306 one.

Set 30 Dec 2026: ENV306 does the same four tasks as ENV506, on the same dates, with shorter lengths and times and
slightly less demanding top-band descriptors; the ENV306 ULOs (five, numbered as for ENV506) are those of the 2027
unit outline. build_levels.py applies each (old, new) pair once and stops if an old text is missing, so a change to the
master page that breaks an edit is caught.

ENV306                         ENV506 (master)
AT1 report  700 words ± 10 %    1000 words ± 10 %
AT2 group   12 min (8 + 4)      15 min (10 + 5); groups formed within each unit
AT3 report  1000 words max.     1500 words max.
AT4 oral    12 min (8 + 4),     15 min (10 + 5), up to 8 slides
            up to 6 slides
References  at least four       at least five
"""

ENV306_EDITS = [
    # ---------------------------------------------------------------- title and overview
    ('# ENV506 Summative assessment 2027', '# ENV306 Summative assessment 2027'),
    ('| 10 % | 1, 5 | 1000 words (± 10 %) | Fri 6 Aug 2027', '| 10 % | 1, 5 | 700 words (± 10 %) | Fri 6 Aug 2027'),
    ('| 20 % | 2, 4, 5 | 15 min per group |', '| 20 % | 2, 4, 5 | 12 min per group |'),
    ('| 20 % | 2, 3, 5 | 1500 words max. |', '| 20 % | 2, 3, 5 | 1000 words max. |'),
    ('| 50 % | 1, 2, 3, 5 | 15 min |', '| 50 % | 1, 2, 3, 5 | 12 min |'),
    ('**Unit learning outcomes (ENV506).** By the end of the unit you will be able to:\n\n'
     '1. Critically evaluate concepts in environmental change, geospatial data, and Earth observation, including scale, uncertainty, and spatiotemporal dynamics.\n'
     '2. Analyse and interpret complex, multi-source geospatial datasets to detect, quantify, and attribute environmental change across spatial and temporal scales.\n'
     '3. Critically evaluate modelling techniques to investigate environmental change in research and applied contexts.\n'
     '4. Collaborate within teams, exercising initiative and independent professional judgement to design solutions to real-world environmental monitoring problems.\n'
     '5. Communicate complex analyses and findings clearly and persuasively to specialist and non-specialist audiences using high-quality maps, visualisations, and technical reports.',
     '**Unit learning outcomes (ENV306).** By the end of the unit you will be able to:\n\n'
     '1. Evaluate concepts in environmental change, geospatial data, and Earth observation, including scale, uncertainty, and spatiotemporal dynamics.\n'
     '2. Analyse spatial and temporal datasets to identify patterns and trends in environmental systems.\n'
     '3. Apply appropriate modelling techniques to investigate environmental change in research and applied contexts.\n'
     '4. Collaborate effectively with peers to complete analytical tasks and projects.\n'
     '5. Communicate the results of environmental change analyses through maps, visualisations, and written reports to both specialist and non-specialist audiences.'),
    ('| 2 Detect, quantify and attribute change with multi-source data |', '| 2 Patterns and trends in spatial and temporal data |'),
    ('| 3 Evaluate modelling techniques |', '| 3 Apply modelling techniques |'),
    ('| 4 Teamwork and professional judgement |', '| 4 Collaboration with peers |'),
    # ---------------------------------------------------------------- AT1
    ('**ULOs 1, 5 · Individual · 1000 words (± 10 %, 900–1100) ·', '**ULOs 1, 5 · Individual · 700 words (± 10 %, 630–770) ·'),
    ('a map labelled with your student ID and tile ID | 200 |', 'a map labelled with your student ID and tile ID | 150 |'),
    ('why these methods suit the question | 250 |', 'why these methods suit the question | 150 |'),
    ('with the area greening and browning | 300 |', 'with the area greening and browning | 200 |'),
    ('the main uncertainties (cloud, resolution, length of record) | 250 |', 'the main uncertainties (cloud, resolution, length of record) | 200 |'),
    ('| References | At least five, with DOIs or stable URLs; at least three published since 2020 | — |',
     '| References | At least four, with DOIs or stable URLs; at least two published since 2020 | — |'),
    ('| HD | Data, dates and methods are correct and fully described; the choice of index, trend test and period is justified with references, including its effect on scale and uncertainty |',
     '| HD | Data, dates and methods are correct and fully described; the choice of index, trend test and period is justified with references, and its effect on uncertainty is explained |'),
    ('| HD | The time series and trend are correct for your tile; seasonal and long-term patterns are interpreted with evidence; alternative causes and uncertainties are weighed critically |',
     '| HD | The time series and trend are correct for your tile; seasonal and long-term patterns are interpreted with evidence; at least one alternative cause and the main uncertainties are discussed |'),
    ('at least five relevant, correctly cited references (three since 2020); within the word limit |',
     'at least four relevant, correctly cited references (two since 2020); within the word limit |'),
    # ---------------------------------------------------------------- AT2 and AT3
    ('**Groups and topics.** Staff form groups of 2–3 in the Week 5 lab (Wed 18 Aug).',
     '**Groups and topics.** Staff form groups of 2–3 ENV306 students in the Week 5 lab (Wed 18 Aug); ENV306 and ENV506 students are in separate groups, because the two units\' presentations differ in length.'),
    ('**ULOs 2, 4, 5 · Groups of 2–3 · 15 minutes per group (10 minutes presenting, 5 minutes questions) ·',
     '**ULOs 2, 4, 5 · Groups of 2–3 · 12 minutes per group (8 minutes presenting, 4 minutes questions) ·'),
    ('3. **Comparison and management message (about 2 minutes):**', '3. **Comparison and management message (about 1 minute):**'),
    ('4. **Questions (5 minutes):** the examiner asks each member at least one question',
     '4. **Questions (4 minutes):** the examiner asks each member at least one question'),
    ('Keep to 10 minutes: the examiner stops the presentation at 10 minutes so every group gets its turn.',
     'Keep to 8 minutes: the examiner stops the presentation at 8 minutes so every group gets its turn.'),
    ('| P | Weakly integrated; well under time, or stopped at 10 minutes before the main points were made |',
     '| P | Weakly integrated; well under time, or stopped at 8 minutes before the main points were made |'),
    ('| HD | A practical, specific message that follows from the results and states its confidence and limits; shows sound professional judgement |',
     '| HD | A practical, specific message that follows from the results and states its confidence and limits |'),
    ('**ULOs 2, 3, 5 · Individual · 1500 words maximum ·', '**ULOs 2, 3, 5 · Individual · 1000 words maximum ·'),
    ('| 1 Introduction | Why the topic matters in the Daly; your tile | 200 |', '| 1 Introduction | Why the topic matters in the Daly; your tile | 150 |'),
    ('the two methods you compare (see the topic table) | 350 |', 'the two methods you compare (see the topic table) | 250 |'),
    ('the results of the two methods side by side | 450 |', 'the results of the two methods side by side | 300 |'),
    ('how your tile compares with your group\'s tiles; limitations | 500 |', 'how your tile compares with your group\'s tiles; limitations | 300 |'),
    ('| References | At least five, with DOIs or stable URLs | — |\n| Appendix (not counted) | Links to your scripts; GenAI declaration | — |\n\nFigures, tables, captions, references and the appendix do not count towards the 1500 words.',
     '| References | At least four, with DOIs or stable URLs | — |\n| Appendix (not counted) | Links to your scripts; GenAI declaration | — |\n\nFigures, tables, captions, references and the appendix do not count towards the 1000 words.'),
    ('| HD | The two methods are compared critically with evidence from your tile and the literature; the choice is well justified; comparison with the group\'s tiles and limitations are specific |',
     '| HD | The two methods are compared with evidence from your tile and the literature; the choice is justified; comparison with the group\'s tiles and limitations are specific |'),
    ('correct references; within 1500 words |', 'correct references; within 1000 words |'),
    ('unverifiable references; well over 1500 words |', 'unverifiable references; well over 1000 words |'),
    # ---------------------------------------------------------------- AT4
    ('**ULOs 1, 2, 3, 5 · Individual · 15 minutes (10 minutes presenting, 5 minutes questions) ·',
     '**ULOs 1, 2, 3, 5 · Individual · 12 minutes (8 minutes presenting, 4 minutes questions) ·'),
    ('**What to present** (up to 8 slides, all for your own tile):', '**What to present** (up to 6 slides, all for your own tile):'),
    ('3. **Drivers:** how far the change is linked to climate (rainfall and drought, Prac 03) and to clearing or fire.',
     '3. **Drivers:** how far the change is linked to climate (your focus-year rainfall anomaly and at least one drought index, Prac 03) and to clearing or fire.'),
    ('\nYou may also use any optional extension (E1–E3) as extra evidence; it is not required and earns no extra marks on its own.\n', ''),
    ('**Questions (5 minutes).** The examiner asks you to:', '**Questions (4 minutes).** The examiner asks you to:'),
    ('Book one 15-minute slot in Learnline by Fri 1 Oct 2027.', 'Book one 12-minute slot in Learnline by Fri 1 Oct 2027.'),
    ('Keep your presentation to 10 minutes: the examiner stops it at 10 minutes so the questions get their full 5 minutes.',
     'Keep your presentation to 8 minutes: the examiner stops it at 8 minutes so the questions get their full 4 minutes.'),
    ('| HD | Drivers weighed against alternative explanations; scale and uncertainty critically evaluated; links to the literature |',
     '| HD | Drivers explained with evidence, and at least one alternative explanation considered; scale and uncertainty evaluated; links to the literature |'),
    ('| HD | Every method is appropriate and justified against an alternative; strengths and limits are weighed convincingly |',
     '| HD | Every method is appropriate and justified; its strengths and limits are explained |'),
    ('| P | Hard to follow in places; well under time, or stopped at 10 minutes before the main points were made |',
     '| P | Hard to follow in places; well under time, or stopped at 8 minutes before the main points were made |'),
    # ---------------------------------------------------------------- rules
    ('- **Restricted data.** The crocodile survey data and floodplain shapefiles (Extension E1) come from Learnline only. Do not post them publicly; share your Earth Engine assets only with your markers.\n',
     '- **Sharing your work.** Share your Earth Engine assets and scripts only with your markers and, for AT2, your group.\n'),
]
