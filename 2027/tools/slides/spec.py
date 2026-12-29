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
                ('Lab', 'Earth Engine interface; image management, rectification, registration (Activity 1.1)', 'Prac 01'),
                ('Lab', 'Enhancement and transformation (Activity 1.2)', 'Prac 01')],
               'Welcome to Week 1. This week you set up Google Earth Engine and learn the image processing ideas that every later prac depends on. '
               'In the lecture we look at landscape ecology and the three families of sensors. In the lab you sign up for Earth Engine, work through '
               'the interface and how images are managed, corrected and lined up, and then enhance and transform images. Next week you meet '
               'vegetation indices and receive your own study tile in the Daly River catchment.')),
 (1, 3, {}), (1, 4, {}),
 (1, 5, {'script_sub': [('This week we start with optical data.', 'The first weeks use optical data; radar and lidar come in Weeks 9 and 10.')]}),
 (1, 6, {}), (1, 7, {}), (1, 8, {}),
 (1, 9, {'script_sub': [('which you will do on Day 4.', 'which you will do in Week 6.')]}),
 (1, 10, {}),
 (1, 13, {'text': {'The Earth Engine pattern you will use all week': 'The Earth Engine pattern you will use every week'},
          'script_sub': [('Almost every script this week follows the same pattern.', 'Almost every script in this unit follows the same pattern.')]}),
 (1, 16, {}),
 (1, 17, {'script_sub': [('These free videos support today.', 'These free videos support this week.'),
                         ('before Day 2 if you are new to coding.', 'before Week 2 if you are new to coding.')]}),
 (1, 18, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (1, 19, before(['Save your Prac 01 scripts in your Owner repository', 'Finish Prac 01 Activity 1.2',
                 'Read article review notes 1.1–1.3 (Foody; Ma et al.; Skidmore et al.)'],
                'Before next week, save your Prac 01 scripts in your Owner repository, and finish Activity 1.2 if you did not get through it. '
                'Read the article review notes for the first three articles: Foody, Ma and colleagues, and Skidmore and colleagues. '
                'The Week 2 lab includes a jigsaw discussion of those papers. See you then.')),
])
W[2] = dict(name='Vegetation dynamics and your study tile', slides=[
 (1, 1, title(2, '28 July', '28 July', 'Vegetation dynamics and your study tile', 'NDVI, phenology and the Daly monitoring scenario', 'Prac 01 · prac00 · Article review 1')),
 (1, 2, glance([('Lecture', 'Vegetation dynamics; the Daly monitoring scenario and your project', 'Wed 28 Jul'), ('Lab', 'Run prac00 to get your study tile (Activity 1.0)', 'prac00'),
                ('Lab', 'Vegetation dynamics with NDVI and EVI (Activity 1.3)', 'Prac 01'), ('Lab', 'Article review 1: jigsaw', 'Notes 1.1–1.3')],
               'Welcome to Week 2. The lecture covers vegetation dynamics and the Daly River catchment monitoring scenario that frames your project. '
               'In the lab you run the prac zero script, which gives you your own study tile. Keep that tile: your whole project is about it. '
               'ENV506 students also form their project groups in this lab and choose their group question. Then you build an NDVI time series, '
               'and the lab ends with the first article review, run as a jigsaw.')),
 (1, 11, {}), (1, 12, {}),
 (1, 14, {'script_sub': [('It also gives you your assessment years and other settings.', 'It also gives you your project years and other settings.'), ('Save the script in your repository and run it at the start of each session.', 'Save the script in your repository; every later script works out the same tile from your student number.')]}),
 (1, 15, {'script_sub': [('Most of what you do this week sits in the two top classes. This is also one of the readings for tomorrow\'s article review.',
                          'Most of what you do in this unit sits in the two top classes. This is also one of the readings for this week\'s article review.')]}),
 (2, 3, {}),
 (1, 18, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (1, 19, before(['Copy your TILE_ID and prac00 values into your results log', 'Finish Prac 01 Activity 1.3 step 5 for your tile',
                 'ENV506: draft your AT1 proposal (due Fri 6 Aug)'],
                'Before next week, copy your TILE ID and the other values from prac zero into the first lines of your results log. Finish step 5 of Activity 1.3 '
                'for your own tile. ENV506 students, start drafting your project proposal, assessment one, which is due on Friday the sixth of August.')),
])
W[3] = dict(name='Vegetation condition: trends and seasonality', slides=[
 (2, 1, title(3, '4 August', '4 August', 'Vegetation condition', 'Trends and seasonality', 'Prac 02')),
 (2, 2, glance([('Lecture', 'Greening and browning; trends and seasonality', 'Wed 4 Aug'), ('Lab', "Vegetation condition trends: Sen's slope, Mann–Kendall (Activity 2.1)", 'Prac 02'),
                ('Lab', 'Seasonality: harmonic regression (Activity 2.2)', 'Prac 02'), ('Due', 'ENV506: AT1 project proposal, Fri 6 Aug, 11:59 pm', 'AT1')],
               'Week 3 is about vegetation condition. The lecture covers greening and browning, and how to measure long-term trends and seasonality. '
               "In the lab, Prac 02 measures trends with Sen's slope and the Mann Kendall test, then seasonality with harmonic regression. "
               'Everything you do for your own tile this week is evidence for your project. ENV506 students, your project proposal is due this Friday.')),
 (2, 4, {}), (2, 5, {}), (2, 6, {}), (2, 7, {}), (2, 8, {}), (2, 9, {}),
 (2, 12, {'script_sub': [('In your magazine article, do not just report greening.', 'In your project, do not just report greening.')]}), (2, 14, {}), (2, 15, {}),
 (2, 16, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (2, 17, before(['Save your trend map and greening/browning areas', 'Save amplitude and peak timing for two land covers',
                 'ENV506: submit AT1 by Fri 6 Aug, 11:59 pm'],
                'Before next week, save your trend map and the area greening and browning for your tile, and the amplitude and peak timing for at '
                'least two land covers. Next week brings in rainfall and drought. ENV506 students, submit your project proposal by Friday the sixth of August at 11:59 pm.')),
])
W[4] = dict(name='Climate and hydrology drivers', slides=[
 (2, 1, title(4, '11 August', '11 August', 'Climate and hydrology drivers', 'Rainfall, drought, surface temperature and evapotranspiration', 'Prac 03 · Project workshop')),
 (2, 2, glance([('Lecture', 'Rainfall anomalies, drought indices, LST and ET', 'Wed 11 Aug'), ('Lab', 'Rainfall anomalies and drought indices (Activities 3.1–3.2)', 'Prac 03'),
                ('Lab', 'Land surface temperature and evapotranspiration (Activity 3.3)', 'Prac 03'), ('Lab', 'Project workshop: from results to figures', 'Project')],
               'Week 4 links vegetation condition to its climate and water drivers. The lecture covers rainfall anomalies, drought indices, land surface '
               'temperature and evapotranspiration. In the lab, Prac 03 applies them to your focus year, the climate evidence for Element 3 of your project. '
               'The lab ends with a workshop in which ENV506 groups plan the figures their project needs.')),
 (2, 10, {}), (2, 11, {}),
 (3, 13, {'script_sub': [("This afternoon's prac links vegetation to the surface energy balance.", "This week's prac also links vegetation to the surface energy balance."),
                         ('ENV506 students extend this in their magazine article.', 'Both are evidence for Element 3, the drivers of change in your tile.')]}),
 (2, 13, {'text': {'From prac to magazine article (AT3)': 'From pracs to project Element 3',
                   "Today's outputs become the figures and story of AT3, due Fri 13 Nov.": 'Your Prac 02–03 outputs are the evidence for the drivers of change.'},
          'images': {'image-13-1.png': os.path.join(FIG, 'w4_element3_2027.png')},
          'script': 'Your work in Prac 02 and 03 is the evidence for Element 3 of your project: the drivers of change. The trend map and seasonality from Prac 02 '
                    'show how vegetation condition changed. The rainfall anomalies, drought indices, surface temperature and evapotranspiration from Prac 03 '
                    'show what the climate and water balance were doing at the same time. Element 3 tests how far the change is associated with these drivers, '
                    'and later with fire and clearing, and reports effect sizes with their uncertainty.'}),
 (3, 14, {'text': {'AT3 workshop: what makes a strong article': 'Project workshop: plan your figures together',
                   'Write for land managers. Every figure makes one point.': 'Same figures for every tile, so the group can compare them.'},
          'images': {'image-14-1.png': os.path.join(FIG, 'w4_figplan_2027.png')},
          'script': 'In the workshop, ENV506 groups agree the maps, charts and tables each member will make. Use the same figure types, years, classes and colours '
                    'for every tile, so that in AT3 your group can put its tiles side by side and compare them. Make every figure make one point, and label it '
                    'with your student ID and TILE ID. The assessment details describe what each task needs.'}),
 (2, 16, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (2, 17, before(['Save your rainfall anomaly and VCI/VHI for your focus year', 'Write down your group\'s figure plan',
                 'Skim Prac 04: you will draw training polygons'],
                'Before next week, save your rainfall anomaly and vegetation health index for your focus year, and write down the figure plan your group agreed. '
                'And skim Prac 04, because next week you will draw your own training polygons for land cover mapping: the baseline map for Element 1 of your project.')),
])
W[5] = dict(name='Land cover and landscape pattern', slides=[
 (3, 1, title(5, '18 August', '18 August', 'Land cover and landscape pattern', 'Classification, accuracy and landscape metrics', 'Prac 04')),
 (3, 2, glance([('Lecture', 'Classification, accuracy assessment and landscape metrics', 'Wed 18 Aug'), ('Lab', 'Land cover mapping of your tile: RF, CART, SVM (Activity 4.1 steps 1–8)', 'Prac 04'),
                ('Lab', 'Your own polygons, accuracy and landscape metrics (4.1 steps 9–12, 4.2)', 'Prac 04'),
                ('Due', 'ENV506: AT1 feedback by Fri 20 Aug; book your AT2 slot by then', 'AT2')],
               'Week 5 is about land cover and landscape pattern. The lecture covers machine learning classification, how to test the accuracy of a map, '
               'and how to measure its pattern with landscape metrics. In the lab you classify your own tile, draw your own training polygons and calculate '
               'landscape metrics: this is the baseline, Element 1, of your project. ENV506 students, your proposal feedback comes back this Friday, '
               'and you book your oral defence slot by then. Next week is the semester break.')),
 (3, 3, {}), (3, 4, {}), (3, 5, {}), (3, 6, {}), (3, 7, {}),
 (3, 8, {'script_sub': [('In your assessments, report the adjusted area and its interval, not just the pixel count. That interval is the uncertainty you will carry into later parts of AT4.',
                         'In your project, report the adjusted area and its interval, not just the pixel count. That interval is the uncertainty you carry into every later element.')]}), (3, 9, {}), (3, 10, {}),
 (3, 11, {'script_sub': [('Remember grain from Day 1.', 'Remember grain from Week 1.')]}),
 (3, 12, {}), (3, 15, {}), (3, 16, {}),
 (3, 17, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (3, 18, before(['Export your land cover map and error matrix (Element 1)', 'Note two landscape metrics for your tile',
                 'ENV506: book your AT2 slot by Fri 20 Aug · Break 23–27 Aug'],
                'Before next week, export your land cover map and error matrix, and note two landscape metrics for your tile: they are Element 1 of your project. '
                'ENV506 students, read your proposal feedback and book your fifteen-minute oral defence slot in Learnline by Friday the twentieth of August. '
                'Next week is the semester break, twenty-third to twenty-seventh of August: there is no class. We meet again on Wednesday the first of September.')),
])
W[6] = dict(name='Change detection', slides=[
 (4, 1, title(6, '1 September', '1 September', 'Change detection', 'Transitions, uncertainty and your first results', 'Prac 05')),
 (4, 2, glance([('Lecture', 'Change detection: transitions, LandTrendr and CCDC', 'Wed 1 Sep'), ('Lab', 'Bi-temporal change and your transition matrix (Activity 5.1)', 'Prac 05'),
                ('Lab', 'ENV506: your AT2 first results and methods summary', 'AT2'), ('Next', 'LandTrendr and CCDC in the Week 7 lab', 'Prac 05')],
               'Week 6 is change detection. The lecture introduces bi-temporal change and time series methods. In the first part of the lab you compare two years '
               'and build a transition matrix for your tile. ENV506 students then check their first results for the oral defence, which starts next week. '
               'LandTrendr and CCDC follow in the Week 7 lab.')),
 (4, 3, {'script_sub': [('You will use both approaches today.', 'You will use both approaches, this week and next.')]}),
 (4, 4, {'script_sub': [("This afternoon's assessment asks you to judge your own matrix critically.", 'Judge your own matrix critically before you use it.')]}),
 (4, 5, {'script_sub': [('For assessment one, think about which transitions you trust and why.', 'Before you report change in your project, decide which transitions you trust, and why.')]}), (4, 9, {}),
 (4, 10, {'text': {'AT1 this afternoon': 'ENV506 AT2: your oral defence', '3:30': '15 min', 'in class today': '10 presenting, 5 questions',
                   'Your own transition matrix (export it this morning)': 'Your methods for all six elements, updated after the AT1 feedback',
                   'Short answers: what changed, which transitions you trust, why': 'First results: your Element 1 map and error matrix, plus one result from Pracs 01–04 or Activity 5.1',
                   'ENV306 400–500 words · ENV506 500–700 words': 'Questions: justify a method, open your script and explain one step',
                   'No generative AI · lockdown Learnline or paper': 'Wed 8, 15 or 22 Sep, 10 am – 1 pm · methods summary by 9:00 am'},
          'script': 'ENV506 students: your oral defence, assessment two, runs during the lab in Weeks 7, 8 and 9, in a fifteen-minute booked slot on your group\'s day. '
                    'For ten minutes you present your question, your methods for all six elements, updated after your proposal feedback, your first results, and what you will do next. '
                    'Your first results are your Element 1 map and its error matrix, and one other result made with a method taught by this week: Pracs 01 to 04, or Activity 5.1 of Prac 05. '
                    'Your transition matrix from this week can be that result. For five minutes the examiner questions you: you justify one method against an alternative, '
                    'and you open your saved script and explain one step. Submit your one-page methods summary in Learnline by nine on the morning of your defence.'}),
 (4, 11, {}), (4, 12, {}),
 (4, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (4, 14, before(['ENV506 groups 1–3: AT2 next Wed 8 Sep', 'Read article review notes 2.3–2.4 for Week 7',
                 'Week 7 lab: LandTrendr, CCDC and land clearing'],
                'Before next week: ENV506 groups 1 to 3, your oral defence is next Wednesday, so bring your saved scripts and results log, and submit your methods summary by nine that morning. '
                'Everyone, read the article review notes 2.3 and 2.4. Next week you map disturbance history with LandTrendr and CCDC, and land clearing.')),
])
W[7] = dict(name='Disturbance history and land clearing', slides=[
 (5, 1, title(7, '8 September', '8 September', 'Disturbance history and land clearing', 'LandTrendr, CCDC and clearing in the Daly catchment', 'Prac 05 · Prac 06 · ENV506 AT2, groups 1–3')),
 (5, 2, glance([('Lecture', 'Land clearing in northern Australia; time series change', 'Wed 8 Sep'), ('ENV506', 'AT2 oral defences, groups 1–3 (15-min slots during the lab)', 'AT2'),
                ('Lab', 'LandTrendr and CCDC, including regrowth (Activity 5.2)', 'Prac 05'), ('Lab', 'Land clearing: a known clearing at Claravale, then your tile', 'Prac 06')],
               'Week 7 is about disturbance history and land clearing. During the lab, ENV506 groups 1 to 3 give their oral defences, one at a time, in a separate room. The lecture covers time series change detection and land clearing in northern Australia. '
               'In the lab you map disturbance and regrowth over decades with LandTrendr and CCDC, then, in Prac 06, test clearing maps against a known, permitted clearing at Claravale on the Daly River, and map clearing in your own tile. '
               '')),
 (4, 6, {}), (4, 7, {'script_sub': [("like yesterday's seasonal curve", 'like the seasonal curve from Prac 02')]}),
 (4, 8, {'script_sub': [('Global products such as Hansen\'s forest loss map can confuse the two, which you explore tomorrow.',
                         'Global products such as Hansen\'s forest loss map can confuse the two, which you explore in Prac 06.')]}),
 (5, 7, {}), (5, 8, {}), (5, 9, {}),
 (4, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 19, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 20, before(['ENV506 groups 4–6: AT2 next Wed 15 Sep', 'Finish Prac 05 Activity 5.2 and Prac 06 for your tile',
                 'Read article review notes 2.1–2.4 and 3.3 for Week 8'],
                'Before next week, finish Activity 5.2 and Prac 06 for your own tile. ENV506 groups 4 to 6, your oral defence is next Wednesday, the fifteenth of September: '
                'submit your methods summary by nine that morning. And read the article review notes 2.1 to 2.4 and 3.3 for Week 8, on fire and clearing.')),
])
W[8] = dict(name='Fire regime', slides=[
 (5, 1, title(8, '15 September', '15 September', 'Fire regime', 'Burn severity, frequency and seasonality', 'Prac 07 · Article review 2 · ENV506 AT2, groups 4–6')),
 (5, 2, glance([('Lecture', 'Fire regimes of north Australian savannas', 'Wed 15 Sep'), ('ENV506', 'AT2 oral defences, groups 4–6 (15-min slots during the lab)', 'AT2'),
                ('Lab', 'Fire regime: severity, frequency, seasonality', 'Prac 07'), ('Lab', 'Article review 2: land clearing and fire', 'Notes 2.1–2.4')],
               'Week 8 is about fire. During the lab, ENV506 groups 4 to 6 give their oral defences in a separate room. The lecture covers fire seasonality, burn severity and fire management in north Australian savannas. In the lab, Prac 07 '
               'describes the fire regime of your tile, and article review two connects fire and clearing to policy and management.')),
 (5, 10, {}), (5, 11, {}),
 (5, 12, {'script_sub': [('In AT4 Part 3, you compare NT season classes with Key and Benson.', 'If fire is part of your project, say which severity classes you used and why: NT classes or Key and Benson.')]}),
 (5, 13, {}), (5, 14, {}), (5, 15, {}),
 (5, 16, {'script_sub': [('In AT4 Part 3, you check MODIS against the ESA FireCCI product and discuss what each misses.', 'If fire is part of your project, check MODIS against the ESA FireCCI product and discuss what each misses.')]}),
 (6, 3, {'script_sub': [("Article review two connects Friday's pracs to policy and management.", "Article review two connects the Prac 06 and Prac 07 work to policy and management.")]}),
 (5, 17, {}), (5, 18, {}),
 (5, 19, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 20, before(['Finish Prac 07 for your tile', 'Read the "Read first" box in Prac 08',
                 'ENV506 groups 7–9: AT2 next Wed 22 Sep'],
                'Before next week, finish Prac 07 for your tile, and read the Read first box in Prac 08 on radar and water. '
                'ENV506 groups 7 to 9, your oral defence is next Wednesday: bring your saved scripts and results log, and submit your methods summary by nine that morning.')),
])
W[9] = dict(name='SAR: water, floods, wetlands and mangroves', slides=[
 (6, 1, title(9, '22 September', '22 September', 'SAR and water', 'Surface water, Sentinel-1 floods, wetlands and mangroves', 'Prac 08 · ENV506 AT2, groups 7–9')),
 (6, 2, glance([('Lecture', 'Synthetic aperture radar: how radar sees water and land', 'Wed 22 Sep'), ('ENV506', 'AT2 oral defences, groups 7–9 (15-min slots during the lab)', 'AT2'),
                ('Lab', 'Surface water and Sentinel-1 flood mapping (Activities 8.1–8.2)', 'Prac 08'), ('Lab', 'Wetlands and mangroves (Activity 8.3)', 'Prac 08')],
               'Week 9 moves from optical data to radar. The lecture introduces synthetic aperture radar and how it sees water. During the lab, ENV506 groups 7 to 9 give their oral defences in a separate room. In the lab, Prac 08 maps surface water and floods with Sentinel-1 and then tracks wetlands and mangroves.')),
 (5, 3, {}),
 (5, 4, {'script_sub': [('These four mechanisms explain most of what you see next week.', 'These four mechanisms explain most of what you see in the radar pracs.')]}),
 (5, 5, {}), (6, 4, {}), (6, 5, {}), (6, 6, {}), (6, 7, {}), (6, 8, {}), (7, 6, {}), (6, 12, {}), (6, 13, {}),
 (6, 14, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (6, 15, before(['Save your flood map and statistics in linear units', 'Read article review notes 1.3 and 3.1 for Prac 11',
                 'ENV506: AT2 make-ups Wed 29 Sep; feedback by Fri 1 Oct'],
                'Before next week, save your Sentinel-1 flood map, with its statistics in linear units: radar is one way to meet Element 4 of your project. '
                'Read the article review notes 1.3 and 3.1 for Prac 11 on lidar. ENV506 make-up defences run in the Week 10 lab, and feedback on the defences comes back by Friday the first of October.')),
])
W[10] = dict(name='Canopy structure and cities', slides=[
 (7, 1, title(10, '29 September', '29 September', 'Canopy structure and cities', 'GEDI lidar, sensor fusion and urban SAR', 'Prac 11 · Prac 10')),
 (7, 2, glance([('Lecture', 'Lidar and canopy structure; sensor fusion; SAR for cities', 'Wed 29 Sep'), ('Lab', 'Lidar canopy structure (GEDI) and fusion (Activities 11.1–11.2)', 'Prac 11'),
                ('Lab', 'Urban sprawl with Sentinel-1 (Activities 10.1–10.2)', 'Prac 10'), ('ENV506', 'AT2 make-up defences (approved absences only)', 'AT2')],
               'Week 10 brings the last methods for Element 4 of your project. The lecture covers lidar and canopy structure, how to combine sensors, and why cities '
               'are bright in radar. In the lab, Prac 11 maps canopy height with GEDI lidar and combines sensors, and Prac 10 maps urban growth in Darwin and Palmerston. '
               'ENV506 groups then prepare their group presentation, assessment three, which starts next week.')),
 (5, 6, {'script_sub': [('You will use GEDI on Tuesday to map canopy height.', 'You will use GEDI in Prac 11 to map canopy height.')]}),
 (7, 7, {'script_sub': [('Recall from Friday that GEDI records a waveform for each footprint.', 'Recall that GEDI records a waveform for each footprint.')]}),
 (7, 8, {}), (7, 9, {}),
 (7, 10, {'script_sub': [('In AT4 Part 4, you show what radar and lidar add to your optical results.', 'In Element 4 of your project, you show what radar or lidar adds to your optical results.')]}), (7, 11, {}), (7, 3, {}), (7, 4, {}), (7, 5, {}), (7, 12, {}), (7, 13, {}),
 (7, 14, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (7, 15, before(['Save your GEDI height results by land cover (Element 4)', 'Read article review notes 3.1–3.3 (online review)',
                 'ENV506 groups 1–5: AT3 next Wed 6 Oct (slides by 9:00 am)'],
                'Before next week, save your GEDI results summarised by land cover class; they can be Element 4 of your project. Read the article review notes 3.1 to 3.3: '
                'article review three runs online next week. ENV506 groups 1 to 5 present next Wednesday: submit your slides and contribution statement in Learnline by nine that morning.')),
])
W[11] = dict(name='Species distribution modelling', slides=[
 (8, 1, title(11, '6 October', '6 October', 'Species distribution modelling', 'Presence–background models and spatial validation', 'Recorded lecture · Prac 12 · ENV506 AT3, groups 1–5')),
 (8, 2, glance([('Lecture', 'Recorded: species–landscape relationships and species distribution models', 'Wed 6 Oct'), ('ENV506', 'AT3 group presentations, groups 1–5 (9:00 am – 1:00 pm)', 'AT3'),
                ('Online', 'Article review 3: post in the Learnline discussion by Fri 8 Oct', 'Notes 3.1–3.3'), ('Self-paced', 'Species distribution modelling (Activities 12.1–12.2)', 'Prac 12')],
               'Week 11 is about species and landscapes. This lecture is recorded, because the ENV506 group presentations take the whole class. '
               'Article review three runs online this week: post your summary in the Learnline discussion and reply to two others by Friday. Prac 12 is self-paced, '
               'with a recorded walkthrough and a drop-in help session. It builds a species distribution model for the Gouldian finch and tests it honestly with spatial cross-validation.')),
 (8, 3, {}),
 (8, 4, {'script_sub': [("The other two articles link to today's prac.", "The other two articles link to this week's prac."), ('In the jigsaw, ask:', 'In your online post, ask:'),
                        ('Einoder and colleagues, which you met on Friday,', 'Einoder and colleagues, which you met in Week 8,')]}),
 (8, 5, {}), (8, 6, {}), (8, 7, {}), (8, 8, {}),
 (8, 9, {'script_sub': [('AT4 elective (a) requires spatial-block cross-validation.', 'If you use Prac 12 as an additional analysis in your report, use spatial-block cross-validation.')]}), (8, 10, {}), (8, 11, {}), (8, 12, {}),
 (8, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (8, 14, before(['ENV506 groups 6–9: AT3 next Wed 13 Oct (slides by 9:00 am)', 'ENV506: book your AT4 viva slot by Fri 15 Oct',
                 'Watch the recorded Week 12 lecture'],
                'Before next week: ENV506 groups 6 to 9 present next Wednesday, after the guest lecture, so submit your slides and contribution statement by nine that morning. '
                'ENV506 students, book your fifteen-minute report viva in Learnline by Friday the fifteenth of October. Next week the lecture slot is a guest lecture, '
                'so watch the recorded Week 12 lecture on foundation models and on writing your report.')),
])
W[12] = dict(name='Foundation models, floodplains and AT4 (recorded lecture)', slides=[
 (9, 1, dict(title(12, '13 October', '13 October', 'Foundation models, floodplains and AT4', 'Recorded lecture (the live lecture slot is the guest lecture)', 'Prac 13 · Prac 09 · ENV506 AT3, groups 6–9'),
   script='Week 12, Wednesday 13 October. This is the recorded lecture for Week 12: foundation models, floodplains and writing your report, assessment four. The live lecture slot this week is a guest lecture, so watch this recording in your own time. Each slide has a short voice-over like this one. Press play on the speaker icon in the bottom right corner to listen.')),
 (9, 2, glance([('Lecture', 'Guest lecture (live, 9:00–9:45 am). This recording: foundation models, crocodiles, AT4', 'Wed 13 Oct'),
                ('ENV506', 'AT3 group presentations, groups 6–9 (9:50 am – 1:00 pm)', 'AT3'),
                ('Self-paced', 'Validating the AlphaEarth foundation model (Activities 13.1–13.3)', 'Prac 13'), ('Self-paced', 'Crocodile biomass modelling (Activity 9.0, then the model)', 'Prac 09')],
               'Week 12 is the last teaching week. The live lecture slot is a guest lecture, so this recorded lecture covers the week\'s content: geospatial foundation '
               'models, the crocodile floodplain hypothesis, and how to write your report. After the guest lecture, ENV506 groups 6 to 9 give their group presentations. '
               'Prac 13 and Prac 09 are self-paced, with recorded walkthroughs and a drop-in help session; you may use one of them in your report as an additional analysis.')),
 (9, 3, {}), (9, 4, {}), (9, 5, {}), (9, 6, {}), (9, 7, {}), (9, 8, {}),
 (6, 9, {}), (6, 10, {}), (6, 11, {}),
 (10, 3, {'text': {'Six parts, one argument': 'Six elements, one argument', 'Every part feeds the synthesis and a recommendation.': 'Every element feeds the discussion and the recommendation.'},
           'images': {'image-3-1.png': os.path.join(FIG, 'elements_2027.png')},
           'script': 'ENV506 students: your report, assessment four, covers the six elements of your project, for your own tile. Element 1, the baseline. Element 2, change. '
                     'Element 3, drivers. Element 4, multi-source data, radar or lidar. Element 5, model evaluation: two techniques compared, and a sensitivity test. '
                     'Element 6, the recommendation. The elements are not separate reports. Each feeds the discussion, which ends with advice for a named Territory decision, '
                     'such as a clearing permit or a fire management plan, and how far it can be relied on.' + FIGNOTE}),
 (10, 4, {'text': {'Markers cross-check numbers between parts.': 'Markers cross-check numbers between elements and against your checkpoint record.'},
           'images': {'image-4-1.png': os.path.join(FIG, 'numbers_2027.png')},
           'script': 'The elements reuse each other\'s numbers. For example, the woodland area from Element 1 and the cleared area from Element 2 give the percentage of woodland lost. '
                     'Markers cross-check these, and check them against the checkpoint record the examiners made in your oral defence and group presentation. '
                     'Keep one table of key numbers and use it everywhere. If you rerun an analysis, update every place the number appears, and explain the change.' + FIGNOTE}),
 (10, 5, {'images': {'image-5-1.png': os.path.join(FIG, 'uncertainty_2027.png')}, 'text': {'The interval from Part 1 should still be there in Part 6. (Olofsson et al., 2014)': 'The interval from Element 1 should still be there in Element 6. (Olofsson et al., 2014)'}, 'script': 'Uncertainty does not disappear between elements. If your cleared area is eight hundred and sixty hectares plus or minus one hundred and twenty, that interval '
                     'should still be visible in your discussion and recommendation, and it may widen when you combine it with other uncertain numbers. Olofsson and colleagues '
                     'show how to estimate area with confidence intervals. A recommendation that ignores uncertainty is weaker than one that says how sure you are.\n\nSources: Olofsson et al., 2014' + FIGNOTE}),
 (10, 6, {'text': {'Article structure and word budget': 'Report structure and word budget'},
           'images': {'image-6-1.png': os.path.join(FIG, 'budget_2027.png')},
           'script': 'Write your report in the format of the MDPI Remote Sensing template: abstract, introduction with literature review and aims, methods, results, '
                     'discussion with limitations, conclusion and recommendation, and references. For ENV506 the limit is three thousand words, plus or minus ten percent. '
                     'This chart shows one suggested split. Method details, script links, your results log and the response-to-feedback table go in the appendix, '
                     'which is not counted. Let your figures and tables carry the results, and use the text to interpret them.' + FIGNOTE}),
 (10, 7, {}),
 (10, 8, {'images': {'image-8-1.png': os.path.join(FIG, 'evidence_2027.png')}, 'script': 'Your discussion should move from evidence to a recommendation. Summarise what Elements 1 to 5 show. Say how certain each finding is, using accuracies, '
                     'confidence intervals and limitations. Compare your tile with your group\'s tiles from the presentation. Lay out the options for a named decision-maker. '
                     'Make a clear recommendation. And say what should be monitored next to reduce the biggest uncertainty.' + FIGNOTE}),
 (10, 9, {'text': {'Check-ins are your verification': 'ENV506: the viva secures your report', '2': '15 min', 'ungraded check-ins (the viva)': 'in-person viva, Mon 25 – Fri 29 Oct',
                     '4–5 min': 'No marks', 'each: ENV306 4, ENV506 5': 'AT4 is graded on the report only', '50 %': 'Halved',
                     'cap if you cannot explain your work': 'AT4 mark, if you cannot show you understand your report',
                     'Keep your scripts and checkpoint record: they show the work is yours.': 'Bring your laptop, saved scripts, results log and report. Book by Fri 15 Oct.'},
           'script': 'ENV506 students: after you submit, you have a fifteen-minute viva on your report, in person, between Monday the twenty-fifth and Friday the twenty-ninth of October. '
                     'Your mark comes from the report alone; the viva adds no marks. The examiner picks two or three items from your report for you to explain, asks you to open your '
                     'saved script and reproduce one value, and asks about limitations and your recommendation. If you cannot show that you understand the report you submitted, '
                     'your AT4 mark is halved: a report marked eighty becomes forty. Book your slot by Friday the fifteenth of October, at a time that does not clash with your exams. If you can explain your own work, there is nothing to worry about.'}),
 (10, 10, {'images': {'image-10-1.png': os.path.join(FIG, 'w2s_2027.png')}, 'text': {'AT4 due Fri 20 Nov, 11:59 pm.': 'AT4 due Fri 22 Oct, 11:59 pm.'},
           'script': 'Here is one way to plan the week after Week 12. Over the weekend, finish your results and figures. Early in the week, write the methods and results. '
                     'Midweek, write the introduction, discussion and recommendation, using your group presentation feedback. On Friday the twenty-second of October, check the word count, '
                     'references and appendix against the assessment details, and submit by 11:59 pm. Do not leave the discussion until the last day: it takes the most thinking.'}),
 (10, 11, {'text': {'Numbers agree across parts and figures': 'Numbers agree across elements, figures and your checkpoint record',
                     'References current and verifiable; within word limit': 'References current and verifiable; 2700–3300 words'},
           'script': 'Before you submit, run through this checklist. Numbers agree across elements and figures, and with your checkpoint record. Uncertainty is carried into '
                     'your recommendation. Every figure has your student ID and TILE ID. References are current and verifiable, and you are within the word limit. '
                     'And no restricted data, such as the crocodile records, is in any public repository. Thank you for a great semester, and good luck with your report.'}), (9, 9, {}), (9, 10, {}),
 (9, 11, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (10, 12, {'text': {OLD_CREDIT: CREDIT, 'Revisit the videos listed in Days 1–9 for each method.': 'Revisit the videos listed in Weeks 1–11 for each method.', 'Assessment details and rubric: Learnline, Assessments module.': 'Assessment details: Learnline, Assessments module.'},
           'script': 'The main reference for bringing AT4 together is Olofsson and colleagues on area estimates and accuracy. For each method, revisit the videos listed '
                     'in the earlier weeks, and use the assessment details on Learnline.'}),
])
