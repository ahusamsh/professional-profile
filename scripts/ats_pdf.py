"""Generate branded single-column ATS CVs. Export DOCX using LibreOffice tagged PDF."""
from pathlib import Path
from ats_content import data
ROOT=Path(__file__).resolve().parents[1]
from docx import Document
from docx.shared import Mm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH,WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.table import WD_TABLE_ALIGNMENT
import fitz,re
NAVY='14243B'; TEAL='278B87'; DKTEAL='236E6B'; IVORY='F7F5EF'; TEXT='172738'; WHITE='FFFFFF'; SOFT='C6DFDB'
for qr in ['site','chatgpt','claude']:
    p=ROOT/'assets'/f'cv-qr-{qr}.svg'
    with fitz.open(p) as s:s[0].get_pixmap(matrix=fitz.Matrix(3,3),alpha=False).save(ROOT/f'qr-{qr}.png')

def font(r,lang,size,bold=False,color=TEXT):
    fam='Noto Sans Arabic' if lang=='ar' else 'Arial'
    r.font.name=fam
    r.font.size=Pt(size);r.font.bold=bold;r.font.color.rgb=RGBColor.from_string(color)
    rpr=r._element.get_or_add_rPr()
    rpr.rFonts.set(qn('w:cs'),fam)
    sz=OxmlElement('w:szCs');sz.set(qn('w:val'),str(int(size*2)));rpr.append(sz)
    if bold:
        b=OxmlElement('w:bCs');rpr.append(b)
def fmt(p,lang,after=0,before=0,leading=16):
    f=p.paragraph_format
    f.space_after=Pt(after);f.space_before=Pt(before);f.line_spacing=Pt(leading)
    f.keep_together=True
    p.alignment=WD_ALIGN_PARAGRAPH.LEFT
    if lang=='ar':
        pr=p._p.get_or_add_pPr()
        bid=OxmlElement('w:bidi');pr.append(bid)
    return p
def add(doc,txt,lang,size=11,bold=False,color=TEXT,after=3,before=0,leading=None,style=None,emphasize=False):
    p=doc.add_paragraph(style=style)
    fmt(p,lang,after,before,leading or (17.2 if lang=='ar' else 14.1))
    if emphasize:
        # Keep all factual text and punctuation in their original logical sequence.
        for part in re.split(r'((?<!\d)\d{1,3}(?:,\d{3})+(?!\d))',txt):
            if part:
                num=bool(re.fullmatch(r'\d{1,3}(?:,\d{3})+',part))
                font(p.add_run(part),lang,size,bold or num,DKTEAL if num else color)
    else:
        font(p.add_run(txt),lang,size,bold,color)
    return p
def shade(p,fill):
    pp=p._p.get_or_add_pPr()
    sh=OxmlElement('w:shd');sh.set(qn('w:val'),'clear');sh.set(qn('w:color'),'auto');sh.set(qn('w:fill'),fill);pp.append(sh)
def padding(p,side=8):
    f=p.paragraph_format
    f.left_indent=Pt(side);f.right_indent=Pt(side)
def panel_edges(p,fill):
    pp=p._p.get_or_add_pPr()
    bs=OxmlElement('w:pBdr')
    for side in ('left','right'):
        b=OxmlElement('w:'+side)
        b.set(qn('w:val'),'single');b.set(qn('w:sz'),'8');b.set(qn('w:space'),'8');b.set(qn('w:color'),fill)
        bs.append(b)
    pp.append(bs)
def head_panel(doc,d,lang):
    # The signature is the established brand asset, not a substitute for the
    # actual first-page text name; the logo remains a single decorative image.
    p=doc.add_paragraph()
    f=p.paragraph_format;f.space_before=Pt(0);f.space_after=Pt(0)
    f.line_spacing=1.0;f.keep_with_next=True
    p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(ROOT/'assets'/'identity-signature.png'),width=Mm(120 if lang=='ar' else 108))
    # A neutral ivory panel complements the original navy calligraphy.
    shade(p,IVORY);padding(p,11);panel_edges(p,IVORY)
    if lang=='ar':
        p=add(doc,d['name']+' | '+d['city'],lang,10.4,True,WHITE,0,0,20)
        shade(p,NAVY);padding(p,11);panel_edges(p,NAVY)
        p=add(doc,d['tag'],lang,12,True,SOFT,0,0,23)
        shade(p,NAVY);padding(p,11);panel_edges(p,NAVY)
        p=add(doc,'+966 55 986 0271 | me@ahusam.me | ahusam.me','en',10,False,WHITE,0,0,20)
        p.alignment=WD_ALIGN_PARAGRAPH.RIGHT
    else:
        p=add(doc,d['name'],lang,16.5,True,WHITE,0,0,29)
        shade(p,NAVY);padding(p,11);panel_edges(p,NAVY)
        p=add(doc,d['tag'],lang,10.3,True,SOFT,0,0,19)
        shade(p,NAVY);padding(p,11);panel_edges(p,NAVY)
        p=add(doc,d['city']+' | +966 55 986 0271 | me@ahusam.me | ahusam.me',lang,10,False,WHITE,0,0,21)
    shade(p,NAVY);padding(p,11);panel_edges(p,NAVY)
    p.paragraph_format.space_after=Pt(10)
def heading(doc,txt,lang):
    p=add(doc,txt,lang,13.7 if lang=='ar' else 13.0,True,NAVY,5,9,22 if lang=='ar' else 19,style='Heading 1')
    shade(p,IVORY);padding(p,7)
    p.paragraph_format.keep_with_next=True
    return p
def bullets(doc,ls,lang,size=None):
    for l in ls:
        p=add(doc,'• '+l,lang,size or (10.75 if lang=='ar' else 10.6),False,TEXT,4.5,0,17.2 if lang=='ar' else 14.1,emphasize=True)
        p.paragraph_format.keep_with_next=False
def create(lang,d):
    doc=Document();s=doc.sections[0];s.page_width=Mm(210);s.page_height=Mm(297)
    s.top_margin=Mm(13);s.bottom_margin=Mm(13);s.left_margin=Mm(15);s.right_margin=Mm(15)
    doc.core_properties.title=d['name']+' | CV';doc.core_properties.author=d['name'];doc.core_properties.subject='Professional CV'
    labels=d['labels']
    head_panel(doc,d,lang)
    heading(doc,labels[0],lang);add(doc,d['profile'],lang,11 if lang=='ar' else 10.7,after=3)
    heading(doc,labels[1],lang);add(doc,d['skills'],lang,10.75 if lang=='ar' else 10.6,after=3)
    heading(doc,labels[2],lang)
    for idx,k in enumerate(['haram','muzn']):
        p=add(doc,d[k],lang,13 if lang=='ar' else 12.6,True,NAVY,2,6 if idx else 2,20 if lang=='ar' else 16)
        p.paragraph_format.keep_with_next=True
        p=add(doc,d[k+'_role'],lang,10.75 if lang=='ar' else 10.4,True,DKTEAL,5,0,17 if lang=='ar' else 14)
        p.paragraph_format.keep_with_next=True
        bullets(doc,d[k+'_bullets'],lang)
    p=add(doc,d['name'],lang,15 if lang=='ar' else 13.5,True,WHITE,4,0,27 if lang=='ar' else 23)
    p.paragraph_format.page_break_before=True
    shade(p,NAVY);padding(p,8);panel_edges(p,NAVY)
    for n,k in [(3,'project_bullets'),(4,'education'),(5,'certs')]:
        heading(doc,labels[n],lang);bullets(doc,d[k],lang)
    heading(doc,labels[6],lang);add(doc,d['langs'],lang,10.7,after=2)
    heading(doc,labels[7],lang)
    t=doc.add_table(rows=1,cols=3);t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
    for n,(code,url,lbl) in enumerate(zip(['site','chatgpt','claude'],['ahusam.me','ahusam.me/g/','ahusam.me/c/'],d['qrlabels'])):
        cell=t.cell(0,n);cell.width=Mm(55)
        p=cell.paragraphs[0];p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.space_after=Pt(0)
        p.add_run().add_picture(str(ROOT/f'qr-{code}.png'),width=Mm(23))
        p=cell.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.space_before=Pt(0);p.paragraph_format.space_after=Pt(0);font(p.add_run(lbl+' | '+url),lang,9)
    dest=ROOT/f'cv-ats-{lang}.docx';doc.save(dest)
if __name__=='__main__':
    for lang,d in data.items():create(lang,d)
