# Yalniz ABD, ucretsiz indirme, son derlemeyi surume bagla.
import time
from asc import *
V='f1cbee72-4433-47bf-aafc-5821cdce841b'
T=[x['id'] for x in api('GET','/v1/territories?limit=200')['data']];print('ulke',len(T))
z=api('POST','/v2/appAvailabilities',{'data':{'type':'appAvailabilities','attributes':{'availableInNewTerritories':False},'relationships':{'app':{'data':{'type':'apps','id':APP}},'territoryAvailabilities':{'data':[{'type':'territoryAvailabilities','id':'${t'+str(i)+'}'} for i in range(len(T))]}}},'included':[{'type':'territoryAvailabilities','id':'${t'+str(i)+'}','attributes':{'available':t=='USA'},'relationships':{'territory':{'data':{'type':'territories','id':t}}}} for i,t in enumerate(T)]});print('yalniz ABD','hata' not in z)
EN=int(open('tool/enaz').read())
for k in range(40):
    b=api('GET',f'/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=1')['data'][0]
    if int(b['attributes']['version'])>EN and b['attributes']['processingState']=='VALID':break
    time.sleep(15)
else:raise SystemExit('yeni derleme hazir degil')
print('derleme',b['attributes']['version']);r=api('PATCH',f'/v1/appStoreVersions/{V}/relationships/build',{'data':{'type':'builds','id':b['id']}});print('baglandi','hata' not in r)
print('---');import durum
