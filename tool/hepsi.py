from asc import *
for a in api('GET','/v1/apps?limit=50')['data']:
    n=a['attributes']['name'].split(':')[0]
    if n not in('Sofrello','Saldovero','Kitchen Diary'):continue
    for v in api('GET',f"/v1/apps/{a['id']}/appStoreVersions?limit=3").get('data',[]):
        b=(api('GET',f"/v1/appStoreVersions/{v['id']}/build",quiet=True).get('data') or {}).get('attributes',{}).get('version');print('UYG',n,v['attributes']['versionString'],v['attributes']['appVersionState'],v['attributes']['releaseType'],b)
    for s in api('GET',f"/v1/reviewSubmissions?filter[app]={a['id']}&limit=5").get('data',[]):print('PAKET',n,s['attributes'].get('state'),s['attributes'].get('submittedDate'))
