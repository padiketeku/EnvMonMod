import os
# 2027 Semester 2 lecture decks: which 2026 slides go into each week, and what changes on each.
# Slide references are (2026 day deck, slide number). Text edits replace whole paragraphs; 'script' replaces the
# voice-over (the VOICE-OVER SCRIPT header line, which names the voice, is kept). Every slide is re-voiced.
CREDIT = ('Voice-overs: synthetic voices made with Piper TTS: Kristin and John (US English, public domain); '
          'Southern English Female and Northern English Male (British English, CC BY-SA 4.0).')
OLD_CREDIT = 'Voice-overs: synthetic voices made with Piper TTS. LibriTTS voices (CC BY 4.0); Southern English Female voice (CC BY-SA 4.0).'
FIG = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fig2027')
FIGNOTE = '\n\nFigure: concept illustration drawn for this unit; panels marked "Illustrative" use synthetic data.'
REFS = 'These are the sources cited in this lecture. Full details are in the reading list on Learnline. Find them through the CDU Library.'

def title(week, date_spoken, date_text, main, sub, tags):
    return {'text': {'@date': f'Week {week} · Wednesday {date_text} 2027', '@tags': tags, '@main': main, '@sub': sub},
            'script': f'Week {week}, Wednesday {date_spoken}. {main}: {sub}. Each slide has a short voice-over like this one. '
                      'Press play on the speaker icon in the bottom right corner to listen, and find the video links and references near the end of the deck.'}

def glance(rows, script):
    return {'glance': rows, 'title_text': 'This week at a glance', 'script': script}

def before(items, script):
    return {'before': items, 'title_text': 'Before next week', 'script': script}

W = {}
W[1] = dict(name='Remote sensing for landscape ecology and Earth Engine', slides=[
 (1, 1, title(1, '21 July', '21 July', 'Getting started', 'Remote sensing for landscape ecology and Earth Engine', 'Prac 01 · Activities 1.1–1.2')),
 (1, 2, glance([('Lecture', 'Landscape ecology; optical, SAR and lidar data', 'Wed 21 Jul'), ('Lab', 'Sign up for Earth Engine and choose a Cloud project', 'Prac 01'),
                ('Lab', 'Earth Engine basics: composites, NDVI, statistics, export (Activity 1.1)', 'Prac 01'),
                ('Lab', 'Image management, registration, enhancement, transformation (Activity 1.2)', 'Prac 01')],
               'Welcome to Week 1. This week you set up Google Earth Engine and learn the image processing ideas that every later prac depends on. '
               'In the lecture we look at landscape ecology and the three families of sensors. In the lab you sign up for Earth Engine, work through '
               'the interface with your first composites and NDVI, and then manage, correct, line up, enhance and transform images. Next week you meet '
               'vegetation indices and receive your own study tile in the Daly River catchment.')),
 (1, 3, {}), (1, 4, {}),
 (1, 5, {'script_sub': [('This week we start with optical data.', 'The first weeks use optical data; radar and lidar come in Week 10.')]}),
 (1, 6, {}), (1, 7, {}), (1, 8, {}),
 (1, 9, {'script_sub': [('which you will do on Day 4.', 'which you will do in Week 6.')]}),
 (1, 10, {}),
 (1, 13, {'text': {'The Earth Engine pattern you will use all week': 'The Earth Engine pattern you will use every week'},
          'script_sub': [('Almost every script this week follows the same pattern.', 'Almost every script in this unit follows the same pattern.')]}),
 (1, 16, {'script_sub': [('The answers are in the speaker notes for the lecturer.', 'Pause the recording and try them first: the answers are in the speaker notes.')]}),
 (1, 17, {'script_sub': [('These free videos support today.', 'These free videos support this week.'),
                         ('before Day 2 if you are new to coding.', 'before Week 2 if you are new to coding.')]}),
 (1, 18, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (1, 19, before(['Save your Prac 01 scripts in your Owner repository', 'Finish Prac 01 Activity 1.2',
                 'Article review 1 (self-study): notes 1.1–1.3'],
                'Before next week, save your Prac 01 scripts in your Owner repository, and finish Activity 1.2 if you did not get through it. '
                'Read the article review notes for the first three articles: Foody, Ma and colleagues, and Skidmore and colleagues. '
                'This is Article review 1, done as self-study: for each article, write its claim, one strength, one limitation and one question in your results log, and post one question in the Learnline discussion board. See you then.')),
])
W[2] = dict(name='Vegetation dynamics and your study tile', slides=[
 (1, 1, title(2, '28 July', '28 July', 'Vegetation dynamics and your study tile', 'NDVI, phenology and the Daly monitoring scenario', 'Prac 01 · prac00')),
 (1, 2, glance([('Lecture', 'Vegetation dynamics; your study tile and AT1', 'Wed 28 Jul'), ('Lab', 'Run prac00 to get your study tile (Activity 1.0)', 'prac00'),
                ('Lab', 'Vegetation dynamics with NDVI and EVI (Activity 1.3)', 'Prac 01'), ('Read', 'Article review 1 (self-study, before class)', 'Notes 1.1–1.3')],
               'Welcome to Week 2. The lecture covers vegetation dynamics and how to write your first report, assessment one. '
               'In the lab you run the prac zero script, which gives you your own study tile. Keep that tile: every assessment task uses it. '
               'Then you build an NDVI time series, which goes into assessment one. '
               'The first article review is self-study before class; in the lecture we pick up the questions you posted.')),
 (1, 11, {'script_sub': [('You will also use principal components to compress many bands into a few.', 'Activity 1.2 also has an optional principal components step, which compresses many bands into a few.')]}), (1, 12, {}),
 (1, 14, {'script_sub': [('It also gives you your assessment years and other settings.', 'It also gives you your own years and other settings.'), ('Save the script in your repository and run it at the start of each session.', 'Save the script in your repository; every later script works out the same tile from your student number.')]}),
 (1, 15, {'script_sub': [('Most of what you do this week sits in the two top classes. This is also one of the readings for tomorrow\'s article review.',
                          'Most of what you do in this unit sits in the two top classes. This is also one of the readings for Article review 1.')]}),
 (2, 3, {'text': {'Article review 1: jigsaw': 'Article review 1: self-study', 'Expert group (20 min) → mixed group (40 min) → whole-class synthesis. (Foody, 2023; Ma et al., 2023; Skidmore et al., 2021)': 'Before class: read notes 1.1–1.3 → write the claim, a strength, a limitation and a question for each article → post one question in Learnline. (Foody, 2023; Ma et al., 2023; Skidmore et al., 2021)'},
          'script': 'Article review 1 is self-study: read Foody, Ma and colleagues, and Skidmore and colleagues before class, with the summary notes 1.1 to 1.3. For each article, write its claim, one strength, one limitation and one question in your results log, and post one question in the Learnline discussion board. We pick up the common questions here. The three papers set up the pattern, process and scale thinking you use in every prac.\n\nSources: Foody, 2023; Ma et al., 2023; Skidmore et al., 2021'}),
 (1, 18, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (1, 19, before(['Copy your TILE_ID and prac00 values into your results log', 'Finish Prac 01 Activity 1.3 step 5 for your tile',
                 'Start your AT1 report (due Fri 6 Aug): ENV306 700, ENV506 1000 words, ± 10 %'],
                'Before next week, copy your TILE ID and the other values from prac zero into the first lines of your results log. Finish step 5 of Activity 1.3 '
                'for your own tile. Start your first report, assessment one, which is due on Friday the sixth of August. It is seven hundred words for ENV306 and one thousand words for ENV506, plus or minus ten percent in both units.')),
])
W[3] = dict(name='Vegetation condition: trends and seasonality', slides=[
 (2, 1, title(3, '4 August', '4 August', 'Vegetation condition', 'Trends and seasonality', 'Prac 02')),
 (2, 2, glance([('Lecture', 'Greening and browning; trends and seasonality', 'Wed 4 Aug'), ('Lab', "Vegetation condition trends: Sen's slope, Mann–Kendall (Activity 2.1)", 'Prac 02'),
                ('Lab', 'Seasonality: harmonic regression (Activity 2.2)', 'Prac 02'), ('Due', 'AT1 report, Fri 6 Aug, 11:59 pm', 'AT1')],
               'Week 3 is about vegetation condition. The lecture covers greening and browning, and how to measure long-term trends and seasonality. '
               "In the lab, Prac 02 measures trends with Sen's slope and the Mann Kendall test, then seasonality with harmonic regression. "
               'Your trend map for your own tile goes into assessment one. Your report is due this Friday.')),
 (2, 4, {}), (2, 5, {'script_sub': [('for example by using one dry season value per year.', 'for example by using one value per year, such as the annual mean NDVI in Prac 02.')]}), (2, 6, {}), (2, 7, {}), (2, 8, {'script_sub': [('The prac extension shows how to apply it. When you report the area greening or browning, say which correction you used.', 'ENV506 challenge A in Prac 02 applies it. Whichever unit you are in, when you report the area greening or browning, say whether it was corrected for multiple testing.')]}), (2, 9, {}),
 (2, 12, {'script_sub': [('In your magazine article, do not just report greening.', 'In your AT1 report, do not just report greening.')]}), (2, 14, {}), (2, 15, {}),
 (2, 16, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (2, 17, before(['Save your trend map and greening/browning areas', 'Save amplitude and peak timing for two land covers',
                 'Submit AT1 by Fri 6 Aug, 11:59 pm'],
                'Before next week, save your trend map and the area greening and browning for your tile, and the amplitude and peak timing for at '
                'least two land covers. Next week brings in rainfall and drought. Submit your AT1 report by Friday the sixth of August at 11:59 pm.')),
])
W[4] = dict(name='Climate and hydrology drivers', slides=[
 (2, 1, title(4, '11 August', '11 August', 'Climate and hydrology drivers', 'Rainfall, drought, surface temperature and evapotranspiration', 'Prac 03')),
 (2, 2, glance([('Lecture', 'Rainfall anomalies, drought indices, LST and ET', 'Wed 11 Aug'), ('Lab', 'Rainfall anomalies and drought indices (Activities 3.1–3.2)', 'Prac 03'),
                ('Lab', 'Land surface temperature and evapotranspiration (Activity 3.3)', 'Prac 03'), ('Next', 'Land cover mapping in Week 5 (AT2 topic B; AT4)', 'Prac 04')],
               'Week 4 links vegetation condition to its climate and water drivers. The lecture covers rainfall anomalies, drought indices, land surface '
               'temperature and evapotranspiration. In the lab, Prac 03 applies them to your focus year. Keep your results: they are the climate drivers in your final oral, assessment four.')),
 (2, 10, {}), (2, 11, {}),
 (3, 13, {'script_sub': [("This afternoon's prac links vegetation to the surface energy balance.", "This week's prac also links vegetation to the surface energy balance."),
                         ('ENV506 students extend this in their magazine article.', 'Both help explain the drivers of change in your tile, which your final oral discusses.'),
                         ("So land surface temperature from Landsat's thermal band, computed with the method of Ermida and colleagues, and MODIS evapotranspiration, from Mu and colleagues, both help explain vegetation condition. Both help explain the drivers of change in your tile, which your final oral discusses.",
                          "So land surface temperature, from Landsat's thermal band (Ermida and colleagues show how it is estimated) and from MODIS, and MODIS evapotranspiration, from Mu and colleagues, help explain vegetation condition and the drivers of change in your tile, which your final oral discusses.")]}),
 (2, 13, {'text': {'From prac to magazine article (AT3)': 'From pracs to the drivers in AT4',
                   "Today's outputs become the figures and story of AT3, due Fri 13 Nov.": 'Your Prac 02–03 outputs explain the drivers of change in AT4.'},
          'images': {'image-13-1.png': os.path.join(FIG, 'w4_element3_2027.png')},
          'script': 'Your work in Prac 02 and 03 is the evidence for the drivers part of your final oral, assessment four. The trend map and seasonality from Prac 02 '
                    'show how vegetation condition changed. The rainfall anomalies, drought indices, surface temperature and evapotranspiration from Prac 03 '
                    'show what the climate and water balance were doing at the same time. In your oral you test how far the change is associated with these drivers, '
                    'and later with fire and clearing, and report effect sizes with their uncertainty.'}),
 (2, 16, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (2, 17, before(['Save your rainfall anomaly and VCI/VHI for your focus year', 'AT1 feedback comes back by Fri 20 Aug',
                 'Skim Prac 04: you will draw training polygons'],
                'Before next week, save your rainfall anomaly and vegetation health index for your focus year. '
                'And skim Prac 04, because next week you will draw your own training polygons for land cover mapping: the map you present in your final oral, assessment four.')),
])
W[5] = dict(name='Land cover and landscape pattern', slides=[
 (3, 1, title(5, '18 August', '18 August', 'Land cover and landscape pattern', 'Classification, accuracy and landscape metrics', 'Prac 04')),
 (3, 2, glance([('Lecture', 'Classification, accuracy assessment and landscape metrics', 'Wed 18 Aug'), ('Lab', 'Land cover mapping of your tile: Random Forest and SVM (Activity 4.1 steps 1–8)', 'Prac 04'),
                ('Lab', 'Your own polygons, accuracy and landscape metrics (4.1 steps 9–12, 4.2)', 'Prac 04'),
                ('Task', 'Groups for AT2 and AT3 formed; AT1 feedback by Fri 20 Aug', 'AT2/AT3')],
               'Week 5 is about land cover and landscape pattern. The lecture covers machine learning classification, how to test the accuracy of a map, '
               'and how to measure its pattern with landscape metrics. In the lab you classify your own tile, draw your own training polygons and calculate '
               'landscape metrics: this map is the land cover part of your final oral, assessment four. You also form your groups for assessments two and three, and your AT1 feedback comes back this Friday. '
               'Next week is the semester break.')),
 (3, 3, {}),
 (3, 4, {'script_sub': [('A decision tree, such as CART, splits one variable at a time', 'A decision tree, the building block of random forest, splits one variable at a time')]}),
 (3, 5, {'script_sub': [('In Prac 04 you compare random forest with CART and SVM on your own tile.', 'In Prac 04 you compare random forest with SVM on your own tile.')]}), (3, 6, {}), (3, 7, {'script_sub': [('Rows are what the map says; columns are the truth.', "Rows are what the map says; columns are the truth, as in Olofsson and colleagues. Earth Engine's Console prints it the other way round, with the reference in the rows, so check which way round your matrix is."), ('Pontius and Millones argue against the kappa statistic, so we do not use it in this unit.', "Pontius and Millones argue that the kappa statistic adds little, so in this unit kappa is printed only for comparison: judge a map by its overall, user's and producer's accuracy.")]}),
 (3, 8, {'script_sub': [('In your assessments, report the adjusted area and its interval, not just the pixel count. That interval is the uncertainty you will carry into later parts of AT4.',
                         'In Activity 4.3 you do this for your own map: you label a stratified random sample of points from imagery, and the script prints the adjusted areas and accuracies with their intervals. In your AT4 oral, report the adjusted area and its interval, not just the pixel count.')]}), (3, 9, {}), (3, 10, {}),
 (3, 11, {'script_sub': [('Remember grain from Day 1.', 'Remember grain from Week 1.')]}),
 (3, 12, {}), (3, 15, {}), (3, 16, {}),
 (4, 10, {'text': {'AT1 this afternoon': 'The group project (AT2 + AT3)', '3:30': '2–3', 'in class today': 'per group',
                   'Your own transition matrix (export it this morning)': 'Topic A seasonality and drought (Pracs 02–03), B land cover (Prac 04), C change (Prac 05)',
                   'Short answers: what changed, which transitions you trust, why': 'AT2: group presentation to the class, 15 min, Week 8 class (20 %)',
                   'ENV306 400–500 words · ENV506 500–700 words': 'AT3: your own report comparing two methods: ENV306 1000, ENV506 1500 words ± 10 % (20 %)',
                   'No generative AI · lockdown Learnline or paper': 'AT2 slides and AT3 report both due Fri 17 Sep'},
          'script': 'This week you join a group of two or three for the group project, which has two parts. Your group chooses one topic: A, seasonality '
                    'and drought; B, land cover and landscape pattern; or C, land cover change. Each member analyses it in their own tile. In assessment two, your group gives '
                    'a fifteen-minute presentation to the class in the Week 8 class: ten minutes presenting and five minutes of questions, with harder questions for ENV506 students. ENV306 and ENV506 students form separate groups. In assessment three, you write your own report, of one thousand words for ENV306 or fifteen hundred words for ENV506, plus or minus ten percent, citing at least five recent articles from top-quartile journals for ENV306 or ten for ENV506, '
                    'on your tile, comparing two methods. Both are submitted on Friday the seventeenth of September. Groups and the running order are posted in Learnline this Friday.'}),
 (3, 17, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (3, 18, before(['Export your land cover map and error matrix (AT4)', 'Note two landscape metrics for your tile',
                 'Group topic chosen · Break 23–27 Aug'],
                'Before next week, export your land cover map and error matrix, and note two landscape metrics for your tile: you present them in your final oral, assessment four. '
                'Read your AT1 feedback, which comes back by Friday the twentieth of August, and agree your topic and slides with your group. '
                'Next week is the semester break, twenty-third to twenty-seventh of August: there is no class. We meet again on Wednesday the first of September.')),
])
W[6] = dict(name='Change detection', slides=[
 (4, 1, title(6, '1 September', '1 September', 'Change detection', 'Transitions, uncertainty and your first results', 'Prac 05')),
 (4, 2, glance([('Lecture', 'Change detection: two dates, transition matrices and errors', 'Wed 1 Sep'), ('Lab', 'Prac 05: two-date change and your transition matrix (Activity 5.1)', ''),
                ('Lab', 'Group work for AT2 and AT3; all groups present in Week 8', 'AT2'), ('Next', 'LandTrendr and CCDC in the Week 7 lab', 'Prac 05')],
               'Week 6 is change detection. The lecture covers two-date change, the transition matrix and how map errors combine, and contrasts two-date change with the time series methods you use next week. In the first part of the lab you compare two years '
               'and build a transition matrix for your tile, the change part of your final oral. Your matrix is topic C for the group project. Groups present AT2 to the class in Week 8. '
               'LandTrendr and CCDC follow in the Week 7 lab.')),
 (4, 3, {'script_sub': [('You will use both approaches today.', 'You will use both approaches, this week and next.')]}),
 (4, 4, {'script_sub': [("This afternoon's assessment asks you to judge your own matrix critically.", 'Judge your own matrix critically before you use it.')]}),
 (4, 5, {'script_sub': [('For assessment one, think about which transitions you trust and why.', 'Before you present your matrix in your AT4 oral, decide which transitions you trust, and why. If your group topic is C, Activity 5.1 step 8 checks your change map against a random sample of points, which shows how much of the mapped change is real.')]}), (4, 9, {}),
 (4, 11, {'text': {'LandTrendr or CCDC: which uses every clear image?': 'Two 85 % maps with independent errors: how accurate is the change map?'},
          'script_sub': [('Which method, LandTrendr or CCDC, uses every clear image?', 'If each of two maps is eighty-five percent accurate and their errors are independent, about how accurate is the change map?'),
                         ('2. CCDC uses every clear observation; LandTrendr uses one composite value per year.', '2. About 72 % (0.85 × 0.85), and worse for rare transitions, where false change can outnumber real change.')]}), (4, 12, {}),
 (4, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (4, 14, before(['AT2 presentations in the Week 8 class, Wed 15 Sep', 'Read article review notes 2.3–2.4 for Week 7',
                 'Week 7 lab: LandTrendr, CCDC and land clearing'],
                'Before next week, agree your group\'s question and split the work; you present AT2 to the class in Week 8, on Wednesday the fifteenth of September. '
                'Everyone, read the article review notes 2.3 and 2.4. Next week you map disturbance history with LandTrendr and CCDC, and land clearing.')),
])
W[7] = dict(name='Disturbance history and land clearing', slides=[
 (5, 1, title(7, '8 September', '8 September', 'Disturbance history and land clearing', 'LandTrendr, CCDC and clearing in the Daly catchment', 'Prac 05 · Prac 06')),
 (5, 2, glance([('Lecture', 'Land clearing in northern Australia; time series change', 'Wed 8 Sep'), ('Lab', 'LandTrendr and CCDC, including regrowth (Activity 5.2)', 'Prac 05'),
                ('Lab', 'Land clearing: a known clearing at Claravale, then your tile', 'Prac 06'), ('Next', 'AT2 group presentations in the Week 8 class', 'AT2')],
               'Week 7 is about disturbance history and land clearing. The lecture covers time series change detection and land clearing in northern Australia. '
               'In the lab you map disturbance and regrowth over decades with LandTrendr and CCDC, then, in Prac 06, test clearing maps against a known, permitted clearing at Claravale on the Daly River, and map clearing in your own tile. '
               'Groups present AT2 to the class next week.')),
 (4, 6, {}), (4, 7, {'script_sub': [("like yesterday's seasonal curve", 'like the seasonal curve from Prac 02')]}),
 (4, 8, {'script_sub': [('Global products such as Hansen\'s forest loss map can confuse the two, which you explore tomorrow.',
                         'Global products such as Hansen\'s forest loss map can confuse the two, which you explore in Prac 06.')]}),
 (5, 7, {'script_sub': [('Notice the twenty hectare limit: smaller clearings were not assessed, and your prac maps clearings down to one hectare.', 'Notice the twenty hectare limit: smaller clearings were not assessed, and your prac maps clearings down to one hectare. If clearing is part two of your AT4 oral, Part D step 2 of Prac 06 estimates your cleared area from a random sample of points, with a confidence interval.')]}), (5, 8, {}), (5, 9, {'script_sub': [('Start with woody vegetation in 2018 from Dynamic World.', 'Start with woody vegetation from Dynamic World in the first composite year: 2019 in the teaching example.'), ('In the extension, you tune', 'In the ENV506 extension, you tune')]}),
 (4, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 19, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 20, before(['AT2 presentations next Wed 15 Sep, to the class', 'Finish Prac 05 Activity 5.2 and Prac 06 for your tile',
                 'Article review 2 (self-study): notes 2.1–2.4, before Week 9'],
                'Before next week, finish Activity 5.2 and Prac 06 for your own tile. Groups, your AT2 presentation is next Wednesday, to the class, between nine and one: fifteen minutes, ten presenting and five of questions. '
                'AT2 slides and AT3 reports are due on Friday the seventeenth of September. Article review 2, notes 2.1 to 2.4, is self-study: do it before the Week 9 class.')),
])
W[8] = dict(name='AT2 group presentations', slides=[
 (5, 1, title(8, '15 September', '15 September', 'AT2 group presentations', 'All groups present to the class, 9:00 am – 1:00 pm', 'AT2')),
 (5, 2, glance([('Class', 'No lecture: the whole session is AT2', 'Wed 15 Sep'), ('Task', 'AT2 group presentations, to the class (9:00 am – 1:00 pm)', 'AT2'),
                ('Due', 'AT2 slides and AT3 report, Fri 17 Sep, 11:59 pm', 'AT2/AT3'), ('Read', 'Article review 2 (self-study) before the Week 9 class', 'Notes 2.1–2.4')],
               'Week 8 has no lecture and no new prac. The whole session, from nine to one, is the AT2 group presentations: every group presents to the class, in the posted running order. '
               'AT2 slides and AT3 reports are due on Friday. Before the Week 9 class, do article review two as self-study.')),
 (4, 10, {'text': {'AT1 this afternoon': 'AT2 today', '3:30': '15', 'in class today': 'min per group',
                   'Your own transition matrix (export it this morning)': '10 minutes presenting, then 5 minutes of questions',
                   'Short answers: what changed, which transitions you trust, why': 'In the posted running order, to the class and one examiner',
                   'ENV306 400–500 words · ENV506 500–700 words': 'Each member is asked at least one question on their own results',
                   'No generative AI · lockdown Learnline or paper': 'AT2 slides and AT3 report both due Fri 17 Sep'},
          'script': 'Today every group presents AT2 to the class. Each group has fifteen minutes: ten minutes presenting, then five minutes of questions. '
                    'The examiner stops the presentation at ten minutes so that every group gets its turn, and asks each member at least one question on their own results; ENV506 members are also asked to evaluate a method choice or an alternative explanation. '
                    'Stay for the whole session, and ask the other groups questions. Submit your slides, the contribution statement and your AT3 report by Friday the seventeenth of September at 11:59 pm.'}),
 (5, 20, before(['Article review 2 (self-study): notes 2.1–2.4, then 3.3 and the Prac 07 "Read first" box', 'AT2 slides and AT3 report due Fri 17 Sep',
                 'Week 9 lab: fire regime (Prac 07)'],
                'Before next week, do article review two as self-study: notes 2.1 to 2.4, with the claim, a strength, a limitation and a question for each article in your results log, and post one question in the Learnline discussion board. Then read note 3.3 and the Read first box in Prac 07 on fire. Submit the AT2 slides, the contribution statement and your AT3 report '
                'by Friday the seventeenth of September at 11:59 pm. Next week you describe the fire regime of your tile.')),
])
W[9] = dict(name='Fire regime', slides=[
 (5, 1, title(9, '22 September', '22 September', 'Fire regime', 'Burn severity, frequency and seasonality', 'Prac 07')),
 (5, 2, glance([('Lecture', 'Fire regimes of north Australian savannas', 'Wed 22 Sep'), ('Lab', 'Burn severity with dNBR (Activities 7.1, 7.1b)', 'Prac 07'),
                ('Lab', 'Fire frequency and season in your tile (Activity 7.2)', 'Prac 07'), ('Task', 'Book your AT4 oral slot by Fri 1 Oct', 'AT4')],
               'Week 9 is about fire. The lecture covers fire seasonality, burn severity and fire management in north Australian savannas. In the lab, Prac 07 '
               'describes the fire regime of your tile: the fire option in your AT4 oral. Book your AT4 oral slot by Friday the first of October.')),
 (6, 3, {'text': {'Article review 2: fire and clearing': 'Article review 2 (self-study): fire and clearing'},
          'script': 'Article review two was self-study before this class: four articles on fire management and land clearing in northern Australia. We start with the questions you posted in the discussion board. Keep these papers in mind today: they connect the clearing you mapped in Prac 06, and the fire regime you map in Prac 07, to policy and management.\n\nSources: Evans and Russell-Smith, 2020; Edwards et al., 2021; Edwards et al., 2018; Thomas et al., 2024'}),
 (5, 10, {}), (5, 11, {}),
 (5, 12, {'script_sub': [('In AT4 Part 3, you compare NT season classes with Key and Benson.', 'If you present fire in your AT4 oral, say which severity classes you used and why: NT classes or Key and Benson.')]}),
 (5, 13, {}), (5, 14, {}), (5, 15, {}),
 (5, 16, {'script_sub': [('In AT4 Part 3, you check MODIS against the ESA FireCCI product and discuss what each misses.', 'If you present fire in your AT4 oral, check MODIS against the ESA FireCCI product and say what each misses.')]}),
 (5, 17, {'text': {'Why does smooth water look dark in SAR?': 'Why does NBR use the SWIR2 band?'},
          'script': 'Check your understanding. Why does the burn ratio use the short-wave infrared two band? NDVI drops in 2019 and recovers in 2020: fire or clearing? And why might the Key and Benson classes mislead in Territory savanna? ANSWERS: 1. Fire removes green leaves and exposes char and soil: NIR falls and SWIR2 rises, so NBR falls sharply and dNBR measures the change. 2. Most likely fire: clearing would stay low the next year. 3. They were calibrated in US forests; savanna has open canopy and grass fuels, so the same dNBR means different tree damage.'}),
 (5, 18, {'script_sub': [("For radar, watch the ARSET introduction to SAR and ESA's short Sentinel-1 video.", "To prepare for next week's radar lecture, watch the ARSET introduction to SAR and ESA's short Sentinel-1 video.")]}),
 (5, 19, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 20, before(['Finish Prac 07 for your tile', 'Watch the recorded Week 10 lecture; read the Prac 08 "Read first" box',
                 'Book your AT4 oral slot by Fri 1 Oct'],
                'Before next week, finish Prac 07 for your tile. Week 10 has a guest lecture, so watch the recorded Week 10 lecture on radar and lidar before class, and read the Read first box in Prac 08. '
                'Book your AT4 oral slot in Learnline by Friday the first of October.')),
])
W[10] = dict(name='Radar and lidar: floods, canopy structure and sensor fusion', slides=[
 (6, 1, dict(title(10, '29 September', '29 September', 'Radar and lidar', 'Recorded lecture: Sentinel-1 floods, GEDI canopy structure and sensor fusion', 'Guest lecture (live) · Prac 08'), script='Week 10, Wednesday 29 September. This is the recorded lecture for Week 10, in two parts: first synthetic aperture radar and how it sees water and floods, then lidar, canopy structure and how to combine sensors. The live lecture slot this week is a guest lecture, so watch this recording before class. Each slide has a short voice-over like this one. Press play on the speaker icon in the bottom right corner to listen.')),
 (6, 2, glance([('Lecture', 'Guest lecture (live, 9:00 am). This recording: radar, then lidar', 'Wed 29 Sep'), ('Lab', 'Sentinel-1 flood mapping (Activity 8.1)', 'Prac 08'),
                ('Lab', 'GEDI lidar and sensor fusion (Activities 8.2–8.3)', 'Prac 08'), ('Task', 'Book your AT4 oral slot by Fri 1 Oct', 'AT4')],
               'Week 10 adds the two other sensor families. The live lecture slot is a guest lecture, so this recording covers both: radar, which sees water through cloud, and lidar, which measures canopy height. In the lab, Prac 08 maps a flood with Sentinel-1, explores GEDI lidar, and combines optical, radar and lidar data to map canopy height. At the end of the lab you run a tile check. Tiles differ: most are savanna woodland, some have floodplain, a few reach the coast. Part four of your AT4 oral uses the one option your tile permits: radar, lidar, surface water and wetlands, mangroves, or habitat suitability from next week. Book your AT4 oral slot by Friday.')),
 (5, 3, {}),
 (5, 4, {'script_sub': [('These four mechanisms explain most of what you see next week.', 'These four mechanisms explain most of what you see in Prac 08.')]}),
 (5, 5, {}), (6, 4, {}), (6, 5, {}), (6, 6, {}), (6, 7, {}), (6, 8, {}), (7, 6, {'script_sub': [('In Activity 8.3, you combine Sentinel-1 and Sentinel-2 to map wetlands and mangroves and check them against these products.', 'Prac 08 uses two other maps instead. Activity 8.6 measures the 2015 to 2016 dieback with one consistent record, Landsat NDVI, inside Giri\'s mangrove extent for about 2000, and checks how far that map agrees with the WorldCover 2021 mangrove class. The two maps were made in different ways, so their difference is not a change estimate. Activity 8.5 maps surface water and wetlands.')]}), (6, 12, {}),
 (5, 6, {'script_sub': [('You will use GEDI on Tuesday to map canopy height.', 'You will use GEDI in Prac 08 to map canopy height.')]}),
 (7, 7, {'script_sub': [('Recall from Friday that GEDI records a waveform for each footprint.', 'Recall that GEDI records a waveform for each footprint.')]}),
 (7, 8, {}), (7, 9, {'script_sub': [('then predict height at ten metres across your tile.', 'then predict height at ten metres across the study area, and later across your tile.'), ('Hold back some footprints to test the model, and report the error and R squared.', 'Hold back whole five-kilometre blocks of footprints to test the model, and report the error and R squared. Footprints along a track are only about sixty metres apart, so testing on footprints picked at random, next to training footprints, makes the model look better than it is.')]}),
 (7, 10, {'script_sub': [('In AT4 Part 4, you show what radar and lidar add to your optical results.', 'If radar or lidar is your AT4 option, you show what it adds to your optical results.')]}), (7, 11, {}),
 (7, 12, {'text': {'Log-ratio of +6 dB: how much brighter?': 'What does rh98 measure in a GEDI footprint?'},
          'script_sub': [('A log-ratio of plus six decibels: how much brighter is the surface?', 'What does rh98 measure in a GEDI footprint?'),
                         ('1. About four times brighter (each +3 dB doubles power).', '1. The height below which 98 % of the returned energy lies: close to the top of the canopy.')]}),
 (6, 13, {}), (7, 13, {}),
 (6, 14, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (7, 14, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (6, 15, before(['Tile check done; your AT4 option chosen and started', 'Upload the Gouldian finch records for Prac 09',
                 'Article review 3; book your AT4 slot'],
                'Before next week, finish the tile check and start the AT4 option your tile permits: radar, Activity 8.1 step 8; lidar, Activity 8.4; surface water, Activity 8.5 steps 8 and 9; or mangroves, Activity 8.6 steps 6 and 7, for coastal tiles. Do the teaching examples of Activities 8.5 and 8.6 too. '
                'Then download the Gouldian finch records from the Atlas of Living Australia and upload them to Earth Engine, Prac 09 Activity 9.1 steps 1 to 13. Start early, because the Atlas emails the file. Without the asset you cannot run the model in class. '
                'Do Article review 3 as self-study: read the three articles with notes 3.1 to 3.3, and post one question in the Learnline discussion board. Book your AT4 oral slot by Friday the first of October, and read your AT2 and AT3 feedback, which comes back the same day.')),
])
W[11] = dict(name='Species distribution modelling, and preparing for AT4', slides=[
 (8, 1, dict(title(11, '6 October', '6 October', 'Species distribution modelling', 'Habitat suitability, spatial validation and your AT4 oral', 'Article review 3 · Prac 09 · AT4'))),
 (8, 2, glance([('Lecture', 'Species distribution models; preparing your AT4 oral', 'Wed 6 Oct'), ('Lab', 'Gouldian finch model: Random Forest and Maxent (Activities 9.1–9.2)', 'Prac 09'),
                ('Lab', 'Preparing your AT4 oral (12:00–1:00)', 'AT4'), ('After class', 'Your species in your tile (Activity 9.3)', 'AT4')],
               'Week 11 is the last teaching week. The lecture introduces species distribution models: presence records, background points, two algorithms and honest validation. '
               'In the lab, Prac 09 models habitat for the Gouldian finch. After class you can run it for your assigned species in your tile: habitat suitability is one of the options for part four of your AT4 oral, and it suits any tile. The last hour of the lab is for preparing your oral.')),
 (8, 3, {}),
 (8, 4, {'script_sub': [("The other two articles link to today's prac.", 'The other two articles link to Prac 09.'),
                        ('Einoder and colleagues, which you met on Friday, show', 'Einoder and colleagues, which you met in Week 9, show'),
                        ('In the jigsaw, ask: which remote sensing variables', 'As you read them, ask: which remote sensing variables')]}),
 (8, 5, {}), (8, 6, {}),
 (8, 7, {}),
 (8, 8, {}),
 (8, 9, {'script_sub': [('AT4 elective (a) requires spatial-block cross-validation.', 'If habitat suitability is your AT4 option, report the spatial-block AUC for your species.')]}),
 (8, 10, {}), (8, 11, {}), (8, 12, {}),
 (8, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (10, 3, {'text': {'Six parts, one argument': 'AT4: five parts, one oral', 'Every part feeds the synthesis and a recommendation.': 'Every part leads to your recommendation.'},
          'images': {'image-3-1.png': os.path.join(FIG, 'elements_2027.png')},
          'script': 'Your final oral, assessment four, is fifteen minutes on your own tile: ten minutes presenting, five minutes of questions. ENV506 students get one extra question that asks them to evaluate an alternative method or dataset. Present five parts. '
                    'One, your land cover map with its area-adjusted accuracy and class areas from Activity 4.3, and how your tile changed. Two, clearing or fire in your tile. '
                    'Three, the drivers: climate, with your focus-year rainfall anomaly and at least one drought index, and that clearing or fire. If your group topic covered part one or part three, show how you improved that work with your AT2 and AT3 feedback. Four, the one option your tile permits: radar, lidar, surface water and wetlands, mangroves, or habitat suitability for your assigned species. Run the tile check in Prac 08 to choose, and say why it suits your tile. Five, your recommendation for land managers, and how far it can be relied on. '
                    'Use up to eight slides, and upload them by nine on the morning of your oral.' + FIGNOTE}),
 (10, 5, {'images': {'image-5-1.png': os.path.join(FIG, 'uncertainty_2027.png')}, 'text': {'The interval from Part 1 should still be there in Part 6. (Olofsson et al., 2014)': 'The interval from your map should still be there in your recommendation. (Olofsson et al., 2014)'},
          'script': 'Uncertainty does not disappear between parts. If your cleared area is eight hundred and sixty hectares plus or minus one hundred and twenty, that interval '
                    'should still be visible when you give your recommendation. Olofsson and colleagues show how to estimate area with confidence intervals; the Prac 04c script gives you these intervals for your land cover map and, where you use them, your change and clearing maps. '
                    'A recommendation that ignores uncertainty is weaker than one that says how sure you are.\n\nSources: Olofsson et al., 2014' + FIGNOTE}),
 (10, 7, {'script_sub': [('Check every map before you submit.', 'Check every map before your oral.')]}),
 (10, 8, {'images': {'image-8-1.png': os.path.join(FIG, 'evidence_2027.png')},
          'script': 'Your oral should move from evidence to a recommendation. Summarise what parts one to four show. Say how certain each finding is, using accuracies, '
                    'confidence intervals and limitations. Where it helps, compare your tile with your group\'s tiles from AT2. Lay out the options for land managers, '
                    'make a clear recommendation, and say what should be monitored next.' + FIGNOTE}),
 (10, 11, {'text': {'Final checklist': 'AT4 checklist', 'Numbers agree across parts and figures': 'Numbers agree across slides; changes since AT2–AT3 explained',
                    'References current and verifiable; within word limit': 'Up to 8 slides; rehearsed to 10 minutes',
                    'No restricted data in any public repository': 'Laptop signed in; saved scripts ready to open'},
           'script': 'Before your oral, run through this checklist. Your numbers agree across your slides, and if a number has changed since AT2 or AT3, for example after you acted on your feedback, you can say why. Uncertainty is carried into '
                     'your recommendation. Every figure has your student ID and TILE ID. You have up to eight slides and you have rehearsed to ten minutes. And your laptop is signed in, '
                     'with your saved scripts ready to open, because the examiner will ask you to explain one step. Thank you for a great semester, and good luck.'}),
 (10, 12, {'text': {OLD_CREDIT: CREDIT, 'Revisit the videos listed in Days 1–9 for each method.': 'Revisit the videos listed in the Week 1–10 decks for each method.',
                    'Assessment details and rubric: Learnline, Assessments module.': 'Assessment details and marking guides: Learnline, Assessments module.'}, 'script': REFS}),
 (8, 14, dict(before(['Your AT4 option for your tile (habitat: Prac 09 Activity 9.3)', 'AT4 oral Wed 13 or 20 Oct, 9:00 am – 1:30 pm (your booked slot)',
                 'Upload your AT4 slides by 9:00 am on your oral day'],
                'Before your oral, finish the AT4 option your tile permits. If it is habitat suitability, run Prac 09 Activity 9.3 for your assigned species in your tile. Use your AT2 and AT3 feedback to improve your results. There are no more classes. '
                'Your AT4 oral is in your booked slot on Wednesday the thirteenth or the twentieth of October: upload your slides by nine that morning and bring your laptop with your saved scripts.'), title_text='Before your AT4 oral')),
])
