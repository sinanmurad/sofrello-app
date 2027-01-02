# Kitchen Diary 1.7.0: yalnizca Apple onayladiysa yayinla, sonra eski "1 ay ucretsiz" teklifini kaldir.
import asc
a=asc.api;APP='6843787120'
for ad,i in(('Kitchen Diary',APP),('Sofrello','6853868881')):
    for x in a('GET',f'/v1/apps/{i}/appStoreVersions?limit=2')['data']:print('SON',ad,x['attributes']['versionString'],x['attributes']['appStoreState'])
v=[x for x in a('GET',f'/v1/apps/{APP}/appStoreVersions?limit=5')['data'] if x['attributes']['versionString']=='1.7.0'][0];s=v['attributes']['appStoreState']
if s=='PENDING_DEVELOPER_RELEASE':
    r=a('POST','/v1/appStoreVersionReleaseRequests',{'data':{'type':'appStoreVersionReleaseRequests','relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':v['id']}}}}})
    print('YAYIN','hata' if r.get('hata') else 'tamam');s='' if r.get('hata') else 'PROCESSING_FOR_APP_STORE'
if s in('PROCESSING_FOR_APP_STORE','PROCESSING_FOR_DISTRIBUTION','READY_FOR_SALE'):
    for g in a('GET',f'/v1/apps/{APP}/subscriptionGroups?include=subscriptions').get('included',[]):
        n=0
        for o in a('GET',f'/v1/subscriptions/{g["id"]}/introductoryOffers?limit=200')['data']:
            at=o['attributes']
            if at['duration']=='ONE_MONTH' and at['offerMode']=='FREE_TRIAL':
                if not a('DELETE',f'/v1/subscriptionIntroductoryOffers/{o["id"]}').get('hata'):n+=1
        print('TEKLIF',g['attributes']['name'],'silinen',n,'kalan',len(a('GET',f'/v1/subscriptions/{g["id"]}/introductoryOffers?limit=200')['data']))
    print('SITE SIRASI')
else:print('BEKLE',s)
