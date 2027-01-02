import hashlib,urllib.parse,subprocess,time,os
from catalog import P,BUY,CAT
files=sorted({x[4] for x in P}|{x[3] for x in BUY}|{x[2] for x in CAT})
def url(fn,w):
    f=fn.replace(' ','_'); h=hashlib.md5(f.encode()).hexdigest(); q=urllib.parse.quote(f)
    ext='.png' if f.lower().endswith('.svg') else ''
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}{ext}"
def local(fn): return 'raw/'+hashlib.md5(fn.encode()).hexdigest()[:10]+('.png' if fn.lower().endswith(('.svg','.png')) else '.jpg')
dead=set()
for rnd in range(40):
    todo=[f for f in files if not os.path.exists(local(f)) and f not in dead]
    print('round',rnd,'todo',len(todo),flush=True)
    if not todo: break
    for f in todo:
        got=None
        for w in (960,1280,500,330):
            r=subprocess.run(['curl','-s','-o','tmp.img','-w','%{http_code}','-A','DigiClickPreviewBuilder/1.0 (digiclickai@gmail.com)',url(f,w)],capture_output=True,text=True).stdout
            if r=='200': got=w; os.replace('tmp.img',local(f)); break
            if r in('404','400'): dead.add(f); break
            time.sleep(1.5)
        print(got or r,f,flush=True); time.sleep(2)
    time.sleep(30)
print('dead',dead)
