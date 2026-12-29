"""Merge slides from several unpacked decks (same template) into one new deck.
merge(spec, base_dir, out_pptx, footer_text, footer_label): spec = [(deck_dir, slide_number_1based), ...]"""
import os, re, shutil, zipfile, posixpath, hashlib
NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
def slide_order(d):
    pres = open(f'{d}/ppt/presentation.xml', encoding='utf-8').read()
    rels = open(f'{d}/ppt/_rels/presentation.xml.rels', encoding='utf-8').read()
    rmap = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"', rels)) | {a: b for b, a in re.findall(r'Target="([^"]+)"[^>]*Id="(rId\d+)"', rels)}
    ids = re.findall(r'<p:sldId [^>]*r:id="(rId\d+)"', pres)
    return [rmap[i] for i in ids]   # e.g. 'slides/slide3.xml'
def rels_of(path):
    return open(path, encoding='utf-8').read() if os.path.exists(path) else None
def merge(spec, base_dir, out_pptx, footer_text, footer_label, work):
    if os.path.exists(work): shutil.rmtree(work)
    shutil.copytree(base_dir, work)
    # remove all slides and notes from the base copy
    for sub in ['ppt/slides', 'ppt/slides/_rels', 'ppt/notesSlides', 'ppt/notesSlides/_rels', 'ppt/media']:
        p = f'{work}/{sub}'
        for f in os.listdir(p) if os.path.exists(p) else []:
            if os.path.isfile(f'{p}/{f}'): os.remove(f'{p}/{f}')
    ct = open(f'{work}/[Content_Types].xml', encoding='utf-8').read()
    ct = re.sub(r'<Override PartName="/ppt/(slides|notesSlides)/[^"]+"[^>]*/>', '', ct)
    prels = open(f'{work}/ppt/_rels/presentation.xml.rels', encoding='utf-8').read()
    prels = re.sub(r'<Relationship [^>]*Target="slides/slide\d+\.xml"[^>]*/>', '', prels)
    pres = open(f'{work}/ppt/presentation.xml', encoding='utf-8').read()
    used = [int(x) for x in re.findall(r'Id="rId(\d+)"', prels)]
    nid = max(used) + 1
    sld_ids = []
    for n, (d, k) in enumerate(spec, 1):
        src = slide_order(d)[k - 1]                      # 'slides/slideX.xml'
        sname = posixpath.basename(src)
        xml = open(f'{d}/ppt/{src}', encoding='utf-8').read()
        rels = open(f'{d}/ppt/slides/_rels/{sname}.rels', encoding='utf-8').read()
        def fix_target(m):
            t = m.group(1)
            if t.startswith('../media/'):
                b = posixpath.basename(t); new = f's{n:02d}-{b}'
                shutil.copy(f'{d}/ppt/media/{b}', f'{work}/ppt/media/{new}')
                return f'Target="../media/{new}"'
            if t.startswith('../notesSlides/'):
                nb = posixpath.basename(t)
                nx = open(f'{d}/ppt/notesSlides/{nb}', encoding='utf-8').read()
                nr = open(f'{d}/ppt/notesSlides/_rels/{nb}.rels', encoding='utf-8').read()
                nr = re.sub(r'Target="\.\./slides/slide\d+\.xml"', f'Target="../slides/slide{n}.xml"', nr)
                open(f'{work}/ppt/notesSlides/notesSlide{n}.xml', 'w', encoding='utf-8').write(nx)
                open(f'{work}/ppt/notesSlides/_rels/notesSlide{n}.xml.rels', 'w', encoding='utf-8').write(nr)
                return f'Target="../notesSlides/notesSlide{n}.xml"'
            if t.startswith('../slideLayouts/') or t.startswith('http'):
                return m.group(0)
            raise ValueError('unexpected target ' + t)
        rels = re.sub(r'Target="([^"]+)"', fix_target, rels)
        open(f'{work}/ppt/slides/slide{n}.xml', 'w', encoding='utf-8').write(xml)
        open(f'{work}/ppt/slides/_rels/slide{n}.xml.rels', 'w', encoding='utf-8').write(rels)
        ct = ct.replace('</Types>', f'<Override PartName="/ppt/slides/slide{n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
                        f'<Override PartName="/ppt/notesSlides/notesSlide{n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/></Types>')
        rid = f'rId{nid}'; nid += 1
        prels = prels.replace('</Relationships>', f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{n}.xml"/></Relationships>')
        sld_ids.append(f'<p:sldId id="{255 + n}" r:id="{rid}"/>')
    pres = re.sub(r'<p:sldIdLst>.*?</p:sldIdLst>', '<p:sldIdLst>' + ''.join(sld_ids) + '</p:sldIdLst>', pres, flags=re.S)
    open(f'{work}/ppt/presentation.xml', 'w', encoding='utf-8').write(pres)
    open(f'{work}/ppt/_rels/presentation.xml.rels', 'w', encoding='utf-8').write(prels)
    open(f'{work}/[Content_Types].xml', 'w', encoding='utf-8').write(ct)
    # footer in the content layout
    for L in (2, 4):
        lp = f'{work}/ppt/slideLayouts/slideLayout{L}.xml'; lx = open(lp, encoding='utf-8').read()
        lx = lx.replace('· CDU 2026', '· CDU 2027'); lx = re.sub(r'<a:t>ENV306/506 · Day \d+ · [^<]*</a:t>', f'<a:t>{footer_text}</a:t>', lx)
        open(lp, 'w', encoding='utf-8').write(lx)
    lp = f'{work}/ppt/slideLayouts/slideLayout3.xml'; lx = open(lp, encoding='utf-8').read()
    lx = re.sub(r'<a:t>ENV306/506 · Day \d+ · [^<]*</a:t>', f'<a:t>{footer_text}</a:t>', lx)
    lx = re.sub(r'<a:t>DAY \d+</a:t>', f'<a:t>{footer_label}</a:t>', lx)
    open(lp, 'w', encoding='utf-8').write(lx)
    # docProps app.xml slide count is informational; leave. Zip.
    if os.path.exists(out_pptx): os.remove(out_pptx)
    with zipfile.ZipFile(out_pptx, 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(f'{work}/[Content_Types].xml', '[Content_Types].xml')
        for root, _, files in os.walk(work):
            for f in files:
                full = os.path.join(root, f); arc = os.path.relpath(full, work)
                if arc != '[Content_Types].xml': z.write(full, arc)
