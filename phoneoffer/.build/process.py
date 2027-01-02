import hashlib,os,sys
from PIL import Image, ImageOps
from rembg import remove,new_session
from catalog import P,BUY,CAT
S=None
files=sorted({x[4] for x in P}|{x[3] for x in BUY}|{x[2] for x in CAT})
def key(fn): return hashlib.md5(fn.encode()).hexdigest()[:10]
def local(fn): return 'raw/'+key(fn)+('.png' if fn.lower().endswith(('.svg','.png')) else '.jpg')
MODEL={'NVIDIA GeForce RTX 2060.jpg':'u2net'}
SESS={}
KEEP_BG={"Nintendo-Switch-Console-Docked-wJoyConRB.jpg"}
force=set(sys.argv[1:])
for fn in files:
    src=local(fn); dst='out/'+key(fn)+'.webp'
    if not os.path.exists(src) or (os.path.exists(dst) and key(fn) not in force): continue
    try: im=Image.open(src); im=ImageOps.exif_transpose(im).convert("RGBA")
    except Exception: print("bad",fn); continue
    a=im.getchannel('A'); transparent = a.getextrema()[0] < 250
    if not transparent:
        mn=MODEL.get(fn,'isnet-general-use')
        if mn not in SESS: SESS[mn]=new_session(mn)
        im=remove(im,session=SESS[mn],post_process_mask=True)
    bbox=im.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox()
    if bbox: im=im.crop(bbox)
    w,h=im.size; side=int(max(w,h)*1.12)
    can=Image.new('RGBA',(side,side),(0,0,0,0)); can.paste(im,((side-w)//2,(side-h)//2),im)
    can=can.resize((640,640),Image.LANCZOS)
    can.save(dst,'WEBP',quality=86,method=6)
    print('ok',('alpha' if transparent else 'rembg'),fn,flush=True)
