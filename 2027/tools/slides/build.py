import os, re, sys, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from merge import merge
from spec import W
from pptx import Presentation
from pptx.util import Emu
import tts
from renumber_2027 import renum

D = lambda i: f'/tmp/decks/D{i:02d}'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
os.makedirs(OUT, exist_ok=True)
WEEK_DATE = {1: '21 Jul', 2: '28 Jul', 3: '4 Aug', 4: '11 Aug', 5: '18 Aug', 6: '1 Sep', 7: '8 Sep', 8: '15 Sep', 9: '22 Sep', 10: '29 Sep', 11: '6 Oct', 12: '13 Oct'}
problems = []

def set_par(par, text):
    runs = par.runs
    if not runs:
        par.text = text; return
    runs[0].text = text
    for r in runs[1:]:
        r._r.getparent().remove(r._r)

def text_shapes(slide):
    return [sh for sh in slide.shapes if sh.has_text_frame and sh.text_frame.text.strip() and not sh.name.startswith('Slide Number')]

def set_shape(sh, text):
    ps = sh.text_frame.paragraphs
    set_par(ps[0], text)
    for p in ps[1:]:
        p._p.getparent().remove(p._p)

def script_of(slide):
    return slide.notes_slide.notes_text_frame.text

def set_script(slide, body):
    tf = slide.notes_slide.notes_text_frame
    head = tf.text.split('\n')[0]
    assert head.startswith('VOICE-OVER SCRIPT'), head
    tf.text = head + '\n' + body

def build(w):
    spec = W[w]; name = spec['name']
    footer = f'ENV306/506 · Week {w} · {name}'
    raw = f'{OUT}/raw_week{w:02d}.pptx'
    merge([(D(d), k) for d, k, _ in spec['slides']], D(spec['slides'][0][0]), raw, footer, f'WEEK {w}', f'/tmp/mwork{w}')
    prs = Presentation(raw)
    for slide in prs.slides:                                   # 2026 text -> 2027 prac numbering, before the spec edits
        def walk(shapes):
            for sh in shapes:
                if sh.shape_type == 6:
                    walk(sh.shapes)
                if sh.has_text_frame:
                    for p in sh.text_frame.paragraphs:
                        for r in p.runs:
                            r.text = renum(r.text)
                if getattr(sh, 'has_table', False) and sh.has_table:
                    for row in sh.table.rows:
                        for c in row.cells:
                            for p in c.text_frame.paragraphs:
                                for r in p.runs:
                                    r.text = renum(r.text)
        walk(slide.shapes)
        tf = slide.notes_slide.notes_text_frame
        head, _, body = tf.text.partition('\n')
        tf.text = head + '\n' + renum(body)
    for n, ((d, k, e), slide) in enumerate(zip(spec['slides'], prs.slides), 1):
        ts = text_shapes(slide)
        t = e.get('text', {})
        if '@date' in t:                                   # title slide: main, sub, date, tags in shape order
            for sh, key in zip(ts, ['@main', '@sub', '@date', '@tags']):
                set_shape(sh, t[key])
        else:
            for old, new in t.items():
                hit = False
                for sh in ts:
                    for p in sh.text_frame.paragraphs:
                        if p.text == old:
                            set_par(p, new); hit = True
                if not hit: problems.append(f'W{w} slide {n} (D{d} S{k}): text not found: {old[:60]}')
        if 'title_text' in e:
            set_shape(ts[0], e['title_text'])
        if 'glance' in e:
            boxes = [sh for sh in ts[1:]]
            col = lambda x: [b for b in boxes if abs(b.left - x) < 20000]
            labels = sorted(col(411480), key=lambda b: b.top); topics = sorted(col(1874520), key=lambda b: b.top); tags = sorted(col(7178040), key=lambda b: b.top)
            assert len(labels) == 4 and len(topics) == 4, (w, n, len(labels), len(topics))
            for i, (lab, top, tag) in enumerate(e['glance']):
                set_shape(labels[i], lab)
                # the tag box (if any) on this row: same vertical band as the topic
                row_tags = [g for g in tags if abs((g.top + g.height / 2) - (topics[i].top + topics[i].height / 2)) < 400000]
                if row_tags:
                    set_shape(row_tags[0], tag if tag else ' ')
                    set_shape(topics[i], top)
                else:
                    set_shape(topics[i], top + (f' ({tag})' if tag else ''))
        if 'before' in e:
            items = ts[1:]
            assert len(items) == len(e['before']), (w, n, len(items))
            for sh, txt in zip(items, e['before']):
                set_shape(sh, txt)
        # voice-over script
        if 'script' in e:
            set_script(slide, e['script'])
        elif 'script_sub' in e:
            s = script_of(slide); body = s.split('\n', 1)[1]
            for old, new in e['script_sub']:
                if old not in body: problems.append(f'W{w} slide {n} (D{d} S{k}): script text not found: {old[:60]}')
                body = body.replace(old, new)
            set_script(slide, body)
        # slide number (field cached text)
        for sh in slide.shapes:
            if sh.name.startswith('Slide Number') and sh.has_text_frame:
                for r in sh._element.iter('{http://schemas.openxmlformats.org/drawingml/2006/main}t'):
                    r.text = str(n)
        # check-your-understanding slides: the answers stay in the speaker note but are not voiced
        s = script_of(slide); body = s.split('\n', 1)[1]
        if 'ANSWERS:' in body and 'Pause the recording' not in body:
            set_script(slide, body.replace('ANSWERS:', 'Pause the recording and try them first: the answers are in the speaker notes. ANSWERS:', 1))
        # re-voice
        s = script_of(slide); head, body = s.split('\n', 1)
        gender = 'female' if 'female' in head else 'male'; acc = 'GB' if 'British' in head else 'US'
        spoken = body.split('\n\nSources:')[0].split('\n\nFigure:')[0].split('ANSWERS:')[0].strip()
        mp3 = f'/tmp/vo_w{w}_{n}.mp3'
        tts.synth(spoken, (gender, acc), mp3)
        media = [r for r in slide.part.rels.values() if r.reltype.endswith('/media') or r.reltype.endswith('/audio')]
        assert media, (w, n)
        for r in media:
            r.target_part._blob = open(mp3, 'rb').read()
        os.remove(mp3)
        for img_name, new_png in e.get('images', {}).items():
            hit = [r for r in slide.part.rels.values() if r.reltype.endswith('/image') and r.target_part.partname.endswith(img_name)]
            if not hit: problems.append(f'W{w} slide {n}: image {img_name} not found')
            for r in hit: r.target_part._blob = open(new_png, 'rb').read()
    out = f'{OUT}/ENV306-506_Week{w:02d}_Lecture_2027.pptx'
    prs.save(out); os.remove(raw)
    return out

if __name__ == '__main__':
    weeks = [int(x) for x in sys.argv[1:]] or sorted(W)
    for w in weeks:
        print('built', build(w), flush=True)
    print('\n'.join(problems) if problems else 'no problems')
