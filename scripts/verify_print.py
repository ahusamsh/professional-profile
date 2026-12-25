"""Decode physical QR symbols from the page raster, independently of the PDF annotations."""
from ctypes import CDLL,c_void_p as ptr,c_uint as uint,c_char_p as string,c_int as num,c_ulong
import ctypes.util
soname=ctypes.util.find_library('zbar')
if not soname:raise RuntimeError('Install libzbar0 for the PDF checks')
lib=CDLL(soname)
def function(name,out,*args):
    f=getattr(lib,'zbar_'+name)
    f.restype=out
    f.argtypes=list(args)
    return f
def read(gray,w,h):
    scanner=function('image_scanner_create',ptr)()
    # Restrict the decoder to the QR symbology (ZBAR_QRCODE = 64).
    configure=function('image_scanner_set_config',num,ptr,num,num,num)
    assert configure(scanner,0,0,0)==0 and configure(scanner,64,0,1)==0
    image=function('image_create',ptr)()
    try:
        function('image_set_format',None,ptr,c_ulong)(image,int.from_bytes(b'Y800','little'))
        function('image_set_size',None,ptr,uint,uint)(image,w,h)
        function('image_set_data',None,ptr,string,c_ulong,ptr)(image,gray,len(gray),None)
        n=function('scan_image',num,ptr,ptr)(scanner,image)
        assert n>=0
        sym=function('image_first_symbol',ptr,ptr)(image)
        out=[]
        while sym:
            out.append(function('symbol_get_data',string,ptr)(sym).decode())
            sym=function('symbol_next',ptr,ptr)(sym)
        return sorted(out)
    finally:
        function('image_destroy',None,ptr)(image)
        function('image_scanner_destroy',None,ptr)(scanner)

def verify_files(k):
    import fitz
    qr=k['qr']
    contact=k['public_contact']
    expected_links={qr[key] for key in ('site','chatgpt','claude')}|{
        'tel:'+contact['phone'],'mailto:'+contact['email']}
    scans=0
    for lang in ('ar','en'):
        for stem in ('cv','card'):
            card=stem=='card'
            expected=sorted([qr['card' if card else 'site'],qr['chatgpt'],qr['claude']])
            size=(53.98,85.6) if card else (210,297)
            name=f'{stem}-{lang}.pdf'
            with fitz.open(name) as doc:
                assert len(doc)==2,name
                for page in doc:
                    mm=[d*25.4/72 for d in (page.rect.width,page.rect.height)]
                    assert all(abs(a-b)<.05 for a,b in zip(mm,size)),(name,mm)
                    links={link.get('uri') for link in page.get_links()}
                    assert links==(expected_links if page.number==int(card) else {qr['site']}),(name,links)
                    text=page.get_text()
                    if not card:
                        assert len(text)>1050,(name,len(text))
                        if page.number==0:
                            for row in k['metrics']:
                                if row['id'] in {f'M{i}' for i in range(35,42)}:
                                    number=format(row['value'],',')
                                    assert number in text,(name,number)
                        else:
                            assert 'MBA' in text and '2024' in text,name
                    if page.number!=int(card):continue
                    for dpi in (200,300,450):
                        p=page.get_pixmap(dpi=dpi,colorspace=fitz.csGRAY)
                        result=read(p.samples,p.width,p.height)
                        assert result==expected,(name,dpi,result)
                        scans+=len(result)
                print(name,len(doc),'page(s), dimensions and clickable links passed')
    print(scans,'QR decodes at 200, 300 and 450 dpi matched the approved URLs')
    for lang in ('ar','en'):
        preview=fitz.Pixmap(f'assets/card-{lang}.png')
        if preview.alpha:
            preview=fitz.Pixmap(preview,0)
        gray=fitz.Pixmap(fitz.csGRAY,preview)
        assert (gray.width,gray.height)==(1200,630)
        assert read(gray.samples,gray.width,gray.height)==sorted([qr['card'],qr['chatgpt'],qr['claude']])
    print('6 QR decodes from the two link previews matched the card destinations')
