import sys,asc
a=asc.api;APP='6843787120'
bs=a('GET',f'/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=3&include=preReleaseVersion,betaGroups')
for b in bs['data']:print('DOSYA',b['attributes']['version'],b['attributes']['processingState'],b['attributes']['uploadedDate'],'grup',len(b['relationships']['betaGroups'].get('data') or []))
b=bs['data'][0];yeni=b['attributes']['version'];assert int(yeni)>29974949,'yeni dosya yok'
for g in a('GET',f'/v1/apps/{APP}/betaGroups?limit=10')['data']:print('GRUP',g['attributes']['name'],'ic' if g['attributes']['isInternalGroup'] else 'dis','hepsi' if g['attributes'].get('hasAccessToAllBuilds') else '')
d=a('GET',f'/v1/builds/{b["id"]}/buildBetaDetail')['data']['attributes'];print('TF',d['internalBuildState'],d['externalBuildState'])
v=[x for x in a('GET',f'/v1/apps/{APP}/appStoreVersions?limit=3')['data'] if x['attributes']['versionString']=='1.7.0'][0];print('SURUM',v['attributes']['appStoreState'],v['attributes']['releaseType'])
if b['attributes']['processingState']=='VALID':
    print('BAGLA',a('PATCH',f'/v1/appStoreVersions/{v["id"]}/relationships/build',{'data':{'type':'builds','id':b['id']}}) or 'tamam')
print('BAGLI',a('GET',f'/v1/appStoreVersions/{v["id"]}/build')['data']['attributes']['version'])
for l in a('GET',f'/v1/appStoreVersions/{v["id"]}/appStoreVersionLocalizations')['data']:
    t=l['attributes'];print('DIL',t['locale'],'| YENI:',t['whatsNew'],'| PROMO:',t['promotionalText'],'| KEY:',t['keywords']);D=t['description'] or ''
    print('   7gun',D.count('7 days'),'ay',[x for x in D.split('\n') if 'month' in x.lower() and 'free' in x.lower()][:2])
r=a('GET',f'/v1/appStoreVersions/{v["id"]}/appStoreReviewDetail')['data']['attributes'];print('NOT 7gun',(r['notes'] or '').count('7 days'))
for g in a('GET',f'/v1/apps/{APP}/subscriptionGroups?include=subscriptions').get('included',[]):
    o=a('GET',f'/v1/subscriptions/{g["id"]}/introductoryOffers?limit=200');print('ABONE',g['attributes']['name'],g['attributes']['state'],'teklif',len(o.get('data',[])),{(x['attributes']['duration'],x['attributes']['offerMode'],x['attributes']['endDate']) for x in o.get('data',[])})
