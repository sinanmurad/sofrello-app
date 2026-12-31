from asc import *
def at(d,*k):a=d.get('attributes',{});return {i:a.get(i) for i in k}
a=api('GET',f'/v1/apps/{APP}')['data'];print('APP',at(a,'name','bundleId','primaryLocale','contentRightsDeclaration'))
for v in api('GET',f'/v1/apps/{APP}/appStoreVersions').get('data',[]):
    print('SURUM',v['id'],at(v,'versionString','appVersionState','releaseType','copyright','usesIdfa'))
    print('  build',(api('GET',f"/v1/appStoreVersions/{v['id']}/build").get('data') or {}).get('id'))
    for l in api('GET',f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations").get('data',[]):
        x=l['attributes'];print('  DIL',l['id'],x['locale'],'aciklama',len(x['description'] or ''),'anahtar',x['keywords'],x['supportUrl'],x['marketingUrl'],'promo',len(x['promotionalText'] or ''))
        for s in api('GET',f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets").get('data',[]):print('   SET',at(s,'screenshotDisplayType'),len(api('GET',f"/v1/appScreenshotSets/{s['id']}/appScreenshots").get('data',[])))
    r=api('GET',f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail").get('data');print('  INCELEME',r and {k:(v2 if isinstance(v2,bool) else bool(v2)) for k,v2 in r['attributes'].items()})
for i in api('GET',f'/v1/apps/{APP}/appInfos').get('data',[]):
    print('BILGI',i['id'],at(i,'state','appStoreAgeRating'),'kategori',(api('GET',f"/v1/appInfos/{i['id']}/primaryCategory").get('data') or {}).get('id'))
    print('  YAS',(api('GET',f"/v1/appInfos/{i['id']}/ageRatingDeclaration").get('data') or {}).get('attributes'))
    for l in api('GET',f"/v1/appInfos/{i['id']}/appInfoLocalizations").get('data',[]):print('  ',l['id'],at(l,'locale','name','subtitle','privacyPolicyUrl'))
for g in api('GET',f'/v1/apps/{APP}/subscriptionGroups').get('data',[]):
    print('GRUP',g['id'],at(g,'referenceName'),[at(x,'name','locale','state') for x in api('GET',f"/v1/subscriptionGroups/{g['id']}/subscriptionGroupLocalizations").get('data',[])])
    for s in api('GET',f"/v1/subscriptionGroups/{g['id']}/subscriptions").get('data',[]):
        print('  ABONE',s['id'],at(s,'productId','state','reviewNote','familySharable'),'resim',bool(api('GET',f"/v1/subscriptions/{s['id']}/appStoreReviewScreenshot",quiet=True).get('data')))
for b in api('GET',f'/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=5').get('data',[]):print('BUILD',b['id'],at(b,'version','processingState','uploadedDate','usesNonExemptEncryption'))
x=api("GET",f"/v1/appPriceSchedules/{APP}/manualPrices?include=appPricePoint",quiet=True);print("FIYAT",[i["attributes"].get("customerPrice") for i in x.get("included",[])])
v=api('GET',f'/v2/apps/{APP}/appAvailabilityV2',quiet=True);v=v if 'data' in v else api('GET',f'/v1/apps/{APP}/appAvailabilityV2');print('ULKE',(v.get('data') or {}).get('attributes'))
if v.get('data'):
    t=api('GET',f"/v2/appAvailabilities/{v['data']['id']}/territoryAvailabilities?limit=200&include=territory");print('  acik',sum(x['attributes']['available'] for x in t.get('data',[])),'/',len(t.get('data',[])))
for i in api('GET',f'/v1/apps/{APP}/appInfos').get('data',[]):print('YAS SONUC',i['attributes'])
x=api('GET','/v1/subscriptions/6853870479/appStoreReviewScreenshot',quiet=True).get('data');print('abonelik resmi',x and x['attributes'].get('assetDeliveryState'))
L='7b804fb9-ea83-45a2-8ffd-6a80a8f4c8a2'
for q in api('GET',f'/v1/appStoreVersionLocalizations/{L}/appScreenshotSets').get('data',[]):print('resimler',[(z['attributes']['fileName'],z['attributes']['assetDeliveryState']['state'],z['attributes']['assetDeliveryState'].get('errors')) for z in api('GET',f"/v1/appScreenshotSets/{q['id']}/appScreenshots")['data']])
print('GONDERIM',[at(x,'state','platform') for x in api('GET',f'/v1/reviewSubmissions?filter[app]={APP}').get('data',[])])
