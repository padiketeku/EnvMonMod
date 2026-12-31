"""ENV306 assessment 2027: edits that turn the master (ENV506) assessment page into the ENV306 one.

Set and approved 30 Dec 2026: ENV306 does the same four tasks as ENV506, on the same dates and with the same AT2 and
AT4 times, but with shorter word limits, fewer references, less demanding examiner questions and slightly less
demanding top-band descriptors; the ENV306 ULOs (five, numbered as for ENV506) are those of the 2027
unit outline. build_levels.py applies each (old, new) pair once and stops if an old text is missing, so a change to the
master page that breaks an edit is caught.

ENV306                         ENV506 (master)
AT1 report  700 words ± 10 %    1000 words ± 10 %
AT2 group   15 min (10 + 5)      15 min (10 + 5); harder questions for ENV506; groups formed within each unit
AT3 report  1000 words ± 10 %   1500 words ± 10 %
AT4 oral    15 min, up to 8      15 min, up to 8 slides; one extra, harder question for ENV506
References  AT1 four; AT3 five  AT1 five; AT3 ten (AT3: Q1 journals, 2017 or later)
"""

ENV306_EDITS = [
    # ---------------------------------------------------------------- title and overview
    ('# ENV506 Summative assessment 2027', '# ENV306 Summative assessment 2027'),
    ('| 10 % | 1, 5 | 1000 words (± 10 %) | Fri 6 Aug 2027', '| 10 % | 1, 5 | 700 words (± 10 %) | Fri 6 Aug 2027'),
    ('| 20 % | 2, 3, 4, 5 | 1500 words (± 10 %) |', '| 20 % | 2, 3, 4, 5 | 1000 words (± 10 %) |'),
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
    ('at least five relevant, correctly cited references (three since 2020); within the word limit (900–1100 words) |',
     'at least four relevant, correctly cited references (two since 2020); within the word limit (630–770 words) |'),
    # ---------------------------------------------------------------- AT2 and AT3
    ('Staff form groups of 2–3 ENV506 students (mostly groups of three)', 'Staff form groups of 2–3 ENV306 students (mostly groups of three)'),
    ('| HD | A practical, specific message that follows from the results and states its confidence and limits; shows sound professional judgement |',
     '| HD | A practical, specific message that follows from the results and states its confidence and limits |'),
    ('**ULOs 2, 3, 4, 5 · Individual · 1500 words (± 10 %, 1350–1650) ·', '**ULOs 2, 3, 4, 5 · Individual · 1000 words (± 10 %, 900–1100) ·'),
    ('| 1 Introduction | Why the topic matters in the Daly; your tile | 200 |', '| 1 Introduction | Why the topic matters in the Daly; your tile | 150 |'),
    ('the two methods you compare (see the topic table) | 350 |', 'the two methods you compare (see the topic table) | 250 |'),
    ('the results of the two methods side by side | 450 |', 'the results of the two methods side by side | 300 |'),
    ('how your tile compares with your group\'s tiles; limitations | 500 |', 'how your tile compares with your group\'s tiles; limitations | 300 |'),
    ('| HD | The two methods are compared critically with evidence from your tile and the literature; the choice is well justified; your tile is compared with your group\'s tiles using the group\'s shared results, and the limitations are specific |',
     '| HD | The two methods are compared with evidence from your tile and the literature; the choice is justified; your tile is compared with your group\'s tiles using the group\'s shared results, and the limitations are specific |'),
    # ENV306 ULO 4 is collaboration with peers; the management message is communication to non-specialists (ULO 5)
    ('**G2 Management message (20 %, ULO 4) — shared**', '**G2 Management message (20 %, ULO 5) — shared**'),
    # ---------------------------------------------------------------- AT4
    ('\nYou may also use any optional extension (E1–E3) as extra evidence; it is not required and earns no extra marks on its own.\n', ''),
    ('| HD | Drivers weighed against alternative explanations; scale and uncertainty critically evaluated; links to the literature |',
     '| HD | Drivers explained with evidence, and at least one alternative explanation considered; scale and uncertainty evaluated; links to the literature |'),
    ('| HD | Every method is appropriate and justified against an alternative; strengths and limits are weighed convincingly |',
     '| HD | Every method is appropriate and justified; its strengths and limits are explained |'),
    # ---------------------------------------------------------------- AT2, AT3 and AT4 (30 Dec 2026: same times as ENV506;
    # ENV506 gets harder questions; AT3 references ENV306 10, ENV506 15, from Q1 journals 2017 or later)
    (' at least one question on their own results, and a second question that asks them to evaluate critically a method choice or an alternative explanation (for example, how another method, threshold or dataset would change the group\'s message);',
     ' at least one question on their own results;'),
    ('| References | At least 10 articles from Q1 journals published in 2017 or later, with DOIs (older methods papers, datasets and reports may be cited as well, but do not count towards the 10) | — |',
     '| References | At least 5 articles from Q1 journals published in 2017 or later, with DOIs (older methods papers, datasets and reports may be cited as well, but do not count towards the 5) | — |'),
    ('at least 10 Q1 journal articles from 2017 or later, correctly cited; within the word limit (1350–1650 words) |',
     'at least 5 Q1 journal articles from 2017 or later, correctly cited; within the word limit (900–1100 words) |'),
    ('references incomplete, or fewer than 10 Q1 articles from 2017 or later |', 'references incomplete, or fewer than 5 Q1 articles from 2017 or later |'),
    ('; discuss the limitations of your work; and evaluate critically an alternative: how a different method, dataset, scale or threshold would change your result and your recommendation, with reference to the literature.',
     '; and discuss the limitations of your work.'),
    ('; recognises limitations and evaluates an alternative critically, with evidence |', '; recognises limitations |'),
    ("group's comparison; recognises limitations and evaluates a method choice or alternative explanation critically |", "group's comparison; recognises limitations |"),
    # ---------------------------------------------------------------- rules
    ('- **Restricted data.** The crocodile survey data and floodplain shapefiles (Extension E1) come from Learnline only. Do not post them publicly; share your Earth Engine assets only with your markers.\n',
     '- **Sharing your work.** Share your Earth Engine assets and scripts only with your markers and, for AT2, your group.\n'),
]
