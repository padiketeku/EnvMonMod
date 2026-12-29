import os
# 2027 Semester 2 lecture decks: which 2026 slides go into each week, and what changes on each.
# Slide references are (2026 day deck, slide number). Text edits replace whole paragraphs; 'script' replaces the
# voice-over (the VOICE-OVER SCRIPT header line, which names the voice, is kept). Every slide is re-voiced.
CREDIT = ('Voice-overs: synthetic voices made with Piper TTS: Kristin and John (US English, public domain); '
          'Southern English Female and Northern English Male (British English, CC BY-SA 4.0).')
OLD_CREDIT = 'Voice-overs: synthetic voices made with Piper TTS. LibriTTS voices (CC BY 4.0); Southern English Female voice (CC BY-SA 4.0).'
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
 (1, 2, glance([('Lecture', 'Vegetation dynamics; Assignment 2 briefing: the Daly monitoring scenario', 'Wed 28 Jul'), ('Lab', 'Run prac00 to get your study tile (Activity 1.0)', 'prac00'),
                ('Lab', 'Vegetation dynamics with NDVI and EVI (Activity 1.3)', 'Prac 01'), ('Lab', 'Article review 1: jigsaw', 'Notes 1.1–1.3')],
               'Welcome to Week 2. The lecture covers vegetation dynamics and briefs you on Assignment 2, the Daly River catchment monitoring scenario '
               'that frames all four assessments. In the lab you run the prac zero script, which gives you your own study tile. Keep that tile: it runs '
               'through all four assessments. Then you build an NDVI time series, and the lab ends with the first article review, run as a jigsaw.')),
 (1, 11, {}), (1, 12, {}),
 (1, 14, {'script_sub': [('Save the script in your repository and run it at the start of each session.', 'Save the script in your repository; every later script works out the same tile from your student number.')]}),
 (1, 15, {'script_sub': [('Most of what you do this week sits in the two top classes. This is also one of the readings for tomorrow\'s article review.',
                          'Most of what you do in this unit sits in the two top classes. This is also one of the readings for this week\'s article review.')]}),
 (2, 3, {}),
 (1, 18, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (1, 19, before(['Note your TILE_ID, years and AT4 settings from prac00', 'Finish Prac 01 Activity 1.3 step 5 for your tile',
                 'Start planning AT2 (due Fri 13 Aug)'],
                'Before next week, write down your TILE ID, your assessment years and your AT4 settings from prac zero. Finish step 5 of Activity 1.3 '
                'for your own tile. And start planning your project proposal, assessment two, which is due on Friday the thirteenth of August.')),
])
W[3] = dict(name='Vegetation condition: trends and seasonality', slides=[
 (2, 1, title(3, '4 August', '4 August', 'Vegetation condition', 'Trends and seasonality', 'Prac 02')),
 (2, 2, glance([('Lecture', 'Greening and browning; trends and seasonality', 'Wed 4 Aug'), ('Lab', "Vegetation condition trends: Sen's slope, Mann–Kendall (Activity 2.1)", 'Prac 02'),
                ('Lab', 'Seasonality: harmonic regression (Activity 2.2)', 'Prac 02'), ('Next', 'Rainfall, drought, LST and ET in Week 4', 'Prac 03')],
               'Week 3 is about vegetation condition. The lecture covers greening and browning, and how to measure long-term trends and seasonality. '
               "In the lab, Prac 02 measures trends with Sen's slope and the Mann Kendall test, then seasonality with harmonic regression. "
               'Everything you do for your own tile this week feeds directly into assessment three, the magazine article.')),
 (2, 4, {}), (2, 5, {}), (2, 6, {}), (2, 7, {}), (2, 8, {}), (2, 9, {}), (2, 12, {}), (2, 14, {}), (2, 15, {}),
 (2, 16, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (2, 17, before(['Save your trend map and greening/browning areas (AT3)', 'Save amplitude and peak timing for two land covers (AT3)',
                 'AT2 proposal due Fri 13 Aug, 11:59 pm'],
                'Before next week, save your trend map and the area greening and browning for your tile, and the amplitude and peak timing for at '
                'least two land covers. Next week brings in rainfall and drought. And remember that your project proposal is due on Friday the thirteenth of August.')),
])
W[4] = dict(name='Climate and hydrology drivers', slides=[
 (2, 1, title(4, '11 August', '11 August', 'Climate and hydrology drivers', 'Rainfall, drought, surface temperature and evapotranspiration', 'Prac 03 · AT3 workshop')),
 (2, 2, glance([('Lecture', 'Rainfall anomalies, drought indices, LST and ET', 'Wed 11 Aug'), ('Lab', 'Rainfall anomalies and drought indices (Activities 3.1–3.2)', 'Prac 03'),
                ('Lab', 'Land surface temperature and evapotranspiration (Activity 3.3)', 'Prac 03'), ('Lab', 'AT3 workshop: the magazine article', 'AT3')],
               'Week 4 links vegetation condition to its climate and water drivers. The lecture covers rainfall anomalies, drought indices, land surface '
               'temperature and evapotranspiration. In the lab, Prac 03 applies them to your AT3 focus year, and the lab ends with a workshop for the '
               'magazine article. Your project proposal is due this Friday.')),
 (2, 10, {}), (2, 11, {}),
 (3, 13, {'script_sub': [("This afternoon's prac links vegetation to the surface energy balance.", "This week's prac also links vegetation to the surface energy balance.")]}),
 (2, 13, {'text': {"Today's outputs become the figures and story of AT3, due Fri 13 Nov.": 'Your Prac 02–03 outputs become the figures and story of AT3, due Fri 17 Sep.'},
          'script_sub': [("Today's work builds assessment three, the magazine article on vegetation condition and climate drivers, due on Friday the thirteenth of November.",
                          'Your work in Prac 02 and 03 builds assessment three, the magazine article on vegetation condition and climate drivers, due on Friday the seventeenth of September.')]}),
 (3, 14, {'script_sub': [('Check the assessment details for the word limit and the rubric.', 'Check the assessment details for the word limit and what is assessed.')]}),
 (2, 16, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (2, 17, before(['Submit AT2 project proposal by Fri 13 Aug, 11:59 pm', 'Note your rainfall anomaly and VCI/VHI for your AT3 focus year',
                 'Skim Prac 04: you will draw training polygons'],
                'Before next week, submit your project proposal by Friday the thirteenth of August at 11:59 pm. Note your rainfall anomaly and vegetation '
                'health index for your AT3 focus year. And skim Prac 04, because next week you will draw your own training polygons for land cover mapping. '
                'ENV506 students, prepare your three-minute pitch for the start of the lab.')),
])
W[5] = dict(name='Land cover and landscape pattern', slides=[
 (3, 1, title(5, '18 August', '18 August', 'Land cover and landscape pattern', 'Classification, accuracy and landscape metrics', 'Prac 04')),
 (3, 2, glance([('Lecture', 'Classification, accuracy assessment and landscape metrics', 'Wed 18 Aug'), ('Lab', 'ENV506: AT2 pitch (3 minutes plus 2 minutes of questions)', 'AT2'),
                ('Lab', 'Land cover mapping of your tile: RF, CART, SVM (Activity 4.1 steps 1–8)', 'Prac 04'),
                ('Lab', 'Your own polygons, accuracy and landscape metrics (4.1 steps 9–12, 4.2)', 'Prac 04')],
               'Week 5 is about land cover and landscape pattern. The lecture covers machine learning classification, how to test the accuracy of a map, '
               'and how to measure its pattern with landscape metrics. The lab starts with the ENV506 project pitches; everyone then classifies their own tile, '
               'draws their own training polygons and calculates landscape metrics.')),
 (3, 3, {}), (3, 4, {}), (3, 5, {}), (3, 6, {}), (3, 7, {}), (3, 8, {}), (3, 9, {}), (3, 10, {}),
 (3, 11, {'script_sub': [('Remember grain from Day 1.', 'Remember grain from Week 1.')]}),
 (3, 12, {}), (3, 15, {}), (3, 16, {}),
 (3, 17, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (3, 18, before(['Export your land cover map and error matrix', 'Note two landscape metrics for your tile',
                 'Week 6 lab: AT1 in class, on your own transition matrix'],
                'Before next week, export your land cover map and error matrix, and note two landscape metrics for your tile. Remember that assessment one '
                'is in the last hour of the Week 6 lab, in class, on your own transition matrix, which you make in the first part of that lab.')),
])
W[6] = dict(name='Change detection and AT1', slides=[
 (4, 1, title(6, '25 August', '25 August', 'Change detection', 'Transitions, uncertainty and AT1', 'Prac 05 · AT1 in class')),
 (4, 2, glance([('Lecture', 'Change detection: transitions, LandTrendr and CCDC', 'Wed 25 Aug'), ('Lab', 'Bi-temporal change and your transition matrix (Activity 5.1)', 'Prac 05'),
                ('Lab', 'AT1 in class: critical assessment of your transition matrix (last hour)', 'AT1'), ('Next', 'LandTrendr and CCDC in the Week 7 lab', 'Prac 05')],
               'Week 6 is change detection. The lecture introduces bi-temporal change and time series methods. In the first part of the lab you compare two years '
               'and build a transition matrix for your tile. You need that matrix for assessment one, which runs in class in the last hour of the lab, '
               'without generative AI. LandTrendr and CCDC follow in the Week 7 lab.')),
 (4, 3, {'script_sub': [('You will use both approaches today.', 'You will use both approaches, this week and next.')]}),
 (4, 4, {'script_sub': [("This afternoon's assessment asks you to judge your own matrix critically.", "This week's assessment asks you to judge your own matrix critically.")]}),
 (4, 5, {}), (4, 9, {}),
 (4, 10, {'text': {'AT1 this afternoon': 'AT1 in this week\'s lab', '3:30': 'Last hour', 'in class today': 'of the Week 6 lab',
                   'Your own transition matrix (export it this morning)': 'Your own transition matrix (export it in the first part of the lab)'},
          'script': 'Assessment one is in the last hour of this week\'s lab, in class. You answer short questions about your own transition matrix: what changed, '
                    'which transitions you trust, and why. ENV306 students write four to five hundred words, and ENV506 students five to seven hundred, including '
                    'how a stated error rate would change the woodland loss estimate. Generative AI is not allowed. Make sure you export your matrix in the first part of the lab.'}),
 (4, 11, {}), (4, 12, {}),
 (4, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (4, 14, before(['Read your AT2 feedback (returned by Fri 27 Aug)', 'Read article review notes 2.3–2.4 for Week 7',
                 'Week 7 lab: LandTrendr, CCDC and land clearing'],
                'Before next week, read your feedback on the project proposal, which is returned by Friday the twenty-seventh of August, and note what you will '
                'change for AT4. Read the article review notes 2.3 and 2.4. Next week you map disturbance history with LandTrendr and CCDC, and land clearing.')),
])
W[7] = dict(name='Disturbance history and land clearing', slides=[
 (5, 1, title(7, '1 September', '1 September', 'Disturbance history and land clearing', 'LandTrendr, CCDC and clearing in the Daly catchment', 'Prac 05 · Prac 06')),
 (5, 2, glance([('Lecture', 'Land clearing in northern Australia; time series change', 'Wed 1 Sep'), ('Lab', 'LandTrendr and CCDC, including regrowth (Activity 5.2)', 'Prac 05'),
                ('Lab', 'Land clearing: a known clearing at Claravale, then your tile', 'Prac 06'), ('Break', 'Semester break 6–10 Sep: draft AT3', 'AT3')],
               'Week 7 is about disturbance history and land clearing. The lecture covers time series change detection and land clearing in northern Australia. '
               'In the lab you map disturbance and regrowth over decades with LandTrendr and CCDC, then, in Prac 06, test clearing maps against a known, permitted clearing at Claravale on the Daly River, and map clearing in your own tile. '
               'Next week is the semester break: use it to draft your magazine article.')),
 (4, 6, {}), (4, 7, {'script_sub': [("like yesterday's seasonal curve", 'like the seasonal curve from Prac 02')]}),
 (4, 8, {'script_sub': [('Global products such as Hansen\'s forest loss map can confuse the two, which you explore tomorrow.',
                         'Global products such as Hansen\'s forest loss map can confuse the two, which you explore in Prac 06.')]}),
 (5, 7, {}), (5, 8, {}), (5, 9, {}),
 (4, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 19, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 20, before(['Over the break: draft your AT3 magazine article (due Fri 17 Sep)', 'Finish Prac 05 Activity 5.2 and Prac 06 for your tile',
                 'Read article review notes 2.1–2.4 and 3.3 for Week 8'],
                'Over the semester break, draft your magazine article, assessment three, which is due on Friday the seventeenth of September. Finish Activity 5.2 '
                'and Prac 06 for your own tile. And read the article review notes 2.1 to 2.4 and 3.3 for Week 8, on fire and clearing.')),
])
W[8] = dict(name='Fire regime', slides=[
 (5, 1, title(8, '15 September', '15 September', 'Fire regime', 'Burn severity, frequency and seasonality', 'Prac 07 · Article review 2')),
 (5, 2, glance([('Lecture', 'Fire regimes of north Australian savannas', 'Wed 15 Sep'), ('Lab', 'Fire regime: severity, frequency, seasonality', 'Prac 07'),
                ('Lab', 'Article review 2: land clearing and fire', 'Notes 2.1–2.4'), ('Due', 'AT3 magazine article, Fri 17 Sep, 11:59 pm', 'AT3')],
               'Week 8 is about fire. The lecture covers fire seasonality, burn severity and fire management in north Australian savannas. In the lab, Prac 07 '
               'describes the fire regime of your tile, and article review two connects fire and clearing to policy and management. '
               'Your magazine article is due this Friday.')),
 (5, 10, {}), (5, 11, {}), (5, 12, {}), (5, 13, {}), (5, 14, {}), (5, 15, {}), (5, 16, {}),
 (6, 3, {'script_sub': [("Article review two connects Friday's pracs to policy and management.", "Article review two connects the Prac 06 and Prac 07 work to policy and management.")]}),
 (5, 17, {}), (5, 18, {}),
 (5, 19, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (5, 20, before(['Submit AT3 by Fri 17 Sep, 11:59 pm', 'Finish Prac 07 for your tile',
                 'Group A: first AT4 check-in in the Week 9 lab'],
                'Before next week, submit your magazine article by Friday the seventeenth of September at 11:59 pm, and finish Prac 07 for your tile. '
                'If you are in check-in group A, your first AT4 check-in is in the Week 9 lab: bring your Parts 1 and 2 and your fire results.')),
])
W[9] = dict(name='SAR: water, floods, wetlands and mangroves', slides=[
 (6, 1, title(9, '22 September', '22 September', 'SAR and water', 'Surface water, Sentinel-1 floods, wetlands and mangroves', 'Prac 08 · AT4 check-in A')),
 (6, 2, glance([('Lecture', 'Synthetic aperture radar: how radar sees water and land', 'Wed 22 Sep'), ('Lab', 'AT4 check-in, Group A (about 5 minutes each)', 'AT4'),
                ('Lab', 'Surface water and Sentinel-1 flood mapping (Activities 8.1–8.2)', 'Prac 08'), ('Lab', 'Wetlands and mangroves (Activity 8.3)', 'Prac 08')],
               'Week 9 moves from optical data to radar. The lecture introduces synthetic aperture radar and how it sees water. In the lab, group A has its first '
               'AT4 check-in while everyone works on Prac 08, which maps surface water and floods with Sentinel-1 and then tracks wetlands and mangroves.')),
 (5, 3, {}),
 (5, 4, {'script_sub': [('These four mechanisms explain most of what you see next week.', 'These four mechanisms explain most of what you see in the radar pracs.')]}),
 (5, 5, {}), (6, 4, {}), (6, 5, {}), (6, 6, {}), (6, 7, {}), (6, 8, {}), (7, 6, {}), (6, 12, {}), (6, 13, {}),
 (6, 14, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (6, 15, before(['Group B: first AT4 check-in in the Week 10 lab', 'Save your flood map and statistics in linear units',
                 'Read article review notes 1.3 and 3.1 for Prac 11'],
                'Before next week: group B, your first check-in is in the Week 10 lab. Everyone, save your Sentinel-1 flood map, with its statistics in linear units. '
                'And read the article review notes 1.3 and 3.1 for Prac 11 on lidar.')),
])
W[10] = dict(name='Canopy structure and cities', slides=[
 (7, 1, title(10, '29 September', '29 September', 'Canopy structure and cities', 'GEDI lidar, sensor fusion and urban SAR', 'Prac 11 · Prac 10 · AT4 check-in B')),
 (7, 2, glance([('Lecture', 'Lidar and canopy structure; sensor fusion; SAR for cities', 'Wed 29 Sep'), ('Lab', 'AT4 check-in, Group B (about 5 minutes each)', 'AT4'),
                ('Lab', 'Lidar canopy structure (GEDI) and fusion (Activities 11.1–11.2)', 'Prac 11'), ('Lab', 'Urban sprawl with Sentinel-1 (elective (d))', 'Prac 10')],
               'Week 10. Group B has its first check-in during the lab. The lecture covers lidar and canopy structure, how to combine sensors, and why cities '
               'are bright in radar. In the lab, Prac 11 maps canopy height with GEDI lidar and combines sensors, and Prac 10 maps urban growth in Darwin and Palmerston.')),
 (5, 6, {'script_sub': [('You will use GEDI on Tuesday to map canopy height.', 'You will use GEDI in Prac 11 to map canopy height.')]}),
 (7, 7, {'script_sub': [('Recall from Friday that GEDI records a waveform for each footprint.', 'Recall that GEDI records a waveform for each footprint.')]}),
 (7, 8, {}), (7, 9, {}), (7, 10, {}), (7, 11, {}), (7, 3, {}), (7, 4, {}), (7, 5, {}), (7, 12, {}), (7, 13, {}),
 (7, 14, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (7, 15, before(['Save your GEDI height results by land cover (AT4 Part 4)', 'Read article review notes 3.1–3.3',
                 'Download Gouldian finch records from ALA (Prac 12, Activity 12.1)'],
                'Before next week, save your GEDI results summarised by land cover class; they belong in AT4 Part 4. Read the article review notes 3.1 to 3.3 '
                'for review three, and download the Gouldian finch records from the Atlas of Living Australia as set out in Prac 12. Group A, your second check-in '
                'is in the Week 11 lab.')),
])
W[11] = dict(name='Species distribution modelling', slides=[
 (8, 1, title(11, '6 October', '6 October', 'Species distribution modelling', 'Presence–background models and spatial validation', 'Article review 3 · Prac 12 · AT4 check-in A')),
 (8, 2, glance([('Lecture', 'Species–landscape relationships and species distribution models', 'Wed 6 Oct'), ('Lab', 'AT4 check-in 2, Group A (about 5 minutes each)', 'AT4'),
                ('Lab', 'Article review 3: species–landscape relationships (jigsaw)', 'Notes 3.1–3.3'), ('Lab', 'Species distribution modelling (Activities 12.1–12.2)', 'Prac 12')],
               'Week 11 is about species and landscapes. Group A has its second check-in during the lab. Article review three is another jigsaw. Then Prac 12 builds '
               'a species distribution model for the Gouldian finch and tests it honestly with spatial cross-validation.')),
 (8, 3, {}),
 (8, 4, {'script_sub': [("The other two articles link to today's prac.", "The other two articles link to this week's prac."),
                        ('Einoder and colleagues, which you met on Friday,', 'Einoder and colleagues, which you met in Week 8,')]}),
 (8, 5, {}), (8, 6, {}), (8, 7, {}), (8, 8, {}), (8, 9, {}), (8, 10, {}), (8, 11, {}), (8, 12, {}),
 (8, 13, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (8, 14, before(['Group B: second AT4 check-in in the Week 12 lab', 'Elective (a)? Save your block-CV results',
                 'Watch the recorded Week 12 lecture before the lab'],
                'Before next week: group B has its second check-in in the Week 12 lab. If you chose the species elective, save your spatial-block results now. '
                'Next week the lecture slot is a guest lecture, so watch the recorded Week 12 lecture on foundation models before the lab.')),
])
W[12] = dict(name='Foundation models, floodplains and AT4 (recorded lecture)', slides=[
 (9, 1, dict(title(12, '13 October', '13 October', 'Foundation models, floodplains and AT4', 'Recorded lecture: watch before the lab (the live lecture slot is the guest lecture)', 'Prac 13 · Prac 09 · AT4 check-in B'),
   script='Week 12, Wednesday 13 October. This is the recorded lecture for Week 12: foundation models, floodplains and bringing AT4 together. The live lecture slot this week is a guest lecture, so watch this recording before the lab. Each slide has a short voice-over like this one. Press play on the speaker icon in the bottom right corner to listen.')),
 (9, 2, glance([('Lecture', 'Guest lecture (live). This recorded lecture: foundation models, crocodiles, AT4', 'Wed 13 Oct'),
                ('Lab', 'AT4 check-in 2, Group B, and make-up check-ins', 'AT4'),
                ('Lab', 'Validating the AlphaEarth foundation model (Activities 13.1–13.2)', 'Prac 13'), ('Lab', 'Crocodile biomass modelling (Activity 9.0, then the model)', 'Prac 09')],
               'Week 12 is the last teaching week. The live lecture slot is a guest lecture, so this recorded lecture covers the week\'s content: geospatial foundation '
               'models, the crocodile floodplain hypothesis, and how to bring your AT4 parts together. In the lab, group B has its second check-in, and you work on '
               'Prac 13 and Prac 09.')),
 (9, 3, {}), (9, 4, {}), (9, 5, {}), (9, 6, {}), (9, 7, {}), (9, 8, {}),
 (6, 9, {}), (6, 10, {}), (6, 11, {}),
 (10, 3, {}), (10, 4, {}), (10, 5, {}), (10, 6, {}), (10, 7, {}), (10, 8, {}),
 (10, 9, {'script_sub': [('The two morning check-ins are AT4\'s verification, an ungraded viva.', 'The two lab check-ins are AT4\'s verification, an ungraded viva.')]}),
 (10, 10, {'images': {'image-10-1.png': os.path.join(os.path.dirname(__file__), 'w2s_2027.png')}, 'text': {'AT4 due Fri 20 Nov, 11:59 pm.': 'AT4 due Fri 22 Oct, 11:59 pm.'},
           'script': 'Here is one way to plan the week after Week 12. Over the weekend, finish your results and figures. Early in the week, write the methods and results. '
                     'Midweek, write the introduction, discussion and synthesis. On Friday the twenty-second of October, check everything against the assessment details '
                     'and submit by 11:59 pm. Do not leave the synthesis until the last day: it takes the most thinking.'}),
 (10, 11, {}), (9, 9, {}), (9, 10, {}),
 (9, 11, {'text': {OLD_CREDIT: CREDIT}, 'script': REFS}),
 (10, 12, {'text': {OLD_CREDIT: CREDIT, 'Revisit the videos listed in Days 1–9 for each method.': 'Revisit the videos listed in Weeks 1–11 for each method.', 'Assessment details and rubric: Learnline, Assessments module.': 'Assessment details: Learnline, Assessments module.'},
           'script': 'The main reference for bringing AT4 together is Olofsson and colleagues on area estimates and accuracy. For each method, revisit the videos listed '
                     'in the earlier weeks, and use the assessment details on Learnline.'}),
])
