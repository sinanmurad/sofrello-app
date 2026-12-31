# Inceleme paketini hazirlar, uc oge de tamamsa incelemeye gonderir.
from asc import *
V='f1cbee72-4433-47bf-aafc-5821cdce841b'
x=api('GET',f'/v1/apps/{APP}/appPriceSchedule?include=manualPrices,baseTerritory');m=[i for i in x.get('included',[]) if i['type']=='appPrices'];print('fiyat kaydi',len(m))
if not m:
    p=api('GET',f'/v1/apps/{APP}/appPricePoints?filter[territory]=USA&limit=5').get('data',[]);z=[q for q in p if float(q['attributes']['customerPrice'])==0]
    if z:
        r=api('POST','/v1/appPriceSchedules',{'data':{'type':'appPriceSchedules','relationships':{'app':{'data':{'type':'apps','id':APP}},'baseTerritory':{'data':{'type':'territories','id':'USA'}},'manualPrices':{'data':[{'type':'appPrices','id':'${p}'}]}}},'included':[{'type':'appPrices','id':'${p}','attributes':{'startDate':None},'relationships':{'appPricePoint':{'data':{'type':'appPricePoints','id':z[0]['id']}}}}]});print('ucretsiz','hata' not in r)
s=[q for q in api('GET',f'/v1/reviewSubmissions?filter[app]={APP}').get('data',[]) if q['attributes']['state']=='READY_FOR_REVIEW']
s=s[0] if s else api('POST','/v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}}).get('data')
print('paket',s and s['attributes']['state'])
def ekle(iliski,tip,i):
    r=api('POST','/v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':s['id']}},iliski:{'data':{'type':tip,'id':i}}}}});print('ekle',iliski,'hata' not in r)
ekle('appStoreVersion','appStoreVersions',V)
ekle('subscriptionGroupVersion','subscriptionGroupVersions','e30d9223-5826-4141-9235-ad01b17cb4d0')
ekle('subscriptionVersion','subscriptionVersions','2fd5face-db10-49a1-be5b-2c2dae3a5847')
for i in api('GET',f"/v1/reviewSubmissions/{s['id']}/items?include=appStoreVersion,subscriptionVersion,subscriptionGroupVersion").get('data',[]):print('OGE',i['attributes'],[k for k,v in i['relationships'].items() if v.get('data')])
n=len(api('GET',f"/v1/reviewSubmissions/{s['id']}/items").get('data',[]));print('oge sayisi',n)
if n!=3:raise SystemExit('GONDERILMEDI: 3 oge olmali (surum, grup, abonelik)')
r=api('PATCH',f"/v1/reviewSubmissions/{s['id']}",{'data':{'type':'reviewSubmissions','id':s['id'],'attributes':{'submitted':True}}});print('GONDERILDI' if 'hata' not in r else 'OLMADI',(r.get('data') or {}).get('attributes'))
