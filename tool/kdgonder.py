import asc
a=asc.api;APP='6843787120'
v=[x for x in a('GET',f'/v1/apps/{APP}/appStoreVersions?limit=3')['data'] if x['attributes']['versionString']=='1.7.0'][0]
b=a('GET',f'/v1/appStoreVersions/{v["id"]}/build')['data']['attributes']['version'];print('BAGLI',b,v['attributes']['appStoreState'],v['attributes']['releaseType'])
assert b=='29979833' and v['attributes']['releaseType']=='MANUAL'
if v['attributes']['appStoreState'] in('DEVELOPER_REJECTED','PREPARE_FOR_SUBMISSION','REJECTED','METADATA_REJECTED'):
    acik=[s for s in a('GET',f'/v1/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS&limit=20')['data'] if s['attributes']['state'] in('READY_FOR_REVIEW','UNRESOLVED_ISSUES')]
    print('ACIK',[s['attributes']['state'] for s in acik])
    s=acik[0]['id'] if acik else a('POST','/v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})['data']['id']
    it=a('GET',f'/v1/reviewSubmissions/{s}/items')['data'];print('OGE',len(it))
    if not it:print('EKLE',(a('POST','/v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':s}},'appStoreVersion':{'data':{'type':'appStoreVersions','id':v['id']}}}}}).get('data') or {}).get('attributes'))
    r=a('PATCH',f'/v1/reviewSubmissions/{s}',{'data':{'type':'reviewSubmissions','id':s,'attributes':{'submitted':True}}});print('GONDER',(r.get('data') or {}).get('attributes'))
for ad,i in(('Kitchen Diary',APP),('Sofrello','6853868881')):
    for x in a('GET',f'/v1/apps/{i}/appStoreVersions?limit=2')['data']:print('SON',ad,x['attributes']['versionString'],x['attributes']['appStoreState'])
