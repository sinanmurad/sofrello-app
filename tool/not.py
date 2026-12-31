# Apple'in istedigi bilgileri inceleme notuna yazar. Gondermez.
from asc import *
V='f1cbee72-4433-47bf-aafc-5821cdce841b'
t=open('store/apple-cevap.txt').read().split('\n',2)[2].replace('Attached. It was','Attached to our reply in App Review messages. It was').strip()
r=api('GET',f'/v1/appStoreVersions/{V}/appStoreReviewDetail')['data']
x=api('PATCH',f"/v1/appStoreReviewDetails/{r['id']}",{'data':{'type':'appStoreReviewDetails','id':r['id'],'attributes':{'notes':t}}})
n=(api('GET',f'/v1/appStoreVersions/{V}/appStoreReviewDetail')['data']['attributes'].get('notes') or '').strip();print('NOT yazildi','hata' not in x,len(t),n==t)
