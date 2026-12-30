#!/usr/bin/env python3
"""Build the Blackboard Ultra package for ONE combined ENV306/506 Learnline site, with separate ENV306 and ENV506 content.

Usage: python3 tools/levels/build_ultra_levels.py <out_dir>
Run tools/levels/build_levels.py first. This runs tools/build_ultra.py on 2027/env306 and 2027/env506 and arranges the
results so that each Ultra learning module (one per week) holds an ENV306 folder and an ENV506 folder; staff release
each folder to the matching course group. Pages that are the same for both units (weekly guide, schedule, datasets and
troubleshooting) appear once.
"""
import os, shutil, subprocess, sys, tempfile, filecmp

Y = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

HOWTO = """ENV306/506 2027 (Semester 2) - building the course in ONE combined Blackboard Ultra site (staff instructions)

ENV306 (undergraduate) and ENV506 (postgraduate) share one Learnline site. Each unit gets its own version of the week
pages, prac pages, scripts and assessment details, so that ENV306 students see only their work and ENV506 students see
everything they must do. Release each version only to its own students with Ultra release conditions.

1. Make two course groups (Groups page): "ENV306 students" and "ENV506 students". Put each student in the group for
   the unit they are enrolled in.

2. Build the modules in this order. Each top folder below is one Ultra Learning Module. Inside a Week module, make two
   folders, "ENV306" and "ENV506" (a learning module can hold one level of folders).
     00_Start_here    Welcome, Weekly guide and Schedule: one of each per unit (_ENV306 / _ENV506)
     Week01 ... Week12  ENV306/ and ENV506/: one document per week (the week plan, then the prac pages that start that
                      week) plus that week's script files. The optional Extensions E1-E3 are in the Week11 ENV506
                      folder only. Week 2 has no prac page of its own: it continues Prac 01 and
                      runs prac00 (both in the Week 1 module).
     Assessments      Assessment_details_ENV306.html, Assessment_details_ENV506.html
     Reference        Article review notes, Reading list, Datasets and troubleshooting: one per unit where they differ

3. Release conditions: on each ENV306 folder and each *_ENV306 document, open the visibility menu > Release conditions >
   Specific members or groups > "ENV306 students". Do the same with "ENV506 students" for the ENV506 items. Any file
   without _ENV306 or _ENV506 in its name is the same for both units: release it to all members. Items inside a
   released folder inherit its condition; you do not need to set them one by one.

4. Pasting (as before). For every .html file: open it in Chrome or Edge, click in the page, Ctrl+A (Cmd+A), Ctrl+C;
   in Ultra choose + > Create > Document, give it the title in the file name, click in the text area, Ctrl+V, Save.
   If a very long page pastes slowly, paste it in two halves. For every .txt file: + > Upload > choose the file.
   Students open it, select all, copy, and paste it into the Earth Engine Code Editor.

5. Code Editor repositories: post the link to the ENV306_2027 repository in the Week01 ENV306 folder and the link to
   ENV506_2027 in the Week01 ENV506 folder (how to make them: tools/levels/README.md, "Two Code Editor repositories").

6. Check with Student Preview, or by asking one student from each unit, that each group sees only its own folders.

Restricted data: upload croc-biomass-data.csv and flooded_areas_shapefiles.zip into the ENV506 folder of the Week11
module (Extension E1, optional) from your own copies, released to the "ENV506 students" group only (ENV306 does not
see the extensions). They are not in this package.

After pasting, check one document: headings, tables, boxed notes and code should look like the .html file.
Formulas are written as plain text with subscripts (no equation editor needed).
"""


def both(a, b, folder, f, d):
    """One shared copy if the two versions are identical, otherwise one per unit."""
    pa, pb = os.path.join(a, folder, f), os.path.join(b, folder, f)
    if filecmp.cmp(pa, pb, shallow=False):
        shutil.copy(pa, d)
    else:
        shutil.copy(pa, os.path.join(d, f.replace('.html', '_ENV306.html')))
        shutil.copy(pb, os.path.join(d, f.replace('.html', '_ENV506.html')))


def main():
    out = os.path.abspath(sys.argv[1])
    if os.path.exists(out):
        shutil.rmtree(out)
    tmp = tempfile.mkdtemp()
    for lvl in ('306', '506'):
        env = dict(os.environ, SITE_ROOT=os.path.join(Y, 'env' + lvl))
        subprocess.run([sys.executable, os.path.join(Y, 'tools', 'build_ultra.py'), os.path.join(tmp, lvl)], env=env, check=True,
                       stdout=subprocess.DEVNULL)
    a, b = os.path.join(tmp, '306'), os.path.join(tmp, '506')
    os.makedirs(out)
    open(os.path.join(out, 'HOW-TO-PASTE-INTO-ULTRA.txt'), 'w', encoding='utf-8').write(HOWTO)
    # 00_Start_here
    d = os.path.join(out, '00_Start_here'); os.makedirs(d)
    shutil.copy(os.path.join(a, '00_Start_here', '01_Welcome_and_course_overview.html'), os.path.join(d, '01_Welcome_ENV306.html'))
    shutil.copy(os.path.join(b, '00_Start_here', '01_Welcome_and_course_overview.html'), os.path.join(d, '01_Welcome_ENV506.html'))
    for f in ('02_Weekly_guide.html', '03_Schedule.html'):
        both(a, b, '00_Start_here', f, d)
    # weeks
    for w in range(1, 13):
        name = 'Week%02d' % w
        for lvl, src in (('ENV306', a), ('ENV506', b)):
            shutil.copytree(os.path.join(src, name), os.path.join(out, name, lvl))
    # assessments
    d = os.path.join(out, 'Assessments'); os.makedirs(d)
    shutil.copy(os.path.join(a, 'Assessments', 'Assessment_details.html'), os.path.join(d, 'Assessment_details_ENV306.html'))
    shutil.copy(os.path.join(b, 'Assessments', 'Assessment_details.html'), os.path.join(d, 'Assessment_details_ENV506.html'))
    # reference
    d = os.path.join(out, 'Reference'); os.makedirs(d)
    for f in ('01_Article_review_notes.html', '02_Reading_list.html'):
        shutil.copy(os.path.join(a, 'Reference', f), os.path.join(d, f.replace('.html', '_ENV306.html')))
        shutil.copy(os.path.join(b, 'Reference', f), os.path.join(d, f.replace('.html', '_ENV506.html')))
    both(a, b, 'Reference', '03_Datasets_and_troubleshooting.html', d)
    shutil.rmtree(tmp)
    print('Ultra package (combined site, ENV306 and ENV506 folders):', out)


if __name__ == '__main__':
    main()
