# Magaza sayfasini store/ icindekilerle doldurur. Incelemeye gondermez.
import re,hashlib,urllib.request
from asc import *
M=open('store/metin.md').read();V='f1cbee72-4433-47bf-aafc-5821cdce841b';L='7b804fb9-ea83-45a2-8ffd-6a80a8f4c8a2';I='7ea52c0b-a1c7-4826-968b-032f686831fd';IL='b1792b8d-316f-4396-8275-8a12772e5762';G='22779879';S='6853870479'
bol=lambda a,b:M.split(a,1)[1].split(b,1)[0].strip()
def patch(t,i,at,yol='/v1/'):r=api('PATCH',f'{yol}{t}/{i}',{'data':{'type':t,'id':i,'attributes':at}});print('tamam' if 'hata' not in r else 'OLMADI',t,list(at)[:4])
patch('appStoreVersionLocalizations',L,{'description':bol('**Description:**\n','\n# Subscription'),'promotionalText':bol('**Promotional text:** ','\n')})
patch('appInfoLocalizations',IL,{'privacyPolicyUrl':'https://sinanmurad.github.io/sofrello/privacy.html'})
patch('apps',APP,{'contentRightsDeclaration':'USES_THIRD_PARTY_CONTENT'})
y=api('GET',f'/v1/appInfos/{I}/ageRatingDeclaration')['data'];F=['advertising','gambling','lootBox','messagingAndChat','parentalControls','ageAssurance','socialMedia','unrestrictedWebAccess','userGeneratedContent'];N=['contests','gamblingSimulated','gunsOrOtherWeapons','medicalOrTreatmentInformation','profanityOrCrudeHumor','sexualContentGraphicAndNudity','sexualContentOrNudity','horrorOrFearThemes','matureOrSuggestiveThemes','violenceCartoonOrFantasy','violenceRealisticProlongedGraphicOrSadistic','violenceRealistic']
# tariflerin birkacinda sarap var; tarifler saglikli beslenme kitabindan
patch('ageRatingDeclarations',y['id'],{**{k:False for k in F},**{k:'NONE' for k in N},'alcoholTobaccoOrDrugUseOrReferences':'INFREQUENT_OR_MILD','healthOrWellnessTopics':True})
# inceleme iletisimi: ayni hesaptaki diger uygulamadan kopyalanir, yazdirilmaz
r=api('GET',f'/v1/appStoreVersions/{V}/appStoreReviewDetail')['data'];K=['contactFirstName','contactLastName','contactPhone','contactEmail'];src=None
for a in api('GET','/v1/apps?limit=50')['data']:
    if a['id']==APP or src:continue
    for v in api('GET',f"/v1/apps/{a['id']}/appStoreVersions?limit=3").get('data',[]):
        d=(api('GET',f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail",quiet=True).get('data') or {}).get('attributes') or {}
        if all(d.get(k) for k in K):src={k:d[k] for k in K};break
print('iletisim bulundu',bool(src))
if src:patch('appStoreReviewDetails',r['id'],{**src,'demoAccountRequired':False,'notes':bol('# App Review notes\n','\n# App Privacy')})
if not api('GET',f'/v1/subscriptionGroups/{G}/subscriptionGroupLocalizations').get('data'):
    x=api('POST','/v1/subscriptionGroupLocalizations',{'data':{'type':'subscriptionGroupLocalizations','attributes':{'name':'Sofrello','locale':'en-US'},'relationships':{'subscriptionGroup':{'data':{'type':'subscriptionGroups','id':G}}}}});print('grup adi','hata' not in x)
patch('subscriptions',S,{'reviewNote':'Opens the recipes, the shopping list and receipt photo reading. Tap "Plan my week", then "Open recipes and shopping list".'})
def yukle(tip,iliski,p):
    b=open(p,'rb').read();x=api('POST','/v1/'+tip,{'data':{'type':tip,'attributes':{'fileName':p.split('/')[-1],'fileSize':len(b)},'relationships':iliski}})
    if 'hata' in x:return
    d=x['data']
    for o in d['attributes']['uploadOperations']:urllib.request.urlopen(urllib.request.Request(o['url'],b[o['offset']:o['offset']+o['length']],{h['name']:h['value'] for h in o['requestHeaders']},method=o['method']),timeout=120).read()
    patch(tip,d['id'],{'uploaded':True,'sourceFileChecksum':hashlib.md5(b).hexdigest()})
if not api('GET',f'/v1/subscriptions/{S}/appStoreReviewScreenshot',quiet=True).get('data'):yukle('subscriptionAppStoreReviewScreenshots',{'subscription':{'data':{'type':'subscriptions','id':S}}},'store/abonelik.png')
st=api('GET',f'/v1/appStoreVersionLocalizations/{L}/appScreenshotSets')['data']
sid=st[0]['id'] if st else api('POST','/v1/appScreenshotSets',{'data':{'type':'appScreenshotSets','attributes':{'screenshotDisplayType':'APP_IPHONE_67'},'relationships':{'appStoreVersionLocalization':{'data':{'type':'appStoreVersionLocalizations','id':L}}}}})['data']['id']
for x in api('GET',f'/v1/appScreenshotSets/{sid}/appScreenshots')['data']:api('DELETE',f"/v1/appScreenshots/{x['id']}")
for n in range(1,6):yukle('appScreenshots',{'appScreenshotSet':{'data':{'type':'appScreenshotSets','id':sid}}},f'store/shots/{n}.png')
# yalniz ABD
z=api('POST','/v2/appAvailabilities',{'data':{'type':'appAvailabilities','attributes':{'availableInNewTerritories':False},'relationships':{'app':{'data':{'type':'apps','id':APP}},'territoryAvailabilities':{'data':[{'type':'territoryAvailabilities','id':'${us}'}]}}},'included':[{'type':'territoryAvailabilities','id':'${us}','attributes':{'available':True},'relationships':{'territory':{'data':{'type':'territories','id':'USA'}}}}]});print('ABD',z.get('hata') or 'acik')
print('---');import durum
