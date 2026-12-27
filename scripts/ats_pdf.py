"""Generate editable ATS CVs; export with LibreOffice tagged PDF.
Run python scripts/ats_pdf.py, then soffice --headless --convert-to 'pdf:writer_pdf_Export:{\"UseTaggedPDF\":{\"type\":\"boolean\",\"value\":\"true\"}}' cv-ats-ar.docx cv-ats-en.docx.
Requires python-docx, PyMuPDF, Noto Sans Arabic and Arial-compatible fonts.
"""
from pathlib import Path
from ats_content import data
ROOT=Path(__file__).resolve().parents[1]

from docx import Document
from docx.shared import Mm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.table import WD_TABLE_ALIGNMENT
import fitz
from pathlib import Path
NAVY='14243B'; TEAL='278B87'; DKTEAL='236E6B'; IVORY='F7F5EF'
for qr in ['site','chatgpt','claude']:
    p=ROOT/'assets'/f'cv-qr-{qr}.svg'
    with fitz.open(p) as s:s[0].get_pixmap(matrix=fitz.Matrix(3,3),alpha=False).save(ROOT/f'qr-{qr}.png')

def font(r,lang,size,bold=False,color=NAVY):
    r.font.name='Noto Sans Arabic' if lang=='ar' else 'Arial'
    r.font.size=Pt(size);r.font.bold=bold;r.font.color.rgb=RGBColor.from_string(color)
    rpr=r._element.get_or_add_rPr()
    rf=rpr.rFonts
    rf.set(qn('w:cs'),'Noto Sans Arabic' if lang=='ar' else 'Arial')
    sz=OxmlElement('w:szCs');sz.set(qn('w:val'),str(int(size*2)));rpr.append(sz)
    if bold:
        b=OxmlElement('w:bCs');rpr.append(b)
def fmt(p,lang,after=0,before=0,lines=1.1):
    f=p.paragraph_format; f.space_after=Pt(after);f.space_before=Pt(before);f.line_spacing=Pt(16.2) if lang=='ar' else lines
    f.keep_together=True
    if lang=='ar':
        p.alignment=WD_ALIGN_PARAGRAPH.LEFT;pr=p._p.get_or_add_pPr()
        bid=OxmlElement('w:bidi');pr.append(bid)
    else:p.alignment=WD_ALIGN_PARAGRAPH.LEFT
    return p
def add(doc,txt,lang,size=10.5,bold=False,color=NAVY,after=2,before=0,lines=1.12,style=None):
    p=doc.add_paragraph(style=style);fmt(p,lang,after,before,lines);r=p.add_run(txt);font(r,lang,size,bold,color);return p
def rule(p,color=TEAL,sz='8'):
    pp=p._p.get_or_add_pPr();bs=OxmlElement('w:pBdr');b=OxmlElement('w:bottom');b.set(qn('w:val'),'single');b.set(qn('w:sz'),sz);b.set(qn('w:space'),'3');b.set(qn('w:color'),color);bs.append(b);pp.append(bs)
def heading(doc,txt,lang):
    p=add(doc,txt,lang,12.2,True,DKTEAL,5,6,1.05,style='Heading 1');rule(p,'D5DFDF','3');return p
def bullets(doc,ls,lang):
    for l in ls:
        p=add(doc,'• '+l,lang,10.4 if lang=='ar' else 10.7,after=3,lines=1.12)
        p.paragraph_format.keep_with_next=False
def create(lang,d):
    doc=Document();s=doc.sections[0];s.page_width=Mm(210);s.page_height=Mm(297);s.top_margin=Mm(12);s.bottom_margin=Mm(12);s.left_margin=Mm(16);s.right_margin=Mm(16)
    doc.core_properties.title=d['name']+' | CV';doc.core_properties.author=d['name'];doc.core_properties.subject='Professional CV'
    labels=d['labels']
    p=add(doc,d['name'],lang,20 if lang=='ar' else 16.5,True,NAVY,3,lines=1.05); p.paragraph_format.line_spacing=Pt(27) if lang=='ar' else 1.05
    add(doc,d['tag'],lang,11.3,True,DKTEAL,3,lines=1.08)
    if lang=='ar':
        add(doc,d['city'],lang,9.5,False,NAVY,0,lines=1.05)
        p=add(doc,'+966 55 986 0271 | me@ahusam.me | ahusam.me','en',9.5,False,NAVY,4,lines=1.05);p.alignment=WD_ALIGN_PARAGRAPH.RIGHT;rule(p)
    else:
        p=add(doc,d['city']+' | +966 55 986 0271 | me@ahusam.me | ahusam.me',lang,9.5,False,NAVY,5,lines=1.05);rule(p)
    heading(doc,labels[0],lang);add(doc,d['profile'],lang,10.4,after=2,lines=1.08)
    heading(doc,labels[1],lang);add(doc,d['skills'],lang,10.4,after=2,lines=1.08)
    heading(doc,labels[2],lang)
    for k in ['haram','muzn']:
        add(doc,d[k],lang,11.4,True,NAVY,1,3,1.05)
        add(doc,d[k+'_role'],lang,10.5,True,DKTEAL,3,0,1.05)
        bullets(doc,d[k+'_bullets'],lang)
    doc.add_page_break()
    p=add(doc,d['name'],lang,12.5,True,NAVY,4,lines=1.04);rule(p)
    for n,k in [(3,'project_bullets'),(4,'education'),(5,'certs')]:
        heading(doc,labels[n],lang);bullets(doc,d[k],lang)
    heading(doc,labels[6],lang);add(doc,d['langs'],lang,10.4,after=2,lines=1.08)
    heading(doc,labels[7],lang)
    t=doc.add_table(rows=1,cols=3);t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
    for n,(code,url,lbl) in enumerate(zip(['site','chatgpt','claude'],['ahusam.me','ahusam.me/g/','ahusam.me/c/'],d['qrlabels'])):
        cell=t.cell(0,n);cell.width=Mm(55)
        p=cell.paragraphs[0];p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.space_after=Pt(0)
        p.add_run().add_picture(str(ROOT/f'qr-{code}.png'),width=Mm(22))
        p=cell.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.space_before=Pt(0);p.paragraph_format.space_after=Pt(0);font(p.add_run(lbl+' | '+url),lang,8)
    dest=ROOT/f'cv-ats-{lang}.docx';doc.save(dest)
if __name__=='__main__':
    for lang,d in data.items():create(lang,d)
