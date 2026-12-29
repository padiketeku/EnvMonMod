"""Redraw three Week 12 figures for the 2027 ENV506 project assessment (same palette and size as the 2026 figures)."""
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
G, T, O, K, S, R = '#2e5e4e', '#4e9c94', '#d9822b', '#1b2a24', '#8a938e', '#b23a2e'
plt.rcParams['font.family'] = 'DejaVu Sans'

def box(ax, x, y, w, h, c, txt, fs=21):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0,rounding_size=0.32', fc=c, ec='none'))
    ax.text(x + w / 2, y + h / 2, txt, ha='center', va='center', color='white', fontsize=fs)

# 1 Six elements, one argument (1720 x 680 px)
fig = plt.figure(figsize=(17.2, 6.8), dpi=100); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 17.2); ax.set_ylim(0, 6.8); ax.axis('off')
labs = ['1 Baseline', '2 Change', '3 Drivers', '4 Multi-\nsource', '5 Model\nevaluation', '6 Recommend-\nation']
cols = [G, T, O, K, S, R]
for i, (l, c) in enumerate(zip(labs, cols)):
    x = 0.37 + i * 2.69
    box(ax, x, 3.66, 2.69 if i == 5 else 2.68, 2.04, c, l)
    if i < 5:
        ax.add_patch(FancyArrowPatch((x + 1.34, 3.6), (7.4 + i * 0.45, 2.5), arrowstyle='-|>', mutation_scale=28, color=S, lw=2.5))
ax.add_patch(FancyArrowPatch((15.3, 3.6), (12.1, 1.75), arrowstyle='-|>', mutation_scale=28, color=R, lw=3))
box(ax, 5.07, 0.65, 7.06, 1.78, R, 'Recommendation for a named\nNT decision (with uncertainty)', fs=22)
fig.savefig('elements_2027.png', dpi=100, transparent=False, facecolor='white'); plt.close(fig)

# 2 Numbers must agree (1639 x 604 px)
fig = plt.figure(figsize=(16.39, 6.04), dpi=100); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 16.39); ax.set_ylim(0, 6.04); ax.axis('off')
box(ax, 0.36, 2.14, 4.48, 1.9, G, 'Element 1: woodland\n12,400 ha (2024)')
box(ax, 5.96, 2.14, 4.48, 1.9, T, 'Element 2: cleared\n860 ha (2019–23)')
box(ax, 11.56, 2.14, 4.48, 1.9, R, 'Discussion: 6.9 %\nof woodland lost')
for x0, x1 in ((4.88, 5.9), (10.48, 11.5)):
    ax.add_patch(FancyArrowPatch((x0, 3.1), (x1, 3.1), arrowstyle='-|>', mutation_scale=26, color=S, lw=4))
ax.text(8.2, 0.88, 'Same numbers everywhere: report, figures, AT2–AT3 checkpoint record', ha='center', va='center', fontsize=20, color='black')
ax.text(16.03, 0.3, 'Illustrative numbers', ha='right', va='center', fontsize=16, color=S, style='italic')
fig.savefig('numbers_2027.png', dpi=100, facecolor='white'); plt.close(fig)

# 3 Word budget for the 3000-word ENV506 report (1386 x 680 px)
secs = ['Abstract', 'Introduction', 'Methods', 'Results', 'Discussion', 'Conclusion and\nrecommendation']
words = [200, 450, 600, 650, 750, 350]
assert sum(words) == 3000
fig, ax = plt.subplots(figsize=(13.86, 6.8), dpi=100)
ax.barh(range(len(secs))[::-1], words, color=O, height=0.62)
for i, w in zip(range(len(secs))[::-1], words):
    ax.text(w + 12, i, str(w), va='center', fontsize=17, color=K)
ax.set_yticks(range(len(secs))[::-1]); ax.set_yticklabels(secs, fontsize=19, color=K)
ax.set_xlabel('Suggested words (ENV506 AT4, 3000 words ± 10 %)', fontsize=19, color=K); ax.tick_params(axis='x', labelsize=17)
ax.set_xlim(0, 850)
for sp in ('top', 'right'): ax.spines[sp].set_visible(False)
for sp in ('left', 'bottom'): ax.spines[sp].set_color(S)
fig.text(0.985, 0.02, 'Suggested split only; references and the appendix are outside the limit', ha='right', fontsize=13, color=S, style='italic')
fig.tight_layout(rect=(0, 0.04, 1, 1)); fig.savefig('budget_2027.png', dpi=100, facecolor='white'); plt.close(fig)
print('ok')

# 4 Week 4: from pracs to Element 3 (1560 x 560 px)
fig = plt.figure(figsize=(15.6, 5.6), dpi=100); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 15.6); ax.set_ylim(0, 5.6); ax.axis('off')
labs = ['Trend map\n(Prac 02)', 'Seasonality\n(Prac 02)', 'Rainfall and\ndrought (Prac 03)', 'LST and ET\n(Prac 03)', 'Element 3:\ndrivers']
for i, (l, c) in enumerate(zip(labs, [G, T, O, K, R])):
    x = 0.93 + i * 2.74
    box(ax, x, 1.5, 2.5, 2.6, c, l, fs=19)
    if i < 4:
        ax.add_patch(FancyArrowPatch((x + 2.36, 2.8), (x + 2.88, 2.8), arrowstyle='-|>', mutation_scale=24, color=S, lw=4))
fig.savefig('w4_element3_2027.png', dpi=100, facecolor='white'); plt.close(fig)

# 5 Week 4: group figure plan (1439 x 760 px)
fig = plt.figure(figsize=(14.39, 7.6), dpi=100); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 14.39); ax.set_ylim(0, 7.6); ax.axis('off')
ax.add_patch(FancyBboxPatch((0.9, 0.56), 5.88, 6.48, boxstyle='square,pad=0', fc='#f3f5f4', ec=S, lw=2))
box(ax, 1.18, 6.05, 5.32, 0.8, K, 'Group figure plan', fs=19)
rows = [('Baseline map', 'all tiles'), ('Change, ha ± 95 % CI', 'all tiles'), ('Driver chart', 'all tiles'), ('SAR or lidar panel', 'all tiles')]
for j, (a, b) in enumerate(rows):
    y = 4.95 - j * 1.1
    box(ax, 1.18, y, 3.3, 0.85, [G, T, O, S][j], a, fs=16)
    ax.text(5.5, y + 0.42, b, ha='center', va='center', fontsize=16, color=K)
for j, t in enumerate(['✓ Same figure types for every tile', '✓ Same years, classes and colours', '✓ Every figure makes one point', '✓ Label figures with student ID and TILE_ID']):
    ax.text(7.62, 6.3 - j * 1.65, t, ha='left', va='center', fontsize=21, color=K)
fig.savefig('w4_figplan_2027.png', dpi=100, facecolor='white'); plt.close(fig)

# 6 Week 12: a week to submission (1720 x 560 px)
fig = plt.figure(figsize=(17.2, 5.6), dpi=100); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 17.2); ax.set_ylim(0, 5.6); ax.axis('off')
labs = ['Finish results\nand figures', 'Methods and\nResults', 'Intro, Discussion,\nrecommendation', 'Check and\nsubmit 11:59 pm']
days = ['Sat–Sun\n16–17 Oct', 'Mon–Tue\n18–19 Oct', 'Wed–Thu\n20–21 Oct', 'Fri 22 Oct']
for i, (l, dd, c) in enumerate(zip(labs, days, [G, T, O, R])):
    x = 0.37 + i * 4.12
    box(ax, x, 2.23, 4.03, 2.18, c, l, fs=21)
    ax.text(x + 2.0, 1.4, dd, ha='center', va='center', fontsize=19, color='black')
fig.savefig('w2s_2027.png', dpi=100, facecolor='white'); plt.close(fig)
print('ok2')

# 7 Week 12: carry uncertainty through (1212 x 620 px); illustrative numbers as in the 2026 figure
fig, ax = plt.subplots(figsize=(12.12, 6.2), dpi=100)
xs = [0, 1, 2]; lo = [0, 120, 260]
for x, e in zip(xs, lo):
    ax.errorbar(x, 860, yerr=e if e else None, fmt='o', color=R, ms=16, capsize=16, elinewidth=5, capthick=2)
ax.set_xticks(xs); ax.set_xticklabels(['Pixel count', 'Area-adjusted\n(± 95 % CI)', 'Carried into the\nrecommendation'], fontsize=19, color=K)
ax.set_ylabel('Cleared area (ha)', fontsize=19, color=K); ax.tick_params(axis='y', labelsize=18); ax.set_ylim(575, 1145); ax.set_xlim(-0.5, 2.5)
for sp in ('top', 'right'): ax.spines[sp].set_visible(False)
for sp in ('left', 'bottom'): ax.spines[sp].set_color(S)
ax.text(2.47, 588, 'Illustrative', ha='right', fontsize=14, color=S, style='italic')
fig.tight_layout(); fig.savefig('uncertainty_2027.png', dpi=100, facecolor='white'); plt.close(fig)

# 8 Week 12: from evidence to recommendation (1679 x 560 px)
fig = plt.figure(figsize=(16.79, 5.6), dpi=100); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 16.79); ax.set_ylim(0, 5.6); ax.axis('off')
labs = ['Evidence from\nElements 1–5', 'How certain?\n(accuracy, CIs,\nlimitations)', 'Options for the\ndecision-maker', 'Recommendation\n(named decision)', 'What to monitor\nnext']
for i, (l, c) in enumerate(zip(labs, [G, T, O, K, R])):
    x = 0.5 + i * 3.2
    box(ax, x, 1.55, 2.75, 2.5, c, l, fs=18)
    if i < 4:
        ax.add_patch(FancyArrowPatch((x + 2.78, 2.8), (x + 3.17, 2.8), arrowstyle='-|>', mutation_scale=22, color=S, lw=4))
fig.savefig('evidence_2027.png', dpi=100, facecolor='white'); plt.close(fig)
print('ok3')
