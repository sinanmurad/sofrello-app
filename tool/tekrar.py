# Ret sonrasi ayni paketi, sorunlu ogeyi cozuldu isaretleyip yeniden incelemeye gonderir.
import time
from asc import *
s=[x for x in api('GET',f'/v1/reviewSubmissions?filter[app]={APP}')['data'] if x['attributes']['state']=='UNRESOLVED_ISSUES']
if len(s)!=1:raise SystemExit(f'beklenmeyen paket sayisi {len(s)}')
i=s[0]['id'];O=lambda:api('GET',f'/v1/reviewSubmissions/{i}/items')['data']
print('once',[x['attributes'] for x in O()])
if len(O())!=3:raise SystemExit('3 oge olmali')
for x in O():
    if x['attributes']['state']=='REJECTED':r=api('PATCH',f"/v1/reviewSubmissionItems/{x['id']}",{'data':{'type':'reviewSubmissionItems','id':x['id'],'attributes':{'resolved':True}}});print('cozuldu','hata' not in r)
r=api('PATCH',f'/v1/reviewSubmissions/{i}',{'data':{'type':'reviewSubmissions','id':i,'attributes':{'submitted':True}}});print('GONDERILDI' if 'hata' not in r else 'OLMADI')
time.sleep(10);print('sonra',api('GET',f'/v1/reviewSubmissions/{i}')['data']['attributes'],[x['attributes'] for x in O()]);print('---');import durum
