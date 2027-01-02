import json,urllib.request,urllib.parse,time,sys
UA={'User-Agent':'DigiClickAI-site/1.0 (digiclickai@gmail.com)'}
def api(params):
    params.update(format='json')
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
    for i in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
        except Exception as e: time.sleep(3*(i+1))
    return {}
groups={
 'ip18pro':['iPhone 17 Pro back','iPhone 17 Pro rear'],'ip17':['iPhone 17 back'],'ipair':['iPhone Air back'],'ip17e':['iPhone 16e back','iPhone 17e back'],
 'ip16pro':['iPhone 16 Pro back','iPhone 16 Pro Max back'],'ip16':['iPhone 16 back'],
 'ip15pro':['iPhone 15 Pro back','iPhone 15 Pro Max back'],'ip15':['iPhone 15 back'],
 'ip14pro':['iPhone 14 Pro back'],'ip14':['iPhone 14 back'],'ip13pro':['iPhone 13 Pro back'],'ip13':['iPhone 13 back','iPhone 13 mini back'],
 'ip12pro':['iPhone 12 Pro back'],'ip12':['iPhone 12 back'],'ip11pro':['iPhone 11 Pro back'],'ip11':['iPhone 11 back'],'ipse':['iPhone SE 2020 back','iPhone SE 2022 back'],
 's26u':['Galaxy S26 Ultra back','Galaxy S25 Ultra back'],'s26':['Galaxy S26 back'],'s25':['Galaxy S25 back','Galaxy S25 Edge back'],'s24u':['Galaxy S24 Ultra back'],'s24':['Galaxy S24 back'],'s24fe':['Galaxy S24 FE back'],
 's23u':['Galaxy S23 Ultra back'],'s23':['Galaxy S23 back'],'s22u':['Galaxy S22 Ultra back'],'s22':['Galaxy S22 back'],'s21u':['Galaxy S21 Ultra back'],'s21':['Galaxy S21 back'],
 'fold7':['Galaxy Z Fold 7 back','Galaxy Z Fold7'],'flip7':['Galaxy Z Flip 7 back','Galaxy Z Flip7'],'fold6':['Galaxy Z Fold 6 back'],'flip6':['Galaxy Z Flip 6 back'],'fold5':['Galaxy Z Fold 5 back'],'fold4':['Galaxy Z Fold 4 back'],'flip4':['Galaxy Z Flip 4 back'],
 'a56':['Galaxy A56 back','Galaxy A55 back'],'a36':['Galaxy A36 back','Galaxy A35 back'],'a16':['Galaxy A16 back','Galaxy A15 back']}
out={}
for g,qs in groups.items():
    titles=[]
    for q in qs:
        r=api(dict(action='query',list='search',srsearch=q+' filetype:bitmap',srnamespace=6,srlimit=12))
        for x in r.get('query',{}).get('search',[]):
            if x['title'] not in titles: titles.append(x['title'])
        time.sleep(1)
    info={}
    for i in range(0,len(titles),20):
        r=api(dict(action='query',titles='|'.join(titles[i:i+20]),prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=330))
        for p in r.get('query',{}).get('pages',{}).values():
            ii=(p.get('imageinfo') or [{}])[0]; md=ii.get('extmetadata',{})
            info[p['title']]=dict(thumb=ii.get('thumburl'),lic=md.get('LicenseShortName',{}).get('value',''),artist=md.get('Artist',{}).get('value',''),w=ii.get('width'),h=ii.get('height'))
        time.sleep(1)
    out[g]=[dict(title=t,**info.get(t,{})) for t in titles if info.get(t,{}).get('thumb')]
    print(g,len(out[g]),flush=True)
json.dump(out,open('cands.json','w'),indent=1)
