# Disaridan en fazla 10 kisilik TestFlight daveti. Baglanti kayda sifreli yazilir.
import base64
from asc import *
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding
V='f1cbee72-4433-47bf-aafc-5821cdce841b'
g=[x for x in api('GET',f'/v1/betaGroups?filter[app]={APP}&limit=50')['data'] if x['attributes']['name']=='US early testers']
if g:g=g[0]
else:g=api('POST','/v1/betaGroups',{'data':{'type':'betaGroups','attributes':{'name':'US early testers','publicLinkEnabled':True,'publicLinkLimitEnabled':True,'publicLinkLimit':10,'feedbackEnabled':True},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})['data']
D='Sofrello plans five dinners for the week that fit your grocery budget, with a shopping list and prices.\n\nPrices in the app start as US estimates. We would love to know if it reads your own grocery receipt correctly. The photo is read on your iPhone and is never uploaded.\n\nThe subscription is free in this test. You will not be charged.'
L=api('GET',f'/v1/apps/{APP}/betaAppLocalizations')['data'];A={'description':D,'feedbackEmail':'support@kitchendiary.app','marketingUrl':'https://sinanmurad.github.io/sofrello/','privacyPolicyUrl':'https://sinanmurad.github.io/sofrello/privacy.html'}
e=[x for x in L if x['attributes']['locale']=='en-US']
r=api('PATCH',f"/v1/betaAppLocalizations/{e[0]['id']}",{'data':{'type':'betaAppLocalizations','id':e[0]['id'],'attributes':A}}) if e else api('POST','/v1/betaAppLocalizations',{'data':{'type':'betaAppLocalizations','attributes':{**A,'locale':'en-US'},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})
print('aciklama','hata' not in r)
c=api('GET',f'/v1/appStoreVersions/{V}/appStoreReviewDetail')['data']['attributes'];d=api('GET',f'/v1/apps/{APP}/betaAppReviewDetail')['data']
r=api('PATCH',f"/v1/betaAppReviewDetails/{d['id']}",{'data':{'type':'betaAppReviewDetails','id':d['id'],'attributes':{**{k:c[k] for k in('contactFirstName','contactLastName','contactPhone','contactEmail')},'demoAccountRequired':False,'notes':'No account is needed. Tap Plan my week to see five dinners. The subscription opens recipes, the shopping list and receipt reading.'}}});print('iletisim','hata' not in r)
b=api('GET',f'/v1/appStoreVersions/{V}/build')['data'];print('derleme',b['attributes']['version'],b['attributes']['processingState'])
W='What to test:\n1. Tap Plan my week.\n2. Open Receipts and take a photo of a recent grocery receipt. If the subscription screen opens, subscribe: it is free in this test.\n3. Check whether each price and food is right, then tell us what was wrong.'
bl=api('GET',f"/v1/builds/{b['id']}/betaBuildLocalizations")['data'];bl=[x for x in bl if x['attributes']['locale']=='en-US']
r=api('PATCH',f"/v1/betaBuildLocalizations/{bl[0]['id']}",{'data':{'type':'betaBuildLocalizations','id':bl[0]['id'],'attributes':{'whatsNew':W}}}) if bl else api('POST','/v1/betaBuildLocalizations',{'data':{'type':'betaBuildLocalizations','attributes':{'locale':'en-US','whatsNew':W},'relationships':{'build':{'data':{'type':'builds','id':b['id']}}}}})
print('ne denenecek','hata' not in r)
r=api('POST',f"/v1/betaGroups/{g['id']}/relationships/builds",{'data':[{'type':'builds','id':b['id']}]});print('gruba eklendi','hata' not in r)
s=api('GET',f"/v1/betaAppReviewSubmissions?filter[build]={b['id']}").get('data')
if not s:s=[api('POST','/v1/betaAppReviewSubmissions',{'data':{'type':'betaAppReviewSubmissions','relationships':{'build':{'data':{'type':'builds','id':b['id']}}}}}).get('data')]
print('TESTFLIGHT INCELEME',s[0] and s[0]['attributes'])
g=api('GET',f"/v1/betaGroups/{g['id']}")['data']['attributes'];print({k:g[k] for k in('publicLinkEnabled','publicLinkLimitEnabled','publicLinkLimit')})
k=serialization.load_pem_public_key(open('tool/acik.pem','rb').read())
print('SIFRELI',base64.b64encode(k.encrypt((g['publicLink'] or 'yok').encode(),padding.OAEP(padding.MGF1(hashes.SHA256()),hashes.SHA256(),None))).decode())
v=api('GET',f'/v1/appStoreVersions/{V}')['data']['attributes'];print('ANA INCELEME',v['appVersionState'])
