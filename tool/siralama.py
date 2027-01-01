# Genel App Store arama sirasi (iTunes Search API, herkese acik veri).
import hepsi  # once uc uygulamanin durumu (sadece okur)
import json,time,urllib.parse,urllib.request,sys
T={'gb':['food safety log','food safety diary','food safety','haccp','haccp app','sfbb','safer food better business','food hygiene','food hygiene records','temperature log','fridge temperature log','fridge temperature','kitchen checklist','kitchen diary','allergen matrix','restaurant checklist','cleaning schedule kitchen','food temperature log','eho'],
'au':['food safety log','food safety','haccp','food safety program','food safety supervisor','temperature log','fridge temperature log','food temperature log','restaurant checklist'],
'nz':['food safety log','food safety','haccp','food control plan','fcp','temperature log','fridge temperature log','food temperature log']}
for c,ts in T.items():
  for t in ts:
    u='https://itunes.apple.com/search?'+urllib.parse.urlencode(dict(term=t,country=c,entity='software',limit=100))
    for k in range(3):
      try: r=json.load(urllib.request.urlopen(u,timeout=30))['results'];break
      except Exception as e: r=None;time.sleep(15)
    if r is None: print(c,t,'HATA');continue
    n=next((i+1 for i,a in enumerate(r) if a['trackName'].startswith('Kitchen Diary')),0)
    print(f'## {c} | {t} | biz {n or "yok"} / {len(r)}')
    print('   '+' ; '.join(f"{a['trackName'][:45]} ({a.get('userRatingCount',0)})" for a in r[:6]))
    time.sleep(3.2)
for c in ('gb','au','nz'):
  r=json.load(urllib.request.urlopen('https://itunes.apple.com/search?'+urllib.parse.urlencode(dict(term='Kitchen Diary Food Safety Log',country=c,entity='software',limit=5)),timeout=30))['results']
  for a in r:
    if a['trackName'].startswith('Kitchen Diary'): print(c,a['trackId'],a['trackName'],'yorum',a.get('userRatingCount'),a.get('averageUserRating'),a.get('version'),a.get('languageCodesISO2A'))
